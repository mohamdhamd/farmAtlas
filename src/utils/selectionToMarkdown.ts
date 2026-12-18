export interface ExtractedSelection {
  markdown: string;
  plainText: string;
  preview: string;
}

function getElementFromNode(node: Node | null): Element | null {
  if (!node) return null;
  return node.nodeType === Node.ELEMENT_NODE
    ? (node as Element)
    : node.parentElement;
}

function getKatexAnnotation(el: Element): string | null {
  const ann = el.querySelector('annotation[encoding="application/x-tex"]');
  const tex = ann?.textContent?.trim();
  return tex && tex.length > 0 ? tex : null;
}

function serializeNode(node: Node, mode: 'markdown' | 'plain'): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent ?? '';
  }

  if (node.nodeType !== Node.ELEMENT_NODE) {
    return '';
  }

  const el = node as Element;
  const tag = el.tagName.toLowerCase();

  // Skip purely decorative or non-content UI controls swept into a selection
  if (
    tag === 'svg' ||
    tag === 'script' ||
    tag === 'style' ||
    el.hasAttribute('data-selection-ignore')
  ) {
    return '';
  }

  // Skip KaTeX MathML/annotation subtrees if encountered raw without parent .katex
  if (el.classList.contains('katex-mathml')) {
    return '';
  }

  // Handle display KaTeX blocks cleanly without duplicated text
  if (el.classList.contains('katex-display')) {
    const tex = getKatexAnnotation(el);
    if (tex) {
      return mode === 'markdown' ? `\n\n$$\n${tex}\n$$\n\n` : ` ${tex} `;
    }
  }

  // Handle inline KaTeX cleanly without duplicated text
  if (el.classList.contains('katex')) {
    const tex = getKatexAnnotation(el);
    if (tex) {
      return mode === 'markdown' ? `$${tex}$` : tex;
    }
  }

  // Handle table rows -> pipe-separated readable rows
  if (tag === 'tr') {
    const cells = Array.from(el.children)
      .filter((c) => {
        const t = c.tagName.toLowerCase();
        return t === 'td' || t === 'th';
      })
      .map((cell) =>
        serializeChildren(cell, mode)
          .replace(/\s*\n+\s*/g, ' ')
          .trim()
      );
    if (cells.length === 0) return '';
    const line = `| ${cells.join(' | ')} |`;
    const isHeaderRow = Array.from(el.children).every(
      (c) => c.tagName.toLowerCase() === 'th'
    );
    if (mode === 'markdown' && isHeaderRow) {
      return `\n${line}\n| ${cells.map(() => '---').join(' | ')} |\n`;
    }
    return `\n${line}`;
  }

  if (tag === 'table') {
    return `\n${serializeChildren(el, mode).trim()}\n\n`;
  }

  if (tag === 'br') {
    return '\n';
  }

  const inner = serializeChildren(el, mode);

  if (tag === 'strong' || tag === 'b') {
    const trimmed = inner.trim();
    if (!trimmed) return '';
    return mode === 'markdown' ? `**${trimmed}**` : inner;
  }

  if (tag === 'em' || tag === 'i') {
    const trimmed = inner.trim();
    if (!trimmed) return '';
    return mode === 'markdown' ? `*${trimmed}*` : inner;
  }

  if (tag === 'code') {
    const trimmed = inner.trim();
    if (!trimmed) return '';
    return mode === 'markdown' ? `\`${trimmed}\`` : trimmed;
  }

  if (tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4') {
    const trimmed = inner.replace(/\s+/g, ' ').trim();
    if (!trimmed) return '';
    return mode === 'markdown' ? `\n\n### ${trimmed}\n\n` : `\n\n${trimmed}\n\n`;
  }

  if (tag === 'li') {
    const trimmed = inner.replace(/\s*\n+\s*/g, ' ').trim();
    if (!trimmed) return '';
    return `\n- ${trimmed}`;
  }

  if (tag === 'ul' || tag === 'ol') {
    const trimmed = inner.trim();
    return trimmed ? `\n${trimmed}\n\n` : '';
  }

  if (tag === 'p' || tag === 'blockquote' || tag === 'aside' || tag === 'section') {
    const trimmed = inner.trim();
    return trimmed ? `\n\n${trimmed}\n\n` : '';
  }

  if (tag === 'div' || tag === 'figcaption') {
    const trimmed = inner.trim();
    return trimmed ? `\n${trimmed}\n` : '';
  }

  return inner;
}

function serializeChildren(el: Element | DocumentFragment, mode: 'markdown' | 'plain'): string {
  let out = '';
  for (const child of Array.from(el.childNodes)) {
    out += serializeNode(child, mode);
  }
  return out;
}

function cleanupText(raw: string): string {
  return raw
    .replace(/\u00A0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

/**
 * Extracts a formatting-preserving Markdown snippet and clean plain text from a DOM Range.
 * Safely unwraps KaTeX annotations so equations never produce duplicated MathML garbage.
 */
export function extractSelectionContent(range: Range): ExtractedSelection {
  // Edge case: selection lies entirely inside a single KaTeX element
  const ancestorEl = getElementFromNode(range.commonAncestorContainer);
  const enclosingKatexDisplay = ancestorEl?.closest('.katex-display');
  const enclosingKatex = ancestorEl?.closest('.katex');

  if (enclosingKatexDisplay) {
    const tex = getKatexAnnotation(enclosingKatexDisplay);
    if (tex) {
      return {
        markdown: `$$\n${tex}\n$$`,
        plainText: tex,
        preview: tex,
      };
    }
  } else if (enclosingKatex) {
    const tex = getKatexAnnotation(enclosingKatex);
    if (tex) {
      return {
        markdown: `$${tex}$`,
        plainText: tex,
        preview: tex,
      };
    }
  }

  const wrapper = document.createElement('div');
  wrapper.appendChild(range.cloneContents());

  // Remove interactive toolbar/action buttons if swept into selection
  wrapper
    .querySelectorAll('button[aria-label*="المفضلة"], button[title*="LaTeX"]')
    .forEach((btn) => btn.remove());

  const markdown = cleanupText(serializeChildren(wrapper, 'markdown'));
  const plainText = cleanupText(serializeChildren(wrapper, 'plain'));
  const previewSource = plainText || markdown;
  const preview = previewSource.replace(/\s+/g, ' ').trim();

  return {
    markdown: markdown || preview,
    plainText: plainText || preview,
    preview,
  };
}

/**
 * Copies text to clipboard using Clipboard API with a reliable textarea fallback
 * for mobile browsers and non-secure local contexts.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text) return false;

  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

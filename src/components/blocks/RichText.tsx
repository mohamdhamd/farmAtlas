import React from 'react';
import katex from 'katex';
import {
  GLOSSARY_TERM_REGEX,
  useGlossaryOptional,
} from '../../context/GlossaryContext';

interface RichTextProps {
  text: string;
  className?: string;
  enableGlossary?: boolean;
}

type Token =
  | { type: 'text'; value: string }
  | { type: 'bold'; value: string }
  | { type: 'italic'; value: string }
  | { type: 'code'; value: string }
  | { type: 'math-inline'; value: string }
  | { type: 'math-block'; value: string };

/**
 * Tokenizes inline **bold**, *italic*, `code`, $$block latex$$, and $inline latex$ safely.
 * Math tokens are isolated first so glossary scanning never touches KaTeX delimiters.
 */
function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  const pattern =
    /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\*\*[^*]+?\*\*|\*[^*\n]+?\*|`[^`]+?`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(input)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: input.slice(lastIndex, match.index) });
    }
    const raw = match[0];
    if (raw.startsWith('$$') && raw.endsWith('$$')) {
      tokens.push({ type: 'math-block', value: raw.slice(2, -2).trim() });
    } else if (raw.startsWith('$') && raw.endsWith('$')) {
      tokens.push({ type: 'math-inline', value: raw.slice(1, -1).trim() });
    } else if (raw.startsWith('**') && raw.endsWith('**')) {
      tokens.push({ type: 'bold', value: raw.slice(2, -2) });
    } else if (raw.startsWith('*') && raw.endsWith('*')) {
      tokens.push({ type: 'italic', value: raw.slice(1, -1) });
    } else if (raw.startsWith('`') && raw.endsWith('`')) {
      tokens.push({ type: 'code', value: raw.slice(1, -1) });
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < input.length) {
    tokens.push({ type: 'text', value: input.slice(lastIndex) });
  }

  return tokens;
}

function renderLatex(latex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(latex, {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: false,
    });
  } catch {
    return latex;
  }
}

function renderGlossaryPlainText(
  text: string,
  openTerm?: (term: string, anchor?: HTMLElement | null) => void,
  keyPrefix = ''
): React.ReactNode {
  if (!openTerm) return text;

  const regex = new RegExp(GLOSSARY_TERM_REGEX.source, 'g');
  const nodes: React.ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let hitCount = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      nodes.push(text.slice(lastIdx, match.index));
    }
    const matchedTerm = match[1];
    nodes.push(
      <button
        key={`${keyPrefix}g-${hitCount++}`}
        type="button"
        onClick={(e) => openTerm(matchedTerm, e.currentTarget)}
        title={`عرض تعريف ${matchedTerm}`}
        className="inline font-inherit text-inherit underline decoration-dotted underline-offset-4 decoration-accent/70 hover:text-accent-ink hover:decoration-accent cursor-pointer transition-colors duration-150 rounded-sm px-0.5 print:no-underline"
      >
        <span dir="ltr" className="inline-block tabular-nums">
          {matchedTerm}
        </span>
      </button>
    );
    lastIdx = regex.lastIndex;
  }

  if (hitCount === 0) return text;
  if (lastIdx < text.length) {
    nodes.push(text.slice(lastIdx));
  }
  return nodes;
}

function renderBoldInner(
  content: string,
  openTerm?: (term: string, anchor?: HTMLElement | null) => void,
  keyPrefix = ''
): React.ReactNode {
  if (!content.includes('$')) {
    return renderGlossaryPlainText(content, openTerm, `${keyPrefix}b-`);
  }
  const subTokens = tokenize(content);
  return subTokens.map((tok, i) => {
    if (tok.type === 'math-inline') {
      return (
        <span
          key={i}
          dir="ltr"
          className="inline-block tabular-nums align-baseline mx-0.5 font-normal"
          dangerouslySetInnerHTML={{ __html: renderLatex(tok.value, false) }}
        />
      );
    }
    return (
      <React.Fragment key={i}>
        {renderGlossaryPlainText(tok.value, openTerm, `${keyPrefix}bs-${i}-`)}
      </React.Fragment>
    );
  });
}

export const RichText: React.FC<RichTextProps> = ({
  text,
  className,
  enableGlossary = false,
}) => {
  const tokens = React.useMemo(() => tokenize(text), [text]);
  const glossary = useGlossaryOptional();
  const openTerm = enableGlossary ? glossary?.openTerm : undefined;

  return (
    <span className={className}>
      {tokens.map((tok, idx) => {
        switch (tok.type) {
          case 'text':
            return (
              <React.Fragment key={idx}>
                {renderGlossaryPlainText(tok.value, openTerm, `${idx}-`)}
              </React.Fragment>
            );
          case 'bold':
            return (
              <strong key={idx} className="font-semibold text-ink">
                {renderBoldInner(tok.value, openTerm, `${idx}-`)}
              </strong>
            );
          case 'italic':
            return (
              <em key={idx} className="italic text-ink">
                {renderGlossaryPlainText(tok.value, openTerm, `${idx}i-`)}
              </em>
            );
          case 'code':
            return (
              <code
                key={idx}
                dir="ltr"
                className="inline-block tabular-nums font-mono text-[0.86em] px-1.5 py-0.5 rounded bg-black/[0.05] dark:bg-white/[0.08] text-ink mx-0.5"
              >
                {tok.value}
              </code>
            );
          case 'math-inline':
            return (
              <span
                key={idx}
                dir="ltr"
                className="inline-block tabular-nums align-baseline mx-1 px-1.5 py-0.5 rounded bg-accent-soft text-ink"
                dangerouslySetInnerHTML={{ __html: renderLatex(tok.value, false) }}
              />
            );
          case 'math-block':
            return (
              <span
                key={idx}
                dir="ltr"
                className="block my-3 p-3 rounded-lg bg-canvas border border-hairline overflow-x-auto text-center tabular-nums"
                dangerouslySetInnerHTML={{ __html: renderLatex(tok.value, true) }}
              />
            );
        }
      })}
    </span>
  );
};

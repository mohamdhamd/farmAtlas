import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeftRight,
  Baby,
  Calculator,
  CheckCircle2,
  RotateCcw,
  Scale,
} from 'lucide-react';

type CalcTab = 'units' | 'dmi' | 'calf';

interface UnitRowSpec {
  id: string;
  labelAr: string;
  fromUnit: string;
  toUnit: string;
  factor: number; // to = from * factor
  defaultFrom: string;
  decimals?: number;
}

const UNIT_CONVERSIONS: UnitRowSpec[] = [
  {
    id: 'weight',
    labelAr: 'الوزن (رطل ↔ كيلوجرام)',
    fromUnit: 'lb',
    toUnit: 'kg',
    factor: 0.453592,
    defaultFrom: '100',
    decimals: 2,
  },
  {
    id: 'quarts',
    labelAr: 'الحجم — السرسوب واللبن (كوارت ↔ لتر)',
    fromUnit: 'US qt',
    toUnit: 'L',
    factor: 0.946353,
    defaultFrom: '4',
    decimals: 2,
  },
  {
    id: 'gallons',
    labelAr: 'الحجم — المياه والخزانات (جالون ↔ لتر)',
    fromUnit: 'US gal',
    toUnit: 'L',
    factor: 3.78541,
    defaultFrom: '10',
    decimals: 2,
  },
  {
    id: 'length',
    labelAr: 'الطول — ارتفاع الغارب والمعلف (بوصة ↔ سم)',
    fromUnit: 'in',
    toUnit: 'cm',
    factor: 2.54,
    defaultFrom: '30',
    decimals: 1,
  },
  {
    id: 'area',
    labelAr: 'المساحة — الحظائر والولادة (قدم² ↔ م²)',
    fromUnit: 'sq ft',
    toUnit: 'm²',
    factor: 0.092903,
    defaultFrom: '100',
    decimals: 2,
  },
  {
    id: 'energy',
    labelAr: 'كثافة الطاقة الصافية (Mcal/lb ↔ Mcal/kg)',
    fromUnit: 'Mcal/lb',
    toUnit: 'Mcal/kg',
    factor: 2.20462,
    defaultFrom: '0.75',
    decimals: 3,
  },
];

function formatNum(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '';
  return Number(value.toFixed(decimals)).toString();
}

function buildInitialUnitValues(): Record<string, { from: string; to: string }> {
  const init: Record<string, { from: string; to: string }> = {};
  for (const row of UNIT_CONVERSIONS) {
    const n = parseFloat(row.defaultFrom);
    init[row.id] = {
      from: row.defaultFrom,
      to: formatNum(n * row.factor, row.decimals ?? 2),
    };
  }
  return init;
}

export const CalculatorsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<CalcTab>('units');

  // --- A. Unit Converter State ---
  const [unitValues, setUnitValues] = useState(buildInitialUnitValues);

  const handleUnitChange = (
    row: UnitRowSpec,
    side: 'from' | 'to',
    raw: string
  ) => {
    const cleaned = raw.replace(/,/g, '.');
    if (cleaned.trim() === '') {
      setUnitValues((prev) => ({ ...prev, [row.id]: { from: '', to: '' } }));
      return;
    }
    const parsed = parseFloat(cleaned);
    if (Number.isNaN(parsed)) {
      setUnitValues((prev) => ({
        ...prev,
        [row.id]: { ...prev[row.id], [side]: raw },
      }));
      return;
    }
    const decimals = row.decimals ?? 2;
    if (side === 'from') {
      setUnitValues((prev) => ({
        ...prev,
        [row.id]: { from: raw, to: formatNum(parsed * row.factor, decimals) },
      }));
    } else {
      setUnitValues((prev) => ({
        ...prev,
        [row.id]: { from: formatNum(parsed / row.factor, decimals), to: raw },
      }));
    }
  };

  const resetUnits = () => setUnitValues(buildInitialUnitValues());

  // --- B. DMI & Feed Efficiency State ---
  const [bwInput, setBwInput] = useState('600');
  const [milkInput, setMilkInput] = useState('30');
  const [nrcMode, setNrcMode] = useState(true);
  const [fatInput, setFatInput] = useState('4.0');
  const [wolInput, setWolInput] = useState('10');
  const [actualDmiInput, setActualDmiInput] = useState('');

  const resetDmi = () => {
    setBwInput('600');
    setMilkInput('30');
    setNrcMode(true);
    setFatInput('4.0');
    setWolInput('10');
    setActualDmiInput('');
  };

  const dmiCalc = useMemo(() => {
    const bw = parseFloat(bwInput);
    const milk = parseFloat(milkInput);
    const fat = parseFloat(fatInput);
    const wol = parseFloat(wolInput);
    const actualDmi = actualDmiInput.trim() === '' ? null : parseFloat(actualDmiInput);

    const errors: Record<string, string> = {};
    if (!Number.isFinite(bw) || bw <= 0) {
      errors.bw = 'أدخل وزن جسم صالح أكبر من صفر (مثل 600 كجم).';
    }
    if (!Number.isFinite(milk) || milk < 0) {
      errors.milk = 'أدخل إنتاج لبن صالح (0 أو أكبر).';
    }
    if (nrcMode) {
      if (!Number.isFinite(fat) || fat <= 0 || fat > 12) {
        errors.fat = 'نسبة الدهن يجب أن تكون بين 0.1% و 12%.';
      }
      if (!Number.isFinite(wol) || wol < 0 || wol > 80) {
        errors.wol = 'أسبوع الحلابة يجب أن يكون بين 0 و 80.';
      }
    }
    if (actualDmi !== null && (!Number.isFinite(actualDmi) || actualDmi <= 0)) {
      errors.actualDmi = 'المادة الجافة الفعلية يجب أن تكون أكبر من صفر.';
    }

    const validBase = !errors.bw && !errors.milk;
    const quickDmi = validBase ? 0.02 * bw + 0.25 * milk : null;

    const validNrc = validBase && nrcMode && !errors.fat && !errors.wol;
    const fcm4 = validNrc ? 0.4 * milk + 15 * (milk * (fat / 100)) : null;
    const nrcDmi =
      validNrc && fcm4 !== null
        ? (0.372 * fcm4 + 0.0968 * Math.pow(bw, 0.75)) *
          (1 - Math.exp(-0.192 * (wol + 3.67)))
        : null;

    const dmiForEfficiency =
      actualDmi !== null && !errors.actualDmi ? actualDmi : quickDmi;
    const feedEfficiency =
      validBase && dmiForEfficiency && dmiForEfficiency > 0
        ? milk / dmiForEfficiency
        : null;

    const efficiencySource =
      actualDmi !== null && !errors.actualDmi
        ? 'بناءً على المادة الجافة الفعلية بالمزرعة'
        : 'بناءً على المعادلة السريعة';

    return {
      errors,
      quickDmi,
      fcm4,
      nrcDmi,
      feedEfficiency,
      efficiencySource,
    };
  }, [bwInput, milkInput, nrcMode, fatInput, wolInput, actualDmiInput]);

  // --- C. Calf Colostrum & Weaning State ---
  const [birthWeightInput, setBirthWeightInput] = useState('40');
  const [currentWeightInput, setCurrentWeightInput] = useState('65');

  const resetCalf = () => {
    setBirthWeightInput('40');
    setCurrentWeightInput('65');
  };

  const calfCalc = useMemo(() => {
    const birthW = parseFloat(birthWeightInput);
    const currentW = parseFloat(currentWeightInput);

    const errors: Record<string, string> = {};
    if (!Number.isFinite(birthW) || birthW <= 0) {
      errors.birthW = 'أدخل وزن ميلاد صالح أكبر من صفر (مثل 40 كجم).';
    }
    if (
      currentWeightInput.trim() !== '' &&
      (!Number.isFinite(currentW) || currentW <= 0)
    ) {
      errors.currentW = 'أدخل الوزن الحالي للعجل بشكل صحيح أكبر من صفر.';
    }

    const colostrumMinL = !errors.birthW ? birthW * 0.12 : null;
    const colostrumMaxL = !errors.birthW ? birthW * 0.15 : null;
    const colostrumMinQt =
      colostrumMinL !== null ? colostrumMinL / 0.946353 : null;
    const colostrumMaxQt =
      colostrumMaxL !== null ? colostrumMaxL / 0.946353 : null;

    const starterBaseW =
      currentWeightInput.trim() !== '' && !errors.currentW
        ? currentW
        : !errors.birthW
          ? birthW
          : null;
    const starterMinKg = starterBaseW !== null ? starterBaseW * 0.013 : null;
    const starterMaxKg = starterBaseW !== null ? starterBaseW * 0.015 : null;

    return {
      errors,
      colostrumMinL,
      colostrumMaxL,
      colostrumMinQt,
      colostrumMaxQt,
      starterMinKg,
      starterMaxKg,
      usingBirthFallback: currentWeightInput.trim() === '',
    };
  }, [birthWeightInput, currentWeightInput]);

  const feStatus = useMemo(() => {
    if (dmiCalc.feedEfficiency === null) return null;
    const v = dmiCalc.feedEfficiency;
    if (v >= 1.5) {
      return {
        label: 'ممتازة (كفاءة عالية)',
        icon: CheckCircle2,
        classes:
          'bg-emerald-50 text-emerald-900 border-emerald-700/25 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-400/30',
      };
    }
    if (v >= 1.3) {
      return {
        label: 'متوسطة (تحتاج مراجعة)',
        icon: AlertTriangle,
        classes:
          'bg-amber-50 text-amber-900 border-amber-600/30 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-400/30',
      };
    }
    return {
      label: 'منخفضة (مؤشر مشكلة في العليقة أو الهضم)',
      icon: AlertCircle,
      classes:
        'bg-rose-50 text-rose-900 border-rose-600/30 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-400/30',
    };
  }, [dmiCalc.feedEfficiency]);

  return (
    <div className="max-w-3xl space-y-6">
      {/* Page Header */}
      <header className="pb-5 border-b border-hairline space-y-2">
        <div className="text-xs font-semibold text-accent-ink">
          أدوات تطبيقية تعمل أوفلاين
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-ink leading-[1.35]">
          الحاسبات الميدانية للمزرعة
        </h1>
        <p className="text-base text-muted leading-[1.8] max-w-[68ch]">
          حوّل الوحدات الأمريكية للمتري فوراً، واحسب احتياجات المادة الجافة (DMI)
          وكفاءة التحويل وكميات السرسوب والفطام بدقة داخل المزرعة.
        </p>
      </header>

      {/* Concentric Tab Switcher */}
      <div
        role="tablist"
        aria-label="أقسام الحاسبات الميدانية"
        className="flex flex-wrap gap-1.5 rounded-2xl border border-hairline bg-surface p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'units'}
          onClick={() => setActiveTab('units')}
          className={`flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 min-h-11 px-3.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
            activeTab === 'units'
              ? 'bg-accent text-white'
              : 'text-muted hover:text-ink hover:bg-canvas'
          }`}
        >
          <ArrowLeftRight className="w-4 h-4 shrink-0" />
          <span>محوّل الوحدات الفوري</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'dmi'}
          onClick={() => setActiveTab('dmi')}
          className={`flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 min-h-11 px-3.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
            activeTab === 'dmi'
              ? 'bg-accent text-white'
              : 'text-muted hover:text-ink hover:bg-canvas'
          }`}
        >
          <Calculator className="w-4 h-4 shrink-0" />
          <span>المادة الجافة والكفاءة</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'calf'}
          onClick={() => setActiveTab('calf')}
          className={`flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 min-h-11 px-3.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
            activeTab === 'calf'
              ? 'bg-accent text-white'
              : 'text-muted hover:text-ink hover:bg-canvas'
          }`}
        >
          <Baby className="w-4 h-4 shrink-0" />
          <span>السرسوب والفطام</span>
        </button>
      </div>

      {/* PANEL A: Quick Farm Unit Converter */}
      {activeTab === 'units' && (
        <section
          role="tabpanel"
          aria-label="محوّل الوحدات الفوري"
          className="rounded-2xl border border-hairline bg-surface overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-hairline flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-ink leading-[1.35]">
                محوّل وحدات كورس Penn State ↔ النظام المتري
              </h2>
              <p className="text-xs text-muted mt-0.5">
                عدّل أي خانة في الاتجاهين وسيتم التحويل تلقائياً في لحظتها
              </p>
            </div>
            <button
              type="button"
              onClick={resetUnits}
              className="inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 rounded-xl border border-hairline bg-canvas text-xs font-semibold text-ink hover:border-accent whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>إعادة تعيين</span>
            </button>
          </div>

          <div className="divide-y divide-hairline">
            {UNIT_CONVERSIONS.map((row) => {
              const pair = unitValues[row.id] ?? { from: '', to: '' };
              return (
                <div key={row.id} className="p-4 sm:p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ink">
                      {row.labelAr}
                    </span>
                    <span
                      dir="ltr"
                      className="inline-block text-[11px] font-mono text-muted tabular-nums"
                    >
                      1 {row.fromUnit} = {row.factor} {row.toUnit}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-2.5">
                    <div className="flex items-center rounded-xl border border-hairline bg-canvas focus-within:border-accent overflow-hidden">
                      <input
                        type="text"
                        inputMode="decimal"
                        dir="ltr"
                        aria-label={`${row.labelAr} (${row.fromUnit})`}
                        value={pair.from}
                        onChange={(e) => handleUnitChange(row, 'from', e.target.value)}
                        className="flex-1 min-w-0 min-h-11 px-3.5 bg-transparent text-base font-mono text-ink tabular-nums focus:outline-none"
                      />
                      <span
                        dir="ltr"
                        className="px-3 text-xs font-mono font-semibold text-muted border-s border-hairline self-stretch flex items-center bg-surface"
                      >
                        {row.fromUnit}
                      </span>
                    </div>

                    <span
                      aria-hidden="true"
                      className="hidden sm:inline-flex items-center justify-center text-muted"
                    >
                      <Scale className="w-4 h-4" />
                    </span>

                    <div className="flex items-center rounded-xl border border-hairline bg-canvas focus-within:border-accent overflow-hidden">
                      <input
                        type="text"
                        inputMode="decimal"
                        dir="ltr"
                        aria-label={`${row.labelAr} (${row.toUnit})`}
                        value={pair.to}
                        onChange={(e) => handleUnitChange(row, 'to', e.target.value)}
                        className="flex-1 min-w-0 min-h-11 px-3.5 bg-transparent text-base font-mono text-accent-ink font-semibold tabular-nums focus:outline-none"
                      />
                      <span
                        dir="ltr"
                        className="px-3 text-xs font-mono font-semibold text-muted border-s border-hairline self-stretch flex items-center bg-surface"
                      >
                        {row.toUnit}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* PANEL B: DMI & Feed Efficiency Calculator */}
      {activeTab === 'dmi' && (
        <section
          role="tabpanel"
          aria-label="حاسبة المادة الجافة وكفاءة التحويل"
          className="rounded-2xl border border-hairline bg-surface overflow-hidden divide-y divide-hairline"
        >
          {/* Inputs Area */}
          <div className="p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-ink leading-[1.35]">
                  حاسبة المادة الجافة المأكولة (DMI) وكفاءة التحويل
                </h2>
                <p className="text-xs text-muted mt-0.5">
                  تقارن بين المعادلة الميدانية السريعة ومعادلة NRC (2001) الدقيقة
                </p>
              </div>
              <button
                type="button"
                onClick={resetDmi}
                className="inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 rounded-xl border border-hairline bg-canvas text-xs font-semibold text-ink hover:border-accent whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span>إعادة تعيين</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-sm font-semibold text-ink">
                  وزن جسم البقرة (<span dir="ltr" className="inline-block font-mono">BW, kg</span>)
                </span>
                <input
                  type="number"
                  inputMode="decimal"
                  dir="ltr"
                  step="10"
                  min="1"
                  value={bwInput}
                  onChange={(e) => setBwInput(e.target.value)}
                  className={`w-full min-h-11 px-3.5 rounded-xl border bg-canvas text-base font-mono text-ink tabular-nums focus:outline-none ${
                    dmiCalc.errors.bw
                      ? 'border-rose-600'
                      : 'border-hairline focus:border-accent'
                  }`}
                />
                {dmiCalc.errors.bw && (
                  <p className="text-xs font-medium text-rose-700 dark:text-rose-400">
                    {dmiCalc.errors.bw}
                  </p>
                )}
              </label>

              <label className="block space-y-1.5">
                <span className="text-sm font-semibold text-ink">
                  إنتاج اللبن اليومي (<span dir="ltr" className="inline-block font-mono">kg/day</span>)
                </span>
                <input
                  type="number"
                  inputMode="decimal"
                  dir="ltr"
                  step="1"
                  min="0"
                  value={milkInput}
                  onChange={(e) => setMilkInput(e.target.value)}
                  className={`w-full min-h-11 px-3.5 rounded-xl border bg-canvas text-base font-mono text-ink tabular-nums focus:outline-none ${
                    dmiCalc.errors.milk
                      ? 'border-rose-600'
                      : 'border-hairline focus:border-accent'
                  }`}
                />
                {dmiCalc.errors.milk && (
                  <p className="text-xs font-medium text-rose-700 dark:text-rose-400">
                    {dmiCalc.errors.milk}
                  </p>
                )}
              </label>
            </div>

            {/* NRC Precision Toggle */}
            <div className="pt-2 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-ink">
                    وضع الدقة بمعادلة NRC (2001)
                  </div>
                  <div className="text-xs text-muted">
                    يحسب اللبن المعدل لـ 4% دهن (FCM) وتأثير أسبوع الحلابة (WOL)
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={nrcMode}
                  onClick={() => setNrcMode((v) => !v)}
                  className={`inline-flex items-center justify-center min-h-11 px-4 rounded-xl border text-xs font-semibold whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98] ${
                    nrcMode
                      ? 'bg-accent text-white border-transparent'
                      : 'bg-canvas text-muted border-hairline hover:text-ink'
                  }`}
                >
                  {nrcMode ? 'مفعّل' : 'تفعيل'}
                </button>
              </div>

              {nrcMode && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-sm font-semibold text-ink">
                      نسبة دهن اللبن (<span dir="ltr" className="inline-block font-mono">%</span>)
                    </span>
                    <input
                      type="number"
                      inputMode="decimal"
                      dir="ltr"
                      step="0.1"
                      min="0.1"
                      max="12"
                      value={fatInput}
                      onChange={(e) => setFatInput(e.target.value)}
                      className={`w-full min-h-11 px-3.5 rounded-xl border bg-canvas text-base font-mono text-ink tabular-nums focus:outline-none ${
                        dmiCalc.errors.fat
                          ? 'border-rose-600'
                          : 'border-hairline focus:border-accent'
                      }`}
                    />
                    {dmiCalc.errors.fat && (
                      <p className="text-xs font-medium text-rose-700 dark:text-rose-400">
                        {dmiCalc.errors.fat}
                      </p>
                    )}
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-sm font-semibold text-ink">
                      أسبوع الحلابة (<span dir="ltr" className="inline-block font-mono">WOL</span>)
                    </span>
                    <input
                      type="number"
                      inputMode="numeric"
                      dir="ltr"
                      step="1"
                      min="0"
                      max="80"
                      value={wolInput}
                      onChange={(e) => setWolInput(e.target.value)}
                      className={`w-full min-h-11 px-3.5 rounded-xl border bg-canvas text-base font-mono text-ink tabular-nums focus:outline-none ${
                        dmiCalc.errors.wol
                          ? 'border-rose-600'
                          : 'border-hairline focus:border-accent'
                      }`}
                    />
                    {dmiCalc.errors.wol && (
                      <p className="text-xs font-medium text-rose-700 dark:text-rose-400">
                        {dmiCalc.errors.wol}
                      </p>
                    )}
                  </label>
                </div>
              )}

              {/* Optional Actual DMI */}
              <label className="block space-y-1.5">
                <span className="text-sm font-semibold text-ink">
                  المادة الجافة الفعلية بالمزرعة — اختياري (<span dir="ltr" className="inline-block font-mono">kg DM/day</span>)
                </span>
                <input
                  type="number"
                  inputMode="decimal"
                  dir="ltr"
                  step="0.5"
                  min="0"
                  placeholder="اتركه فارغاً للحساب التلقائي بالمعادلة السريعة"
                  value={actualDmiInput}
                  onChange={(e) => setActualDmiInput(e.target.value)}
                  className={`w-full min-h-11 px-3.5 rounded-xl border bg-canvas text-base font-mono text-ink placeholder:font-sans placeholder:text-muted tabular-nums focus:outline-none ${
                    dmiCalc.errors.actualDmi
                      ? 'border-rose-600'
                      : 'border-hairline focus:border-accent'
                  }`}
                />
                {dmiCalc.errors.actualDmi && (
                  <p className="text-xs font-medium text-rose-700 dark:text-rose-400">
                    {dmiCalc.errors.actualDmi}
                  </p>
                )}
              </label>
            </div>
          </div>

          {/* Outputs Area (flat hairline rows, zero nested cards) */}
          <div className="divide-y divide-hairline bg-canvas/40">
            <div className="px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-ink">
                  المعادلة السريعة في المزرعة
                </div>
                <div dir="ltr" className="text-xs font-mono text-muted">
                  (0.02 × BW) + (0.25 × Milk)
                </div>
              </div>
              <div className="text-xl font-bold text-accent-ink">
                <span dir="ltr" className="inline-block font-mono tabular-nums">
                  {dmiCalc.quickDmi !== null
                    ? `${dmiCalc.quickDmi.toFixed(2)} kg DM/d`
                    : '—'}
                </span>
              </div>
            </div>

            {nrcMode && (
              <div className="px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-ink">
                    معادلة NRC (2001) الدقيقة
                  </div>
                  <div className="text-xs text-muted mt-0.5">
                    اللبن المعدل 4% دهن:{' '}
                    <span dir="ltr" className="inline-block font-mono tabular-nums text-ink font-semibold">
                      {dmiCalc.fcm4 !== null ? `${dmiCalc.fcm4.toFixed(2)} kg` : '—'}
                    </span>
                  </div>
                </div>
                <div className="text-xl font-bold text-accent-ink">
                  <span dir="ltr" className="inline-block font-mono tabular-nums">
                    {dmiCalc.nrcDmi !== null
                      ? `${dmiCalc.nrcDmi.toFixed(2)} kg DM/d`
                      : '—'}
                  </span>
                </div>
              </div>
            )}

            <div className="px-5 sm:px-6 py-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-ink">
                    كفاءة التحويل للبن (Feed Efficiency)
                  </div>
                  <div className="text-xs text-muted mt-0.5">
                    {dmiCalc.efficiencySource}
                  </div>
                </div>
                <div className="text-2xl font-bold text-ink">
                  <span dir="ltr" className="inline-block font-mono tabular-nums">
                    {dmiCalc.feedEfficiency !== null
                      ? dmiCalc.feedEfficiency.toFixed(2)
                      : '—'}
                  </span>
                </div>
              </div>

              {feStatus && (
                <div
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold ${feStatus.classes}`}
                >
                  <feStatus.icon className="w-4 h-4 shrink-0" />
                  <span>{feStatus.label}</span>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* PANEL C: Calf Colostrum & Weaning Calculator */}
      {activeTab === 'calf' && (
        <section
          role="tabpanel"
          aria-label="حاسبة السرسوب والفطام"
          className="rounded-2xl border border-hairline bg-surface overflow-hidden divide-y divide-hairline"
        >
          <div className="p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-ink leading-[1.35]">
                  حاسبة السرسوب وقرار الفطام للعجول الرضيعة
                </h2>
                <p className="text-xs text-muted mt-0.5">
                  احسب الجرعة الدقيقة للسرسوب عند الميلاد ومستهدف علف البادئ للفطام
                </p>
              </div>
              <button
                type="button"
                onClick={resetCalf}
                className="inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 rounded-xl border border-hairline bg-canvas text-xs font-semibold text-ink hover:border-accent whitespace-nowrap transition-transform duration-150 ease-out active:scale-[0.98]"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span>إعادة تعيين</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-sm font-semibold text-ink">
                  وزن العجل عند الميلاد (<span dir="ltr" className="inline-block font-mono">kg</span>)
                </span>
                <input
                  type="number"
                  inputMode="decimal"
                  dir="ltr"
                  step="1"
                  min="1"
                  value={birthWeightInput}
                  onChange={(e) => setBirthWeightInput(e.target.value)}
                  className={`w-full min-h-11 px-3.5 rounded-xl border bg-canvas text-base font-mono text-ink tabular-nums focus:outline-none ${
                    calfCalc.errors.birthW
                      ? 'border-rose-600'
                      : 'border-hairline focus:border-accent'
                  }`}
                />
                {calfCalc.errors.birthW && (
                  <p className="text-xs font-medium text-rose-700 dark:text-rose-400">
                    {calfCalc.errors.birthW}
                  </p>
                )}
              </label>

              <label className="block space-y-1.5">
                <span className="text-sm font-semibold text-ink">
                  الوزن الحالي للعجل عند الفطام — اختياري (<span dir="ltr" className="inline-block font-mono">kg</span>)
                </span>
                <input
                  type="number"
                  inputMode="decimal"
                  dir="ltr"
                  step="1"
                  min="1"
                  placeholder="مثال: 65"
                  value={currentWeightInput}
                  onChange={(e) => setCurrentWeightInput(e.target.value)}
                  className={`w-full min-h-11 px-3.5 rounded-xl border bg-canvas text-base font-mono text-ink placeholder:font-sans placeholder:text-muted tabular-nums focus:outline-none ${
                    calfCalc.errors.currentW
                      ? 'border-rose-600'
                      : 'border-hairline focus:border-accent'
                  }`}
                />
                {calfCalc.errors.currentW && (
                  <p className="text-xs font-medium text-rose-700 dark:text-rose-400">
                    {calfCalc.errors.currentW}
                  </p>
                )}
              </label>
            </div>
          </div>

          <div className="divide-y divide-hairline bg-canvas/40">
            {/* Colostrum Output */}
            <div className="p-5 sm:p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-ink">
                    كمية السرسوب المطلوبة عند الولادة (12% – 15% من الوزن)
                  </div>
                  <div className="text-xs text-muted mt-0.5">
                    الكمية الإجمالية الموصى بها باللتر والكوارت الأمريكي
                  </div>
                </div>
                <div className="text-end">
                  <div className="text-xl font-bold text-accent-ink">
                    <span dir="ltr" className="inline-block font-mono tabular-nums">
                      {calfCalc.colostrumMinL !== null && calfCalc.colostrumMaxL !== null
                        ? `${calfCalc.colostrumMinL.toFixed(1)} – ${calfCalc.colostrumMaxL.toFixed(1)} L`
                        : '—'}
                    </span>
                  </div>
                  {calfCalc.colostrumMinQt !== null && calfCalc.colostrumMaxQt !== null && (
                    <div className="text-xs text-muted">
                      يعادل{' '}
                      <span dir="ltr" className="inline-block font-mono tabular-nums">
                        {calfCalc.colostrumMinQt.toFixed(1)} – {calfCalc.colostrumMaxQt.toFixed(1)} US qt
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-amber-600/30 bg-amber-50/80 text-amber-900 dark:bg-amber-950/35 dark:text-amber-300 text-xs sm:text-sm font-semibold">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>خلال أول ساعة من الولادة — جودة &gt; 50 جم/لتر IgG</span>
              </div>
            </div>

            {/* Starter Weaning Output */}
            <div className="p-5 sm:p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-ink">
                    كمية علف البادئ لقرار الفطام (1.3% – 1.5% من الوزن)
                  </div>
                  <div className="text-xs text-muted mt-0.5">
                    {calfCalc.usingBirthFallback
                      ? 'محسوبة على وزن الميلاد — أدخل الوزن الحالي لتحديث الرقم'
                      : 'محسوبة على الوزن الحالي للعجل'}
                  </div>
                </div>
                <div className="text-xl font-bold text-accent-ink">
                  <span dir="ltr" className="inline-block font-mono tabular-nums">
                    {calfCalc.starterMinKg !== null && calfCalc.starterMaxKg !== null
                      ? `${calfCalc.starterMinKg.toFixed(2)} – ${calfCalc.starterMaxKg.toFixed(2)} kg/day`
                      : '—'}
                  </span>
                </div>
              </div>

              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-emerald-700/25 bg-accent-soft text-accent-ink text-xs sm:text-sm font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>لمدة 3 أيام متتالية وممنوع الفطام قبل عمر 4 أسابيع</span>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

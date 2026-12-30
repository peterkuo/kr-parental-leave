'use strict';

// Single-source-of-truth adapter delegating all 2025–2026 South Korea Parental Leave Benefit
// (일반 육아휴직급여 / 6+6 부모육아휴직제 / 한부모 특례 / 18개월 연장 / 일할계산 10원 미만 절사)
// exact BigInt calculations to calculator-kit v1.1.0 + calc-descriptor.js.
const KrParentalLeaveCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const KR_2026 = DESCRIPTOR.params.kr2025_26;

const LAW_META = Object.freeze({
  region: 'KR',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function isLawReviewDue(now = new Date()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError('isLawReviewDue requires a valid Date');
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: LAW_META.timeZone || 'Asia/Seoul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  const localDay = Number(`${parts.year}${parts.month}${parts.day}`);
  return localDay >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const MAX_WAGE_KRW = Number(KR_2026.maxWageKrw); // 50000000
const FLOOR_KRW = Number(KR_2026.floorKrw); // 700000
const MIN_INSURED_DAYS = Number(KR_2026.minInsuredDays); // 180
const DEFAULT_EVAL_DATE = '2026-06-15';

const VALID_REGIMES = Object.freeze(['standard', 'six_plus_six', 'single_parent']);
const VALID_BOOL_FLAGS = Object.freeze(['0', '1']);
const VALID_DAYS_IN_MONTH = Object.freeze(['28', '29', '30', '31']);

const RUNTIME_STATE_ALLOWED_KEYS = Object.freeze([
  'regime',
  'parent1WageKrw',
  'parent1Months',
  'parent1InsuredDays',
  'parent2WageKrw',
  'parent2Months',
  'parent2InsuredDays',
  'childAgeMonths',
  'isDisabledChild',
  'bothParents3m',
  'partialDays',
  'daysInMonth'
]);
const RUNTIME_STATE_KEY_SET = new Set(RUNTIME_STATE_ALLOWED_KEYS);

const RUNTIME_DRAFT_ALLOWED_KEYS = Object.freeze([
  'parent1WageKrw',
  'parent1Months',
  'parent1InsuredDays',
  'parent2WageKrw',
  'parent2Months',
  'parent2InsuredDays',
  'childAgeMonths',
  'partialDays'
]);
const RUNTIME_DRAFT_KEY_SET = new Set(RUNTIME_DRAFT_ALLOWED_KEYS);

const COMPUTE_INPUT_ALLOWED_KEYS = Object.freeze([
  ...RUNTIME_STATE_ALLOWED_KEYS,
  'evaluationDate'
]);
const COMPUTE_INPUT_KEY_SET = new Set(COMPUTE_INPUT_ALLOWED_KEYS);

const OPTIONS_ALLOWED_KEYS = Object.freeze(['evaluationDate', 'now']);
const OPTIONS_KEY_SET = new Set(OPTIONS_ALLOWED_KEYS);

const HASH_ALLOWED_KEYS = Object.freeze([
  'rg', 'w1', 'm1', 'd1', 'w2', 'm2', 'd2', 'ca', 'dc', 'b3', 'pd', 'dm'
]);
const HASH_KEY_SET = new Set(HASH_ALLOWED_KEYS);

const DEFAULT_STATE = Object.freeze({
  regime: 'standard',
  parent1WageKrw: 3500000,
  parent1Months: 12,
  parent1InsuredDays: 200,
  parent2WageKrw: 3500000,
  parent2Months: 6,
  parent2InsuredDays: 200,
  childAgeMonths: 6,
  isDisabledChild: '0',
  bothParents3m: '0',
  partialDays: 0,
  daysInMonth: '31'
});

const SCENARIO_PRESETS = Object.freeze({
  standard12m: DEFAULT_STATE,
  sixPlusSixMax: Object.freeze({
    ...DEFAULT_STATE,
    regime: 'six_plus_six',
    parent1WageKrw: 5000000,
    parent1Months: 6,
    parent1InsuredDays: 240,
    parent2WageKrw: 4200000,
    parent2Months: 6,
    parent2InsuredDays: 240,
    childAgeMonths: 12,
    bothParents3m: '1'
  }),
  singleParent18m: Object.freeze({
    ...DEFAULT_STATE,
    regime: 'single_parent',
    parent1WageKrw: 3200000,
    parent1Months: 18,
    parent1InsuredDays: 365,
    parent2WageKrw: 0,
    parent2Months: 0,
    parent2InsuredDays: 0,
    childAgeMonths: 6,
    bothParents3m: '0'
  }),
  sixPlusSixAsymmetric: Object.freeze({
    ...DEFAULT_STATE,
    regime: 'six_plus_six',
    parent1WageKrw: 4000000,
    parent1Months: 18,
    parent1InsuredDays: 300,
    parent2WageKrw: 3500000,
    parent2Months: 3,
    parent2InsuredDays: 200,
    childAgeMonths: 6,
    bothParents3m: '1'
  })
});

function fmtKrw(krw) {
  const bi = typeof krw === 'bigint' ? krw : BigInt(Math.trunc(Number(krw) || 0));
  return CK.formatMinorCurrencyBigInt(bi, {
    digits: 0,
    decimal: '.',
    group: ',',
    symbol: '₩',
    symbolPosition: 'prefix',
    space: '',
    signed: false
  });
}

function fmtSignedKrw(krw) {
  const bi = typeof krw === 'bigint' ? krw : BigInt(Math.trunc(Number(krw) || 0));
  return CK.formatMinorCurrencyBigInt(bi, {
    digits: 0,
    decimal: '.',
    group: ',',
    symbol: '₩',
    symbolPosition: 'prefix',
    space: '',
    signed: true
  });
}

function parseKrwStrict(raw, { min = 0, max = MAX_WAGE_KRW } = {}) {
  if (raw === undefined || raw === null) return null;
  const str = typeof raw === 'number' && Number.isSafeInteger(raw) ? String(raw) : raw;
  if (typeof str !== 'string') return null;
  const parsed = CK.parseStrictInputNumber(str, {
    digits: 0,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') return null;
  return Number(parsed.value);
}

function parseIntStrict(raw, { min = 0, max = 3650 } = {}) {
  return parseKrwStrict(raw, { min, max });
}

function assertSafeIntInRange(val, min, max, label) {
  if (typeof val !== 'number' || !Number.isSafeInteger(val) || val < min || val > max) {
    throw new RangeError(`${label} must be a safe integer in [${min}, ${max}]`);
  }
  return val;
}

function normalizeStateRuntime(input = {}) {
  CK.assertPlainObjectKeys(input, RUNTIME_STATE_KEY_SET, {
    allowUndefinedValues: false,
    rejectAccessors: true,
    label: 'state'
  });
  const m = { ...DEFAULT_STATE, ...input };
  if (!VALID_REGIMES.includes(m.regime)) throw new RangeError(`Invalid regime: ${m.regime}`);
  if (!VALID_BOOL_FLAGS.includes(m.isDisabledChild)) throw new RangeError(`Invalid isDisabledChild: ${m.isDisabledChild}`);
  if (!VALID_BOOL_FLAGS.includes(m.bothParents3m)) throw new RangeError(`Invalid bothParents3m: ${m.bothParents3m}`);
  if (!VALID_DAYS_IN_MONTH.includes(String(m.daysInMonth))) throw new RangeError(`Invalid daysInMonth: ${m.daysInMonth}`);

  assertSafeIntInRange(m.parent1WageKrw, 0, MAX_WAGE_KRW, 'parent1WageKrw');
  assertSafeIntInRange(m.parent1Months, 1, 18, 'parent1Months');
  assertSafeIntInRange(m.parent1InsuredDays, 0, 3650, 'parent1InsuredDays');
  assertSafeIntInRange(m.parent2WageKrw, 0, MAX_WAGE_KRW, 'parent2WageKrw');
  assertSafeIntInRange(m.parent2Months, 0, 18, 'parent2Months');
  assertSafeIntInRange(m.parent2InsuredDays, 0, 3650, 'parent2InsuredDays');
  assertSafeIntInRange(m.childAgeMonths, 0, 108, 'childAgeMonths');
  assertSafeIntInRange(m.partialDays, 0, 30, 'partialDays');

  return Object.freeze({
    regime: m.regime,
    parent1WageKrw: m.parent1WageKrw,
    parent1Months: m.parent1Months,
    parent1InsuredDays: m.parent1InsuredDays,
    parent2WageKrw: m.parent2WageKrw,
    parent2Months: m.parent2Months,
    parent2InsuredDays: m.parent2InsuredDays,
    childAgeMonths: m.childAgeMonths,
    isDisabledChild: m.isDisabledChild,
    bothParents3m: m.bothParents3m,
    partialDays: m.partialDays,
    daysInMonth: String(m.daysInMonth)
  });
}

function encodeScenarioHash(stateInput) {
  const s = normalizeStateRuntime(stateInput);
  const parts = [
    `rg=${encodeURIComponent(s.regime)}`,
    `w1=${encodeURIComponent(String(s.parent1WageKrw))}`,
    `m1=${encodeURIComponent(String(s.parent1Months))}`,
    `d1=${encodeURIComponent(String(s.parent1InsuredDays))}`,
    `w2=${encodeURIComponent(String(s.parent2WageKrw))}`,
    `m2=${encodeURIComponent(String(s.parent2Months))}`,
    `d2=${encodeURIComponent(String(s.parent2InsuredDays))}`,
    `ca=${encodeURIComponent(String(s.childAgeMonths))}`,
    `dc=${encodeURIComponent(s.isDisabledChild)}`,
    `b3=${encodeURIComponent(s.bothParents3m)}`,
    `pd=${encodeURIComponent(String(s.partialDays))}`,
    `dm=${encodeURIComponent(s.daysInMonth)}`
  ];
  return '#' + parts.join('&');
}

function parseScenarioHashStatus(rawHash) {
  const parsed = CK.parseStrictScenarioHash(rawHash, HASH_KEY_SET);
  if (parsed.status === 'empty') return { status: 'empty', state: null, reason: null };
  if (parsed.status !== 'valid') return { status: 'invalid', state: null, reason: parsed.reason || 'invalid-hash' };

  const p = parsed.params;
  const has = k => Object.prototype.hasOwnProperty.call(p, k);
  const next = { ...DEFAULT_STATE };

  if (has('rg')) {
    if (!VALID_REGIMES.includes(p.rg)) return { status: 'invalid', state: null, reason: 'invalid-regime' };
    next.regime = p.rg;
  }
  if (has('w1')) {
    const v = parseKrwStrict(p.w1, { min: 0, max: MAX_WAGE_KRW });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-p1-wage' };
    next.parent1WageKrw = v;
  }
  if (has('m1')) {
    const v = parseIntStrict(p.m1, { min: 1, max: 18 });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-p1-months' };
    next.parent1Months = v;
  }
  if (has('d1')) {
    const v = parseIntStrict(p.d1, { min: 0, max: 3650 });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-p1-insured-days' };
    next.parent1InsuredDays = v;
  }
  if (has('w2')) {
    const v = parseKrwStrict(p.w2, { min: 0, max: MAX_WAGE_KRW });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-p2-wage' };
    next.parent2WageKrw = v;
  }
  if (has('m2')) {
    const v = parseIntStrict(p.m2, { min: 0, max: 18 });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-p2-months' };
    next.parent2Months = v;
  }
  if (has('d2')) {
    const v = parseIntStrict(p.d2, { min: 0, max: 3650 });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-p2-insured-days' };
    next.parent2InsuredDays = v;
  }
  if (has('ca')) {
    const v = parseIntStrict(p.ca, { min: 0, max: 108 });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-child-age' };
    next.childAgeMonths = v;
  }
  if (has('dc')) {
    if (!VALID_BOOL_FLAGS.includes(p.dc)) return { status: 'invalid', state: null, reason: 'invalid-disabled-flag' };
    next.isDisabledChild = p.dc;
  }
  if (has('b3')) {
    if (!VALID_BOOL_FLAGS.includes(p.b3)) return { status: 'invalid', state: null, reason: 'invalid-both-3m-flag' };
    next.bothParents3m = p.b3;
  }
  if (has('pd')) {
    const v = parseIntStrict(p.pd, { min: 0, max: 30 });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-partial-days' };
    next.partialDays = v;
  }
  if (has('dm')) {
    if (!VALID_DAYS_IN_MONTH.includes(p.dm)) return { status: 'invalid', state: null, reason: 'invalid-days-in-month' };
    next.daysInMonth = p.dm;
  }

  return { status: 'valid', state: Object.freeze(next), reason: null };
}

function parseScenarioHash(rawHash) {
  const res = parseScenarioHashStatus(rawHash);
  return res.status === 'valid' ? res.state : null;
}

function failResult(errorField, reason) {
  return Object.freeze({
    ok: false,
    actionsAllowed: false,
    errorField: errorField || null,
    reason: reason || 'invalid-input'
  });
}

const EXTENSION_EFFECTIVE_DATE = '2025-02-23';

function computeMaxAllowedMonths(s, evaluationDate = DEFAULT_EVAL_DATE) {
  if (typeof evaluationDate === 'string' && evaluationDate < EXTENSION_EFFECTIVE_DATE) {
    return 12;
  }
  if (s.regime === 'single_parent') return 18;
  if (s.isDisabledChild === '1') return 18;
  if (s.regime === 'six_plus_six') {
    return (s.parent1Months >= 3 && s.parent2Months >= 3) ? 18 : 12;
  }
  return s.bothParents3m === '1' ? 18 : 12;
}

function computeKrParentalLeave(rawInput = {}, options = {}) {
  try {
    CK.assertPlainObjectKeys(rawInput, COMPUTE_INPUT_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'input'
    });
    CK.assertPlainObjectKeys(options, OPTIONS_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'options'
    });
  } catch (err) {
    return failResult(null, err.message);
  }

  const s = { ...DEFAULT_STATE };
  const has = k => Object.prototype.hasOwnProperty.call(rawInput, k);

  if (has('regime')) {
    if (!VALID_REGIMES.includes(rawInput.regime)) return failResult('regime', 'invalid-regime');
    s.regime = rawInput.regime;
  }
  const intSpecs = [
    ['parent1WageKrw', 0, MAX_WAGE_KRW],
    ['parent1Months', 1, 18],
    ['parent1InsuredDays', 0, 3650],
    ['parent2WageKrw', 0, MAX_WAGE_KRW],
    ['parent2Months', 0, 18],
    ['parent2InsuredDays', 0, 3650],
    ['childAgeMonths', 0, 108],
    ['partialDays', 0, 30]
  ];
  for (const [key, min, max] of intSpecs) {
    if (has(key)) {
      const v = parseKrwStrict(rawInput[key], { min, max });
      if (v === null) return failResult(key, `invalid-${key}`);
      s[key] = v;
    }
  }
  if (has('isDisabledChild')) {
    if (!VALID_BOOL_FLAGS.includes(String(rawInput.isDisabledChild))) return failResult('isDisabledChild', 'invalid-isDisabledChild');
    s.isDisabledChild = String(rawInput.isDisabledChild);
  }
  if (has('bothParents3m')) {
    if (!VALID_BOOL_FLAGS.includes(String(rawInput.bothParents3m))) return failResult('bothParents3m', 'invalid-bothParents3m');
    s.bothParents3m = String(rawInput.bothParents3m);
  }
  if (has('daysInMonth')) {
    if (!VALID_DAYS_IN_MONTH.includes(String(rawInput.daysInMonth))) return failResult('daysInMonth', 'invalid-daysInMonth');
    s.daysInMonth = String(rawInput.daysInMonth);
  }

  // Strict cross-field validation (R266 — NEVER silently clamp!)
  if (s.regime === 'six_plus_six') {
    if (s.childAgeMonths > 18) {
      return failResult('childAgeMonths', 'six-plus-six-child-age-exceeds-18');
    }
    if (s.parent2Months < 1) {
      return failResult('parent2Months', 'six-plus-six-requires-both-parents');
    }
  }

  const evalDate = options.evaluationDate || rawInput.evaluationDate || DEFAULT_EVAL_DATE;
  const maxAllowedMonths = computeMaxAllowedMonths(s, evalDate);
  if (s.parent1Months > maxAllowedMonths) {
    return failResult('parent1Months', 'parent1-months-exceed-statutory-max');
  }
  if (s.regime === 'six_plus_six' && s.parent2Months > maxAllowedMonths) {
    return failResult('parent2Months', 'parent2-months-exceed-statutory-max');
  }

  const dim = Number(s.daysInMonth);
  if (s.partialDays >= dim) {
    return failResult('partialDays', 'partial-days-exceed-month-days');
  }
  if (s.parent1Months === maxAllowedMonths && s.partialDays > 0) {
    return failResult('partialDays', 'partial-days-exceed-statutory-max');
  }

  const engineRes = kitEngine.evaluate({
    regime: s.regime,
    parent1WageKrw: String(s.parent1WageKrw),
    parent1Months: String(s.parent1Months),
    parent1InsuredDays: String(s.parent1InsuredDays),
    parent2WageKrw: String(s.parent2WageKrw),
    parent2Months: String(s.parent2Months),
    parent2InsuredDays: String(s.parent2InsuredDays),
    childAgeMonths: String(s.childAgeMonths),
    isDisabledChild: s.isDisabledChild,
    bothParents3m: s.bothParents3m,
    partialDays: String(s.partialDays),
    daysInMonth: s.daysInMonth
  }, { evaluationDate: evalDate });

  if (!engineRes.actionsAllowed || !engineRes.snapshot) {
    return failResult(engineRes.errorField || null, engineRes.reason || 'engine-failed');
  }

  const o = engineRes.snapshot.outputs;
  const num = k => Number(o[k]);

  return Object.freeze({
    ok: true,
    actionsAllowed: true,
    snapshot: engineRes.snapshot,
    state: Object.freeze(s),
    maxAllowedMonths,
    p1Eligible: Boolean(o.p1Eligible),
    p2Eligible: Boolean(o.p2Eligible),
    matchedMonths: num('matchedMonths'),
    p1MonthsPay: Object.freeze([num('p1M1'), num('p1M2'), num('p1M3'), num('p1M4'), num('p1M5'), num('p1M6')]),
    p2MonthsPay: Object.freeze([num('p2M1'), num('p2M2'), num('p2M3'), num('p2M4'), num('p2M5'), num('p2M6')]),
    p1Tier1TotalKrw: num('p1Tier1TotalKrw'),
    p1Tier2TotalKrw: num('p1Tier2TotalKrw'),
    p1Tier3Months: num('p1Tier3Months'),
    p1Tier3RateKrw: num('p1Tier3RateKrw'),
    p1Tier3TotalKrw: num('p1Tier3TotalKrw'),
    p1PartialBenefitKrw: num('p1PartialBenefitKrw'),
    parent1TotalKrw: num('parent1TotalKrw'),
    p2Tier1TotalKrw: num('p2Tier1TotalKrw'),
    p2Tier2TotalKrw: num('p2Tier2TotalKrw'),
    p2Tier3Months: num('p2Tier3Months'),
    p2Tier3RateKrw: num('p2Tier3RateKrw'),
    p2Tier3TotalKrw: num('p2Tier3TotalKrw'),
    parent2TotalKrw: num('parent2TotalKrw'),
    householdTotalKrw: num('householdTotalKrw'),
    avgMonthlyKrw: num('avgMonthlyKrw'),
    postReturnRetentionKrw: 0,
    incomeTaxKrw: 0
  });
}

function evaluateRuntimeWithDrafts(stateInput, drafts = {}, options = {}) {
  try {
    CK.assertPlainObjectKeys(drafts, RUNTIME_DRAFT_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'drafts'
    });
  } catch (err) {
    return failResult(null, err.message);
  }
  const keys = Object.keys(drafts);
  if (keys.length > 0) {
    return failResult(keys[0], `invalid-draft-${keys[0]}`);
  }
  return computeKrParentalLeave(stateInput, options);
}

return {
  LAW_META,
  isLawReviewDue,
  MAX_WAGE_KRW,
  FLOOR_KRW,
  MIN_INSURED_DAYS,
  VALID_REGIMES,
  VALID_BOOL_FLAGS,
  VALID_DAYS_IN_MONTH,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtKrw,
  fmtSignedKrw,
  parseKrwStrict,
  parseIntStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  computeMaxAllowedMonths,
  computeKrParentalLeave,
  evaluateRuntimeWithDrafts
};
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = KrParentalLeaveCalc;
}

'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const calcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof KrParentalLeaveCalc !== 'undefined' ? KrParentalLeaveCalc : null);
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);

if (!calcMod || !CK) {
  throw new Error('KrParentalLeaveCalc (calc.js) and CalculatorKit (calc-kit.js) must be loaded before app.js');
}

const {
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
} = calcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const OPTIN_KEY = 'kr-parental-leave.storageOptIn';
  const OPTIN_GEN_KEY = 'kr-parental-leave.storageOptInGen';
  const STORAGE_V2_KEY = 'kr-parental-leave.state.v2';
  const STORAGE_V1_KEY = 'kr-parental-leave.state.v1';
  const STORAGE_MIRROR_KEY = 'kr-parental-leave.state.v2.mirror';
  const LANG_KEY = 'kr-parental-leave.language';

  // R266 guardrail: EVERY derived output node (including #traceRuleVal) retracts to '—' on invalid state/draft/hash.
  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroTotalOut', 'heroSubOut',
    'barP1Val', 'barP2Val', 'barPartialVal', 'barTotalVal',
    'tier1Out', 'tier1Sub',
    'tier2Out', 'tier2Sub',
    'tier3Out', 'tier3Sub',
    'retainOut', 'retainSub',
    'eligOut', 'maxMonthsOut', 'matchOut', 'taxOut',
    'traceRuleVal'
  ]);

  // Strict v1.1.0 schema using `options: [...]` for all enum fields
  const stateSchema = CK.createStrictStateSchema({
    regime: { type: 'enum', options: [...VALID_REGIMES], default: DEFAULT_STATE.regime },
    parent1WageKrw: { type: 'int', min: 0, max: MAX_WAGE_KRW, default: DEFAULT_STATE.parent1WageKrw, v2String: true },
    parent1Months: { type: 'int', min: 1, max: 18, default: DEFAULT_STATE.parent1Months },
    parent1InsuredDays: { type: 'int', min: 0, max: 3650, default: DEFAULT_STATE.parent1InsuredDays },
    parent2WageKrw: { type: 'int', min: 0, max: MAX_WAGE_KRW, default: DEFAULT_STATE.parent2WageKrw, v2String: true },
    parent2Months: { type: 'int', min: 0, max: 18, default: DEFAULT_STATE.parent2Months },
    parent2InsuredDays: { type: 'int', min: 0, max: 3650, default: DEFAULT_STATE.parent2InsuredDays },
    childAgeMonths: { type: 'int', min: 0, max: 108, default: DEFAULT_STATE.childAgeMonths },
    isDisabledChild: { type: 'enum', options: [...VALID_BOOL_FLAGS], default: DEFAULT_STATE.isDisabledChild },
    bothParents3m: { type: 'enum', options: [...VALID_BOOL_FLAGS], default: DEFAULT_STATE.bothParents3m },
    partialDays: { type: 'int', min: 0, max: 30, default: DEFAULT_STATE.partialDays },
    daysInMonth: { type: 'enum', options: [...VALID_DAYS_IN_MONTH], default: DEFAULT_STATE.daysInMonth }
  });

  let lang = 'ko';
  let storageOptIn = false;
  let optInGen = null;
  let storageCorruptError = false;
  let storageBannerMode = null; // null | 'corrupt' | 'conflict'
  let shareIncludeScenario = false;
  let state = { ...DEFAULT_STATE };
  let drafts = {};
  let editingDomId = null;
  let activeHashError = null;
  let lastValidResult = null;
  let toastUndoSnapshot = null;
  let toastTimer = null;

  function t(key) {
    const dict = (typeof messages !== 'undefined' && (messages[lang] || messages.ko)) || {};
    return dict[key] ?? key;
  }

  function applyLocale(nextLang) {
    lang = nextLang === 'en' ? 'en' : 'ko';
    document.documentElement.lang = lang;
    if (el('language')) el('language').value = lang;
    document.title = t('appTitle');
    for (const node of document.querySelectorAll('[data-text]')) {
      const key = node.getAttribute('data-text');
      if (key) node.textContent = t(key);
    }
  }

  function newGenToken() {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }

  function showStorageBanner(mode) {
    storageBannerMode = mode;
    const banner = el('storageBanner');
    const msg = el('storageBannerMsg');
    const btn = el('recoverStorageBtn');
    if (msg) msg.textContent = mode === 'conflict' ? t('storageConflictMsg') : t('storageRecoveryMsg');
    if (btn) btn.textContent = mode === 'conflict' ? t('storageConflictDismiss') : t('storageRecoverBtn');
    if (banner) banner.hidden = false;
  }

  function hideStorageBanner() {
    storageBannerMode = null;
    if (el('storageBanner')) el('storageBanner').hidden = true;
  }

  function verifyCrossTabOptInFence() {
    if (!storageOptIn || !optInGen) return false;
    try {
      const liveOpt = localStorage.getItem(OPTIN_KEY);
      const liveGen = localStorage.getItem(OPTIN_GEN_KEY);
      if (liveOpt !== '1' || liveGen !== optInGen) {
        const rotatedToNewer = liveOpt === '1' && Boolean(liveGen) && liveGen !== optInGen;
        storageOptIn = false;
        optInGen = null;
        if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
        resetHistory(state);
        if (rotatedToNewer) showStorageBanner('conflict');
        return false;
      }
      return true;
    } catch {
      return false;
    }
  }

  // Strict opt-in persistence: 0 localStorage writes before user opts in!
  function saveStateIfOptIn() {
    if (!storageOptIn || !lastValidResult || !lastValidResult.ok || activeHashError || storageCorruptError || Object.keys(drafts).length > 0) return;
    if (!verifyCrossTabOptInFence()) return;
    try {
      localStorage.setItem(STORAGE_V2_KEY, JSON.stringify(stateSchema.runtimeToV2(state)));
      localStorage.setItem(LANG_KEY, lang);
    } catch { /* ignore quota errors */ }
  }

  // NEVER delete .state.v2.lock
  function clearAllAppStorage() {
    try {
      for (const k of [OPTIN_KEY, OPTIN_GEN_KEY, STORAGE_V2_KEY, STORAGE_V1_KEY, STORAGE_MIRROR_KEY, LANG_KEY]) {
        localStorage.removeItem(k);
      }
    } catch { /* ignore */ }
  }

  function loadInitialStorageAndHash() {
    try {
      if (localStorage.getItem(OPTIN_KEY) === '1') {
        storageOptIn = true;
        optInGen = localStorage.getItem(OPTIN_GEN_KEY) || newGenToken();
        const savedLang = localStorage.getItem(LANG_KEY);
        if (savedLang === 'en' || savedLang === 'ko') lang = savedLang;
        const raw = localStorage.getItem(STORAGE_V2_KEY);
        if (raw !== null) {
          const parsed = JSON.parse(raw);
          if (stateSchema.isValidV2(parsed)) {
            state = { ...stateSchema.v2ToRuntime(parsed) };
          } else {
            storageCorruptError = true;
            showStorageBanner('corrupt');
          }
        }
      }
    } catch {
      storageCorruptError = true;
      showStorageBanner('corrupt');
    }

    const initHash = parseScenarioHashStatus(location.hash);
    if (initHash.status === 'invalid') {
      activeHashError = initHash.reason || 'invalid-hash';
    } else if (initHash.status === 'valid' && initHash.state) {
      state = { ...initHash.state };
    }
  }

  loadInitialStorageAndHash();

  const historyStack = CK.createHistoryStack({
    limit: 50,
    initial: { state: { ...state }, drafts: {} }
  });

  function syncUndoButtons() {
    if (el('undoStepBtn')) el('undoStepBtn').disabled = !historyStack.canUndo();
    if (el('redoStepBtn')) el('redoStepBtn').disabled = !historyStack.canRedo();
  }

  function resetHistory(cleanState) {
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    historyStack.clear({ state: { ...cleanState }, drafts: {} });
    syncUndoButtons();
  }

  function showToast(msg, { withUndo = false } = {}) {
    const toast = el('toast');
    const txt = el('toastText');
    const uBtn = el('undoBtn');
    if (!toast || !txt) return;
    txt.textContent = String(msg ?? '');
    if (uBtn) uBtn.hidden = !withUndo;
    if (typeof toast.showPopover === 'function') {
      try { if (!toast.matches(':popover-open')) toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, 2800);
  }

  function clearHashErrorOnUserAction() {
    if (activeHashError) {
      activeHashError = null;
      if (typeof history !== 'undefined' && typeof history.replaceState === 'function' && location.hash) {
        try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
      }
    }
  }

  const PRESET_BTN_MAP = [
    ['standard12m', 'presetStd12Btn'],
    ['sixPlusSixMax', 'preset66MaxBtn'],
    ['singleParent18m', 'presetSingle18Btn'],
    ['sixPlusSixAsymmetric', 'preset66AsymBtn']
  ];

  function statesMatch(a, b) {
    for (const k of Object.keys(DEFAULT_STATE)) {
      if (a[k] !== b[k]) return false;
    }
    return true;
  }

  function syncControlsFromState() {
    const setSel = (id, v) => { if (el(id)) el(id).value = String(v); };
    setSel('regimeIn', state.regime);
    setSel('both3mIn', state.bothParents3m);
    setSel('disabledChildIn', state.isDisabledChild);
    setSel('daysInMonthIn', state.daysInMonth);

    const syncInt = (domId, draftKey, valInt) => {
      const inp = el(domId);
      if (!inp) return;
      if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = String(valInt);
      }
      inp.classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, draftKey));
    };

    syncInt('p1WageIn', 'parent1WageKrw', state.parent1WageKrw);
    syncInt('p1MonthsIn', 'parent1Months', state.parent1Months);
    syncInt('p1InsuredIn', 'parent1InsuredDays', state.parent1InsuredDays);
    syncInt('childAgeIn', 'childAgeMonths', state.childAgeMonths);
    syncInt('p2WageIn', 'parent2WageKrw', state.parent2WageKrw);
    syncInt('p2MonthsIn', 'parent2Months', state.parent2Months);
    syncInt('p2InsuredIn', 'parent2InsuredDays', state.parent2InsuredDays);
    syncInt('partialDaysIn', 'partialDays', state.partialDays);

    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', storageOptIn ? 'true' : 'false');
    if (el('shareIncludeScenarioBtn')) el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');

    const hasDraft = Object.keys(drafts).length > 0;
    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.classList.toggle('is-active', !activeHashError && !hasDraft && statesMatch(state, SCENARIO_PRESETS[presetKey]));
    }
  }

  function setRetracted(message) {
    lastValidResult = null;
    for (const id of DERIVED_OUTPUT_IDS) {
      const node = el(id);
      if (node) node.textContent = '—';
    }
    const pill = el('statusPill');
    if (pill) {
      pill.textContent = t('statusInvalid');
      pill.dataset.status = 'error';
    }
    for (const id of ['barP1Fill', 'barP2Fill', 'barPartialFill', 'barTotalFill']) {
      const bar = el(id);
      if (bar) bar.style.width = '0%';
    }
    const msgEl = el('validationMsg');
    if (msgEl) {
      msgEl.textContent = message;
      msgEl.hidden = false;
    }
    if (el('policyNotice')) el('policyNotice').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = true;
    }
  }

  function errorMessageForReason(reason) {
    switch (reason) {
      case 'six-plus-six-child-age-exceeds-18': return t('err66ChildAge');
      case 'six-plus-six-requires-both-parents': return t('err66NeedBoth');
      case 'parent1-months-exceed-statutory-max': return t('errP1MaxMonths');
      case 'parent2-months-exceed-statutory-max': return t('errP2MaxMonths');
      case 'partial-days-exceed-month-days': return t('errPartialExceedsMonth');
      case 'partial-days-exceed-statutory-max': return t('errPartialExceedsCap');
      default: return t('errInvalidInput');
    }
  }

  function render() {
    syncControlsFromState();
    syncUndoButtons();

    if (storageCorruptError) {
      setRetracted(t('errCorruptStorage'));
      return { ok: false, actionsAllowed: false, snapshot: null };
    }
    if (activeHashError) {
      setRetracted(t('errInvalidHash'));
      return { ok: false, actionsAllowed: false, snapshot: null };
    }

    const res = evaluateRuntimeWithDrafts(state, drafts);
    if (!res.ok) {
      setRetracted(errorMessageForReason(res.reason));
      return { ok: false, actionsAllowed: false, snapshot: null };
    }

    lastValidResult = res;
    if (el('validationMsg')) {
      el('validationMsg').textContent = '';
      el('validationMsg').hidden = true;
    }
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = false;
    }

    if (el('traceRuleVal')) el('traceRuleVal').textContent = `${res.snapshot.ruleSetId} · ${state.regime}`;

    const pill = el('statusPill');
    const notice = el('policyNotice');
    const isKo = lang === 'ko';
    if (!res.p1Eligible && (state.regime !== 'six_plus_six' || !res.p2Eligible)) {
      pill.textContent = t('statusIneligible');
      pill.dataset.status = 'warn';
      if (notice) {
        notice.textContent = isKo
          ? `고용보험법 제70조에 따라 피보험 단위기간이 180일 이상이어야 육아휴직급여가 지급됩니다 (현재 ${state.parent1InsuredDays}일).`
          : `Employment Insurance Act Art. 70 requires at least 180 insured unit days (currently ${state.parent1InsuredDays} days).`;
        notice.hidden = false;
      }
    } else if (state.regime === 'six_plus_six' && (!res.p1Eligible || !res.p2Eligible)) {
      pill.textContent = t('statusPartial66');
      pill.dataset.status = 'warn';
      if (notice) {
        notice.textContent = isKo
          ? '부모 중 한 명이 피보험 단위기간 180일 미만이어서 6+6 특례가 미적용되고, 수급 자격이 있는 부모만 일반 육아휴직급여 기준으로 산정됩니다.'
          : 'One parent has <180 insured days; 6+6 special caps do not apply and only the eligible parent receives Standard rates.';
        notice.hidden = false;
      }
    } else if (state.regime === 'six_plus_six') {
      pill.textContent = t('status66');
      pill.dataset.status = 'info';
      if (notice) {
        notice.textContent = isKo
          ? `6+6 매칭 ${res.matchedMonths}개월 적용(법정 수급권 기준). 순차 사용 시 1번 부모는 일반 급여 우선 수령 후 2번 부모 사용 확인 시 차액 소급 지급.`
          : `6+6 matched ${res.matchedMonths} month(s) (Statutory Entitlement). Sequential users receive Standard rates first and the 6+6 top-up retroactively after Parent 2 is verified.`;
        notice.hidden = false;
      }
    } else if (state.regime === 'single_parent') {
      pill.textContent = t('statusSingle');
      pill.dataset.status = 'ok';
      if (notice) { notice.textContent = ''; notice.hidden = true; }
    } else {
      pill.textContent = t('statusStd');
      pill.dataset.status = 'ok';
      if (notice) { notice.textContent = ''; notice.hidden = true; }
    }

    el('heroTotalOut').textContent = fmtKrw(res.householdTotalKrw);
    const monthsLabel = state.regime === 'six_plus_six'
      ? (isKo ? `부부 합산 ${state.parent1Months + state.parent2Months}개월` : `${state.parent1Months + state.parent2Months} combined mo`)
      : (isKo ? `${state.parent1Months}개월${state.partialDays > 0 ? ` + ${state.partialDays}일` : ''}` : `${state.parent1Months} mo${state.partialDays > 0 ? ` + ${state.partialDays}d` : ''}`);
    el('heroSubOut').textContent = isKo
      ? `월 평균 ${fmtKrw(res.avgMonthlyKrw)} · ${monthsLabel} · 사후지급금 유보 ₩0 (법정 수급권 기준)`
      : `${fmtKrw(res.avgMonthlyKrw)}/mo avg · ${monthsLabel} · ₩0 post-return retention (statutory entitlement)`;

    const maxBar = Math.max(res.householdTotalKrw, res.parent1TotalKrw, res.parent2TotalKrw, res.p1PartialBenefitKrw, 1);
    const pct = v => (res.householdTotalKrw > 0 ? `${Math.min(100, Math.max(0, (v / maxBar) * 100)).toFixed(1)}%` : '0%');
    el('barP1Val').textContent = fmtKrw(res.parent1TotalKrw);
    el('barP2Val').textContent = fmtKrw(res.parent2TotalKrw);
    el('barPartialVal').textContent = fmtKrw(res.p1PartialBenefitKrw);
    el('barTotalVal').textContent = fmtKrw(res.householdTotalKrw);
    el('barP1Fill').style.width = pct(res.parent1TotalKrw);
    el('barP2Fill').style.width = pct(res.parent2TotalKrw);
    el('barPartialFill').style.width = pct(res.p1PartialBenefitKrw);
    el('barTotalFill').style.width = pct(res.householdTotalKrw);

    el('tier1Out').textContent = fmtKrw(res.p1Tier1TotalKrw + res.p2Tier1TotalKrw);
    el('tier1Sub').textContent = state.regime === 'single_parent'
      ? (isKo ? '한부모 월 상한 ₩3,000,000' : 'Single-parent cap ₩3,000,000/mo')
      : (state.regime === 'six_plus_six'
        ? (isKo ? '6+6 1~3월 상한 250·250·300만' : '6+6 M1–3 caps ₩2.5M/2.5M/3.0M')
        : (isKo ? '월 상한 ₩2,500,000' : 'Cap ₩2,500,000/mo'));

    el('tier2Out').textContent = fmtKrw(res.p1Tier2TotalKrw + res.p2Tier2TotalKrw);
    el('tier2Sub').textContent = state.regime === 'six_plus_six'
      ? (isKo ? '6+6 4~6월 상한 350·400·450만' : '6+6 M4–6 caps ₩3.5M/4.0M/4.5M')
      : (isKo ? '월 상한 ₩2,000,000' : 'Cap ₩2,000,000/mo');

    el('tier3Out').textContent = fmtKrw(res.p1Tier3TotalKrw + res.p2Tier3TotalKrw);
    el('tier3Sub').textContent = res.p1Tier3Months + res.p2Tier3Months > 0
      ? (isKo ? `총 ${res.p1Tier3Months + res.p2Tier3Months}개월 · 월 상한 ₩1,600,000` : `${res.p1Tier3Months + res.p2Tier3Months} mo total · cap ₩1,600,000/mo`)
      : (isKo ? '7개월 이상 사용 시 80% 적용' : '80% applies from Month 7+');

    el('retainOut').textContent = '₩0';
    el('retainSub').textContent = isKo ? '2025-01-01 사후지급금 폐지' : '25% holdback abolished 2025-01-01';

    el('eligOut').textContent = state.regime === 'six_plus_six'
      ? (isKo
        ? `부모1 ${res.p1Eligible ? '충족' : '미달'}(${state.parent1InsuredDays}일) · 부모2 ${res.p2Eligible ? '충족' : '미달'}(${state.parent2InsuredDays}일)`
        : `P1 ${res.p1Eligible ? 'OK' : 'Ineligible'} (${state.parent1InsuredDays}d) · P2 ${res.p2Eligible ? 'OK' : 'Ineligible'} (${state.parent2InsuredDays}d)`)
      : (isKo
        ? `${res.p1Eligible ? '충족' : '미달'} (${state.parent1InsuredDays}일 ${res.p1Eligible ? '≥' : '<'} 180일)`
        : `${res.p1Eligible ? 'Eligible' : 'Ineligible'} (${state.parent1InsuredDays}d ${res.p1Eligible ? '≥' : '<'} 180d)`);

    el('maxMonthsOut').textContent = isKo
      ? `최대 ${res.maxAllowedMonths}개월 (3회 분할 · 총 4구간)`
      : `Up to ${res.maxAllowedMonths} months (3 splits / 4 blocks)`;

    el('matchOut').textContent = state.regime === 'six_plus_six'
      ? (isKo ? `각 ${res.matchedMonths}개월 특례 적용 (자녀 ${state.childAgeMonths}개월)` : `${res.matchedMonths} mo matched each (child ${state.childAgeMonths}m)`)
      : (isKo ? '해당 없음 (일반·한부모 유형)' : 'N/A (Standard / Single-Parent)');

    el('taxOut').textContent = isKo
      ? '전액 비과세 (소득세법 제12조)'
      : '100% Tax-Exempt (Income Tax Act Art. 12)';

    return { ok: true, actionsAllowed: true, snapshot: res.snapshot, result: res };
  }

  function buildSummaryText() {
    if (!lastValidResult) return '';
    const r = lastValidResult;
    const isKo = lang === 'ko';
    return (isKo ? [
      `대한민국 육아휴직급여 계산 결과 (${r.snapshot.ruleSetId}, ${state.regime})`,
      `본인 (부모 1, ${state.parent1Months}개월${state.partialDays > 0 ? `+${state.partialDays}일` : ''}): ${fmtKrw(r.parent1TotalKrw)}`,
      `배우자 (부모 2, ${state.regime === 'six_plus_six' ? state.parent2Months : 0}개월): ${fmtKrw(r.parent2TotalKrw)}`,
      `6+6 특례 매칭: ${r.matchedMonths}개월 · 법정 최대 기간: ${r.maxAllowedMonths}개월`,
      `사후지급금 유보: ₩0 (2025-01-01 폐지, 전액 휴직 중 지급)`,
      `소득세: ₩0 (전액 비과세)`,
      `가구 총 법정 수급액: ${fmtKrw(r.householdTotalKrw)}`
    ] : [
      `South Korea Parental Leave Benefit (${r.snapshot.ruleSetId}, ${state.regime})`,
      `Parent 1 (${state.parent1Months}m${state.partialDays > 0 ? `+${state.partialDays}d` : ''}): ${fmtKrw(r.parent1TotalKrw)}`,
      `Parent 2 (${state.regime === 'six_plus_six' ? state.parent2Months : 0}m): ${fmtKrw(r.parent2TotalKrw)}`,
      `6+6 Matched Months: ${r.matchedMonths}m · Statutory Max: ${r.maxAllowedMonths}m`,
      `Post-Return Holdback: ₩0 (abolished 2025-01-01)`,
      `Income Tax: ₩0 (100% tax-exempt)`,
      `Total Household Statutory Entitlement: ${fmtKrw(r.householdTotalKrw)}`
    ]).join('\n');
  }

  function buildCleanUrl() {
    if (!/^https?:$/.test(location.protocol)) return '';
    try {
      const u = new URL(location.href);
      u.search = '';
      u.hash = '';
      return u.toString();
    } catch {
      return `${location.origin}${location.pathname}`;
    }
  }

  async function copyTextSafe(text, successMsg) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
        return true;
      } catch { /* fallback */ }
    }
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = typeof document.execCommand === 'function' ? document.execCommand('copy') : false;
      area.remove();
      showToast(ok ? successMsg : t('shareFailed'));
      return ok;
    } catch {
      showToast(t('shareFailed'));
      return false;
    }
  }

  function exportCsv() {
    if (!lastValidResult) return;
    const r = lastValidResult;
    const rows = [
      [{ kind: 'text', value: 'Metric' }, { kind: 'text', value: 'Value' }, { kind: 'text', value: 'Unit' }],
      [{ kind: 'text', value: 'Rule Set' }, { kind: 'text', value: r.snapshot.ruleSetId }, { kind: 'text', value: 'code' }],
      [{ kind: 'text', value: 'Regime' }, { kind: 'text', value: state.regime }, { kind: 'text', value: 'type' }],
      [{ kind: 'text', value: 'Parent 1 Months 1-3' }, { kind: 'validated-number', minor: BigInt(r.p1Tier1TotalKrw), digits: 0 }, { kind: 'text', value: 'KRW' }],
      [{ kind: 'text', value: 'Parent 1 Months 4-6' }, { kind: 'validated-number', minor: BigInt(r.p1Tier2TotalKrw), digits: 0 }, { kind: 'text', value: 'KRW' }],
      [{ kind: 'text', value: 'Parent 1 Months 7+' }, { kind: 'validated-number', minor: BigInt(r.p1Tier3TotalKrw), digits: 0 }, { kind: 'text', value: 'KRW' }],
      [{ kind: 'text', value: 'Parent 1 Partial Trailing Month' }, { kind: 'validated-number', minor: BigInt(r.p1PartialBenefitKrw), digits: 0 }, { kind: 'text', value: 'KRW' }],
      [{ kind: 'text', value: 'Parent 1 Total' }, { kind: 'validated-number', minor: BigInt(r.parent1TotalKrw), digits: 0 }, { kind: 'text', value: 'KRW' }],
      [{ kind: 'text', value: 'Parent 2 Total' }, { kind: 'validated-number', minor: BigInt(r.parent2TotalKrw), digits: 0 }, { kind: 'text', value: 'KRW' }],
      [{ kind: 'text', value: 'Post-Return Retention (Abolished)' }, { kind: 'validated-number', minor: 0n, digits: 0 }, { kind: 'text', value: 'KRW' }],
      [{ kind: 'text', value: 'Income Tax Withheld (Tax-Exempt)' }, { kind: 'validated-number', minor: 0n, digits: 0 }, { kind: 'text', value: 'KRW' }],
      [{ kind: 'text', value: 'Household Statutory Total' }, { kind: 'validated-number', minor: BigInt(r.householdTotalKrw), digits: 0 }, { kind: 'text', value: 'KRW' }]
    ];
    const csvText = CK.serializeCsvWithBom(rows);
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kr-parental-leave-${r.snapshot.ruleSetId}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t('csvDownloaded'));
  }

  function commitStatePatch(patch, mergeKey = null) {
    clearHashErrorOnUserAction();
    state = { ...state, ...patch };
    if (patch.regime === 'six_plus_six' && el('p2Details')) el('p2Details').open = true;
    historyStack.push({ state: { ...state }, drafts: { ...drafts } }, 'edit', { mergeKey });
    const out = render();
    if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
  }

  function wireIntInput(domId, draftKey, stateKey, min, max) {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('input', e => {
      editingDomId = domId;
      clearHashErrorOnUserAction();
      const raw = e.target.value;
      const parsed = parseIntStrict(raw, { min, max });
      if (parsed === null) {
        drafts = { ...drafts, [draftKey]: raw };
      } else {
        const nextDrafts = { ...drafts };
        delete nextDrafts[draftKey];
        drafts = nextDrafts;
        state = { ...state, [stateKey]: parsed };
      }
      historyStack.push({ state: { ...state }, drafts: { ...drafts } }, 'edit', { mergeKey: `in-${draftKey}` });
      const out = render();
      if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
    });
    inp.addEventListener('blur', () => {
      if (editingDomId === domId) editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = String(state[stateKey]);
      }
    });
  }

  function wireEvents() {
    el('language')?.addEventListener('change', e => {
      applyLocale(e.target.value);
      render();
      // Strict opt-in: NEVER write language to localStorage unless user opted in!
      if (storageOptIn && verifyCrossTabOptInFence()) {
        try { localStorage.setItem(LANG_KEY, lang); } catch {}
      }
    });

    el('regimeIn')?.addEventListener('change', e => commitStatePatch({ regime: e.target.value }, 'regime'));
    el('both3mIn')?.addEventListener('change', e => commitStatePatch({ bothParents3m: e.target.value }, 'bothParents3m'));
    el('disabledChildIn')?.addEventListener('change', e => commitStatePatch({ isDisabledChild: e.target.value }, 'isDisabledChild'));
    el('daysInMonthIn')?.addEventListener('change', e => commitStatePatch({ daysInMonth: e.target.value }, 'daysInMonth'));

    wireIntInput('p1WageIn', 'parent1WageKrw', 'parent1WageKrw', 0, MAX_WAGE_KRW);
    wireIntInput('p1MonthsIn', 'parent1Months', 'parent1Months', 1, 18);
    wireIntInput('p1InsuredIn', 'parent1InsuredDays', 'parent1InsuredDays', 0, 3650);
    wireIntInput('childAgeIn', 'childAgeMonths', 'childAgeMonths', 0, 108);
    wireIntInput('p2WageIn', 'parent2WageKrw', 'parent2WageKrw', 0, MAX_WAGE_KRW);
    wireIntInput('p2MonthsIn', 'parent2Months', 'parent2Months', 0, 18);
    wireIntInput('p2InsuredIn', 'parent2InsuredDays', 'parent2InsuredDays', 0, 3650);
    wireIntInput('partialDaysIn', 'partialDays', 'partialDays', 0, 30);

    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.addEventListener('click', () => {
        editingDomId = null;
        clearHashErrorOnUserAction();
        drafts = {};
        state = { ...SCENARIO_PRESETS[presetKey] };
        if (state.regime === 'six_plus_six' && el('p2Details')) el('p2Details').open = true;
        historyStack.push({ state: { ...state }, drafts: {} }, presetKey);
        const out = render();
        if (out.ok) saveStateIfOptIn();
      });
    }

    el('undoStepBtn')?.addEventListener('click', () => {
      const prev = historyStack.undo();
      if (!prev) return;
      editingDomId = null;
      state = { ...prev.state };
      drafts = { ...(prev.drafts || {}) };
      clearHashErrorOnUserAction();
      const out = render();
      if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
    });

    el('redoStepBtn')?.addEventListener('click', () => {
      const next = historyStack.redo();
      if (!next) return;
      editingDomId = null;
      state = { ...next.state };
      drafts = { ...(next.drafts || {}) };
      clearHashErrorOnUserAction();
      const out = render();
      if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
    });

    el('saveLocalBtn')?.addEventListener('click', () => {
      if (!storageOptIn) {
        storageOptIn = true;
        optInGen = newGenToken();
        if (storageBannerMode === 'conflict') hideStorageBanner();
        el('saveLocalBtn').setAttribute('aria-pressed', 'true');
        try {
          localStorage.setItem(OPTIN_KEY, '1');
          localStorage.setItem(OPTIN_GEN_KEY, optInGen);
        } catch {}
        saveStateIfOptIn();
      } else {
        // P1-01 Generation-Fenced Opt-Out: NEVER delete a newer tab's keys!
        let liveOpt = null;
        let liveGen = null;
        try {
          liveOpt = localStorage.getItem(OPTIN_KEY);
          liveGen = localStorage.getItem(OPTIN_GEN_KEY);
        } catch {}
        const newerTabActive = liveOpt === '1' && Boolean(liveGen) && liveGen !== optInGen;
        storageOptIn = false;
        optInGen = null;
        el('saveLocalBtn').setAttribute('aria-pressed', 'false');
        if (newerTabActive) {
          resetHistory(state);
          showStorageBanner('conflict');
        } else {
          clearAllAppStorage();
          resetHistory(state);
        }
      }
    });

    el('shareIncludeScenarioBtn')?.addEventListener('click', () => {
      shareIncludeScenario = !shareIncludeScenario;
      el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');
    });

    if (el('shareBtn')) {
      el('shareBtn').onclick = async () => {
        if (!lastValidResult) return;
        const base = buildCleanUrl();
        const url = shareIncludeScenario && base ? `${base}${encodeScenarioHash(state)}` : base;
        const title = document.title;
        const payload = shareIncludeScenario
          ? (url ? { title, text: buildSummaryText(), url } : { title, text: buildSummaryText() })
          : (url ? { title, url } : { title });
        if (typeof navigator.share === 'function') {
          try {
            await navigator.share(payload);
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        const fallback = shareIncludeScenario
          ? (url ? `${buildSummaryText()}\n${url}` : buildSummaryText())
          : (url || title);
        await copyTextSafe(fallback, t('shareCopied'));
      };
    }

    if (el('share')) {
      el('share').onclick = async () => {
        const cleanUrl = buildCleanUrl();
        const title = document.title;
        if (typeof navigator.share === 'function') {
          try {
            await navigator.share(cleanUrl ? { title, url: cleanUrl } : { title });
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        await copyTextSafe(cleanUrl || title, t('shareCopied'));
      };
    }

    if (el('copySummaryBtn')) el('copySummaryBtn').onclick = () => copyTextSafe(buildSummaryText(), t('copied'));
    if (el('exportCsvBtn')) el('exportCsvBtn').onclick = () => exportCsv();
    if (el('printBtn')) el('printBtn').onclick = () => window.print();

    const doReset = () => {
      editingDomId = null;
      storageCorruptError = false;
      if (el('storageBanner')) el('storageBanner').hidden = true;
      toastUndoSnapshot = { ...state };
      drafts = {};
      clearHashErrorOnUserAction();
      state = { ...DEFAULT_STATE };
      historyStack.push({ state: { ...state }, drafts: {} }, 'reset');
      const out = render();
      if (out.ok) saveStateIfOptIn();
      showToast(t('toastReset'), { withUndo: true });
    };
    el('resetBtn')?.addEventListener('click', doReset);
    el('errorReset')?.addEventListener('click', () => {
      if (el('errorBanner')) el('errorBanner').hidden = true;
      doReset();
    });

    el('undoBtn')?.addEventListener('click', () => {
      if (!toastUndoSnapshot) return;
      editingDomId = null;
      state = { ...toastUndoSnapshot };
      toastUndoSnapshot = null;
      drafts = {};
      historyStack.push({ state: { ...state }, drafts: {} }, 'undo-reset');
      const out = render();
      if (out.ok) saveStateIfOptIn();
    });

    const clearSaved = () => {
      editingDomId = null;
      storageOptIn = false;
      optInGen = null;
      storageCorruptError = false;
      clearAllAppStorage();
      hideStorageBanner();
      drafts = {};
      clearHashErrorOnUserAction();
      state = { ...DEFAULT_STATE };
      resetHistory(state);
      render();
      showToast(t('toastSavedClear'));
    };
    el('clearSavedBtn')?.addEventListener('click', clearSaved);
    el('recoverStorageBtn')?.addEventListener('click', () => {
      if (storageBannerMode === 'conflict') {
        hideStorageBanner();
        return;
      }
      clearSaved();
    });

    el('help')?.addEventListener('click', () => {
      const dlg = el('helpDialog');
      if (dlg && typeof dlg.showModal === 'function') dlg.showModal();
    });
    el('closeHelpBtn')?.addEventListener('click', () => {
      const dlg = el('helpDialog');
      if (dlg && dlg.open && typeof dlg.close === 'function') dlg.close();
    });

    const grid = document.querySelector('.workbench-grid');
    for (const btn of document.querySelectorAll('.tab-btn')) {
      btn.addEventListener('click', () => {
        if (grid) grid.dataset.activeTab = btn.dataset.tab;
        for (const b of document.querySelectorAll('.tab-btn')) {
          b.classList.toggle('is-active', b === btn);
        }
      });
    }

    window.addEventListener('hashchange', () => {
      const status = parseScenarioHashStatus(location.hash);
      if (status.status === 'empty') {
        activeHashError = null;
        resetHistory(state);
        render();
      } else if (status.status === 'invalid') {
        activeHashError = status.reason || 'invalid-hash';
        resetHistory(state);
        render();
      } else if (status.status === 'valid' && status.state) {
        activeHashError = null;
        editingDomId = null;
        drafts = {};
        state = { ...status.state };
        resetHistory(state);
        render();
      }
    });

    let printSavedDetails = null;
    window.addEventListener('beforeprint', () => {
      if (printSavedDetails) return;
      const list = [...document.querySelectorAll('main details')];
      printSavedDetails = list.map(d => ({ el: d, open: d.open }));
      for (const d of list) d.open = true;
    });
    window.addEventListener('afterprint', () => {
      if (!printSavedDetails) return;
      for (const item of printSavedDetails) item.el.open = item.open;
      printSavedDetails = null;
    });

    window.addEventListener('error', () => { if (el('errorBanner')) el('errorBanner').hidden = false; });
    window.addEventListener('unhandledrejection', () => { if (el('errorBanner')) el('errorBanner').hidden = false; });
  }

  if (el('version') && typeof RELEASE === 'string') el('version').textContent = RELEASE;
  if (el('activeVersion') && typeof RELEASE === 'string') el('activeVersion').textContent = RELEASE;
  if (el('lawReview')) el('lawReview').hidden = !isLawReviewDue();

  applyLocale(lang);
  wireEvents();
  render();
  globalThis.webAppCanReload = () => Object.keys(drafts).length === 0;
}

if (isNodeCjs) {
  module.exports = {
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
}
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();

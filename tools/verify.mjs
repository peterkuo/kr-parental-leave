import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const root = dirname(dirname(fileURLToPath(import.meta.url)));

const calc = require(join(root, 'calc.js'));
const appMod = require(join(root, 'app.js'));
const locales = require(join(root, 'locales.js'));
const oracleDoc = JSON.parse(readFileSync(join(root, 'tools', 'oracles', 'index.json'), 'utf8'));

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
}

// 1. Verify all 28 independent hand-calculated Oracles through calc.js
for (const c of oracleDoc.cases) {
  test(`oracle:${c.id}`, () => {
    const res = calc.computeKrParentalLeave(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(res.ok, true, `${c.id} failed: ${res.reason}`);
    for (const [k, exp] of Object.entries(c.expected)) {
      const actual = res.snapshot.outputs[k];
      if (typeof exp === 'boolean') {
        assert.equal(Boolean(actual), exp, `${c.id}.${k}`);
      } else {
        assert.equal(String(actual), String(exp), `${c.id}.${k}`);
      }
    }
  });
}

// 2. P0-01 regression: 6+6 asymmetric 6m vs 1m -> M2 & M3 revert to Standard Tier 1 (₩2.5M), NOT Tier 2 (₩2.0M)
test('p0-01-unmatched-m2-m3-standard-tier1', () => {
  const res = calc.computeKrParentalLeave({
    regime: 'six_plus_six',
    parent1WageKrw: 5000000,
    parent1Months: 6,
    parent1InsuredDays: 240,
    parent2WageKrw: 5000000,
    parent2Months: 1,
    parent2InsuredDays: 240,
    childAgeMonths: 6
  });
  assert.equal(res.ok, true);
  assert.equal(res.matchedMonths, 1);
  assert.deepEqual([...res.p1MonthsPay], [2500000, 2500000, 2500000, 2000000, 2000000, 2000000]);
  assert.equal(res.parent1TotalKrw, 13500000);
  assert.equal(res.parent2TotalKrw, 2500000);
  assert.equal(res.householdTotalKrw, 16000000);
});

// 3. Cross-field contradictions MUST reject cleanly & retract outputs (never silently clamp)
test('reject-66-child-age-over-18', () => {
  const res = calc.computeKrParentalLeave({ regime: 'six_plus_six', childAgeMonths: 19, parent2Months: 6 });
  assert.equal(res.ok, false);
  assert.equal(res.reason, 'six-plus-six-child-age-exceeds-18');
});

test('reject-66-zero-p2-months', () => {
  const res = calc.computeKrParentalLeave({ regime: 'six_plus_six', childAgeMonths: 6, parent2Months: 0 });
  assert.equal(res.ok, false);
  assert.equal(res.reason, 'six-plus-six-requires-both-parents');
});

test('reject-standard-13m-without-extension', () => {
  const res = calc.computeKrParentalLeave({ regime: 'standard', parent1Months: 13, bothParents3m: '0', isDisabledChild: '0' });
  assert.equal(res.ok, false);
  assert.equal(res.reason, 'parent1-months-exceed-statutory-max');
});

test('reject-partial-days-at-statutory-max-12m', () => {
  const res = calc.computeKrParentalLeave({ regime: 'standard', parent1Months: 12, partialDays: 5, daysInMonth: '31' });
  assert.equal(res.ok, false);
  assert.equal(res.reason, 'partial-days-exceed-statutory-max');
});

test('reject-partial-days-at-statutory-max-18m', () => {
  const res = calc.computeKrParentalLeave({ regime: 'single_parent', parent1Months: 18, partialDays: 1, daysInMonth: '31' });
  assert.equal(res.ok, false);
  assert.equal(res.reason, 'partial-days-exceed-statutory-max');
});

test('reject-partial-days-gte-month-days', () => {
  const res = calc.computeKrParentalLeave({ regime: 'standard', parent1Months: 6, partialDays: 28, daysInMonth: '28' });
  assert.equal(res.ok, false);
  assert.equal(res.reason, 'partial-days-exceed-month-days');
});

// 4. Scenario hash round-trip & strict rejection
test('hash-round-trip-and-invalid-rejection', () => {
  const hash = calc.encodeScenarioHash(calc.SCENARIO_PRESETS.sixPlusSixAsymmetric);
  const parsed = calc.parseScenarioHashStatus(hash);
  assert.equal(parsed.status, 'valid');
  assert.equal(parsed.state.regime, 'six_plus_six');
  assert.equal(parsed.state.parent1Months, 18);
  assert.equal(parsed.state.parent2Months, 3);
  assert.equal(calc.parseScenarioHashStatus('#unknown=1').status, 'invalid');
  assert.equal(calc.parseScenarioHashStatus('#rg=bogus').status, 'invalid');
  assert.equal(calc.parseScenarioHashStatus('#w1=-100').status, 'invalid');
});

// 5. Formatting, locales, and reviewDue
test('locales-and-review-due', () => {
  assert.equal(calc.fmtKrw(23100000), '₩23,100,000');
  assert.equal(locales.detectLanguage(['ko-KR', 'en-US']), 'ko');
  assert.equal(locales.detectLanguage(['en-US']), 'en');
  assert.equal(calc.isLawReviewDue(new Date('2026-12-30T00:00:00Z')), false);
  assert.equal(calc.isLawReviewDue(new Date('2027-02-01T00:00:00Z')), true);
  assert.equal(typeof appMod.computeKrParentalLeave, 'function');
});

// 6. Active draft rejection
test('draft-retraction', () => {
  const res = calc.evaluateRuntimeWithDrafts(calc.DEFAULT_STATE, { parent1WageKrw: '-500' });
  assert.equal(res.ok, false);
  assert.equal(res.actionsAllowed, false);
});

// 7. P1-02: Enforce 2025-02-23 effective date on 18-month extension
test('p1-02-18m-extension-effective-date-gate', () => {
  const preSingle = calc.computeKrParentalLeave(
    { regime: 'single_parent', parent1WageKrw: 3200000, parent1Months: 18, parent1InsuredDays: 365 },
    { evaluationDate: '2025-01-15' }
  );
  assert.equal(preSingle.ok, false);
  assert.equal(preSingle.reason, 'parent1-months-exceed-statutory-max');

  const pre12 = calc.computeKrParentalLeave(
    { regime: 'single_parent', parent1WageKrw: 3200000, parent1Months: 12, parent1InsuredDays: 365 },
    { evaluationDate: '2025-02-22' }
  );
  assert.equal(pre12.ok, true);
  assert.equal(pre12.maxAllowedMonths, 12);

  const post18 = calc.computeKrParentalLeave(
    { regime: 'single_parent', parent1WageKrw: 3200000, parent1Months: 18, parent1InsuredDays: 365 },
    { evaluationDate: '2025-02-23' }
  );
  assert.equal(post18.ok, true);
  assert.equal(post18.maxAllowedMonths, 18);
  assert.equal(post18.householdTotalKrw, 34200000);
});

// 8. P1-05: Rational monthly average with trailing partial days (never inflated above monthly cap)
test('p1-05-rational-avg-monthly-with-partial-days', () => {
  const res = calc.computeKrParentalLeave({
    regime: 'standard',
    parent1WageKrw: 3500000,
    parent1Months: 1,
    parent1InsuredDays: 200,
    partialDays: 10,
    daysInMonth: '31'
  });
  assert.equal(res.ok, true);
  assert.equal(res.householdTotalKrw, 3306450);
  assert.equal(res.avgMonthlyKrw, 2499998);
  assert.ok(res.avgMonthlyKrw <= 2500000);
});

// 9. P1-01 & P2-01: Real 2-tab ON -> OFF -> ON -> stale-tab opt-out generation fence & history reset
import vm from 'node:vm';

function createSharedStorage() {
  const map = new Map();
  return {
    _map: map,
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(String(k), String(v)); },
    removeItem(k) { map.delete(String(k)); },
    clear() { map.clear(); }
  };
}

function mountTab(sharedStorage) {
  const elements = new Map();
  const makeEl = id => {
    const listeners = new Map();
    const attrs = new Map();
    const classes = new Set();
    return {
      id,
      value: '',
      textContent: '',
      hidden: false,
      disabled: false,
      open: false,
      dataset: {},
      style: {},
      classList: {
        add(c) { classes.add(c); },
        remove(c) { classes.delete(c); },
        toggle(c, force) { if (force === undefined) { classes.has(c) ? classes.delete(c) : classes.add(c); } else if (force) classes.add(c); else classes.delete(c); },
        contains(c) { return classes.has(c); }
      },
      setAttribute(k, v) { attrs.set(k, String(v)); },
      getAttribute(k) { return attrs.get(k) ?? null; },
      addEventListener(ev, fn) { if (!listeners.has(ev)) listeners.set(ev, []); listeners.get(ev).push(fn); },
      dispatch(ev, targetOverride) { for (const fn of (listeners.get(ev) || [])) fn({ target: targetOverride || this }); },
      click() { this.dispatch('click'); if (typeof this.onclick === 'function') this.onclick(); }
    };
  };
  const ids = [
    'language', 'undoStepBtn', 'redoStepBtn', 'share', 'help', 'lawReview',
    'storageBanner', 'storageBannerMsg', 'recoverStorageBtn', 'errorBanner', 'errorReset',
    'heroLabelOut', 'statusPill', 'heroTotalOut', 'heroSubOut',
    'barP1Fill', 'barP2Fill', 'barPartialFill', 'barTotalFill',
    'barP1Val', 'barP2Val', 'barPartialVal', 'barTotalVal',
    'tier1Out', 'tier1Sub', 'tier2Out', 'tier2Sub', 'tier3Out', 'tier3Sub', 'retainOut', 'retainSub',
    'traceRuleVal', 'eligOut', 'maxMonthsOut', 'matchOut', 'taxOut',
    'validationMsg', 'policyNotice',
    'copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn', 'shareIncludeScenarioBtn',
    'resetBtn', 'presetStd12Btn', 'preset66MaxBtn', 'presetSingle18Btn', 'preset66AsymBtn',
    'regimeIn', 'p1WageIn', 'p1MonthsIn', 'p1InsuredIn', 'childAgeIn',
    'p2Details', 'p2WageIn', 'p2MonthsIn', 'p2InsuredIn',
    'extDetails', 'both3mIn', 'disabledChildIn',
    'partialDetails', 'partialDaysIn', 'daysInMonthIn',
    'toast', 'toastText', 'undoBtn', 'helpDialog', 'closeHelpBtn',
    'saveLocalBtn', 'clearSavedBtn', 'version', 'activeVersion'
  ];
  for (const id of ids) elements.set(id, makeEl(id));
  elements.get('storageBanner').hidden = true;
  elements.get('errorBanner').hidden = true;

  const winListeners = new Map();
  const loc = { protocol: 'https:', origin: 'https://example.test', pathname: '/kr-parental-leave/', search: '', hash: '', href: 'https://example.test/kr-parental-leave/' };
  const doc = {
    title: '',
    documentElement: { lang: 'ko' },
    getElementById: id => elements.get(id) || null,
    querySelector: () => null,
    querySelectorAll: () => []
  };
  const win = {
    location: loc,
    addEventListener(ev, fn) { if (!winListeners.has(ev)) winListeners.set(ev, []); winListeners.get(ev).push(fn); },
    dispatch(ev) { for (const fn of (winListeners.get(ev) || [])) fn({}); }
  };

  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    URL,
    RELEASE: 'v001',
    document: doc,
    window: win,
    location: loc,
    localStorage: sharedStorage,
    history: { state: null, replaceState() {} },
    navigator: {}
  };
  const ctx = vm.createContext(sandbox);
  for (const file of ['locales.js', 'calc-kit.js', 'calc-descriptor.js', 'calc.js', 'app.js']) {
    vm.runInContext(readFileSync(join(root, file), 'utf8'), ctx, { filename: file });
  }
  return { elements, win, loc };
}

test('p1-01-two-tab-generation-fenced-opt-out', () => {
  const storage = createSharedStorage();
  // 0 writes before opt-in, including language switch
  const tabA = mountTab(storage);
  tabA.elements.get('language').value = 'en';
  tabA.elements.get('language').dispatch('change');
  assert.equal(storage._map.size, 0, 'Zero localStorage writes before opt-in');

  // Tab A opts ON (gen 1) and edits state (populates undo history)
  tabA.elements.get('saveLocalBtn').click();
  assert.equal(storage.getItem('kr-parental-leave.storageOptIn'), '1');
  const gen1 = storage.getItem('kr-parental-leave.storageOptInGen');
  assert.ok(gen1);
  tabA.elements.get('presetSingle18Btn').click();
  assert.equal(tabA.elements.get('undoStepBtn').disabled, false);

  // Tab B loads with gen 1, opts OFF, then opts ON again (gen 2) with different preset
  const tabB = mountTab(storage);
  tabB.elements.get('saveLocalBtn').click(); // OFF -> clears gen 1
  assert.equal(storage.getItem('kr-parental-leave.storageOptIn'), null);
  tabB.elements.get('saveLocalBtn').click(); // ON -> creates gen 2
  const gen2 = storage.getItem('kr-parental-leave.storageOptInGen');
  assert.ok(gen2 && gen2 !== gen1);
  tabB.elements.get('preset66MaxBtn').click();
  const savedV2ByTabB = storage.getItem('kr-parental-leave.state.v2');
  assert.ok(savedV2ByTabB && savedV2ByTabB.includes('six_plus_six'));

  // Stale Tab A clicks opt-out: MUST NOT delete Tab B's gen 2 keys, MUST clear Tab A history & show conflict banner
  tabA.elements.get('saveLocalBtn').click();
  assert.equal(storage.getItem('kr-parental-leave.storageOptIn'), '1', 'Newer tab opt-in preserved');
  assert.equal(storage.getItem('kr-parental-leave.storageOptInGen'), gen2, 'Newer tab gen preserved');
  assert.equal(storage.getItem('kr-parental-leave.state.v2'), savedV2ByTabB, 'Newer tab snapshot preserved');
  assert.equal(tabA.elements.get('saveLocalBtn').getAttribute('aria-pressed'), 'false');
  assert.equal(tabA.elements.get('undoStepBtn').disabled, true, 'Stale tab undo history cleared');
  assert.equal(tabA.elements.get('storageBanner').hidden, false, 'Conflict banner shown');

  // Dismissing conflict banner MUST NOT delete Tab B's keys!
  tabA.elements.get('recoverStorageBtn').click();
  assert.equal(tabA.elements.get('storageBanner').hidden, true);
  assert.equal(storage.getItem('kr-parental-leave.state.v2'), savedV2ByTabB, 'Dismissing conflict preserves newer tab keys');
});

test('p2-01-hashchange-empty-and-invalid-reset-history', () => {
  const storage = createSharedStorage();
  const tab = mountTab(storage);
  tab.elements.get('presetSingle18Btn').click();
  assert.equal(tab.elements.get('undoStepBtn').disabled, false);

  tab.loc.hash = '#bogus=1';
  tab.win.dispatch('hashchange');
  assert.equal(tab.elements.get('undoStepBtn').disabled, true, 'Invalid hash resets history');
  assert.equal(tab.elements.get('heroTotalOut').textContent, '—');

  tab.elements.get('preset66MaxBtn').click();
  assert.equal(tab.elements.get('undoStepBtn').disabled, false);
  tab.loc.hash = '';
  tab.win.dispatch('hashchange');
  assert.equal(tab.elements.get('undoStepBtn').disabled, true, 'Empty hash resets history');
});

console.log(`PASS verify (${passed} tests, ${oracleDoc.cases.length} independent oracles)`);

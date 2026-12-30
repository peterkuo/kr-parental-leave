# LAW-SPEC — `kr-parental-leave` (`South Korea` `2025–2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `kr-parental-leave`
- **Primary Model / Region**: `M05` (L2) · `KR` (`timeZone`: `Asia/Seoul`)
- **Active Law Window**: `2025-01-01` to `2026-12-31` (`reviewDue`: `2027-01-31`)
  - *Enacted Milestones Within Window*:
    - `2025-01-01`: Enforcement Decree of the Employment Insurance Act (`고용보험법 시행령`) Arts. 95 & 95-3 amendments — abolition of 25% post-return retention (`사후지급금 폐지`), raised monthly benefit caps (`₩2.5M / ₩2.0M / ₩1.6M`), single-parent Months 1–3 cap `₩3.0M`, and `6+6 부모육아휴직제` Month 1 cap raised from `₩2.0M` to `₩2.5M`.
    - `2025-02-23`: "Childcare Support 3 Acts" (`육아지원 3법`, amending `남녀고용평등법` Arts. 19 & 19-4) — maximum leave extended from `12 months` to `18 months` per parent when both parents each take `>= 3 months` for the same child, or for single-parent workers (`한부모`) / parents of severely disabled children (`중증장애아동`, per statutory decree); split-use limit expanded from 2 splits (3 segments) to 3 splits (4 segments, `남녀고용평등법` Art. 19-4).
    - `2026-08-20`: Short-term 1-week / 2-week parental leave (`단기 육아휴직`, once per year, deducted from total 12m/18m entitlement; `고용보험법` Art. 70 minimum 7 days for short-term leave) takes effect.
    - `2026-09-18`: Male spouse parental leave when pregnant spouse faces miscarriage/preterm birth risk (`배우자 임신 중 육아휴직`, `남녀고용평등법` Art. 19 & `고용보험법 시행령` Art. 95-3(2)) takes effect. Standard monthly benefit tiers (`₩2.5M / ₩2.0M / ₩1.6M`, 6+6 `₩2.5M–₩4.5M`, single-parent `₩3.0M`) remain unchanged through `2026-12-31`.
- **R0 Status**: `R0-VERIFIED` · Checked At: `2026-12-30`
- **Rule pin**:
  - `kr-parental-leave-2025-26` (`v2025.02.23`, in-force `2025-01-01`–`2026-12-31`):
    - **Standard (`일반 육아휴직급여`, 시행령 제95조)**: Months 1–3 `100%` of monthly ordinary wage (`통상임금`), cap `₩2,500,000/mo`, floor `₩700,000/mo`; Months 4–6 `100%`, cap `₩2,000,000/mo`, floor `₩700,000/mo`; Months 7–12 (or 7–18 if extended) `80%`, cap `₩1,600,000/mo`, floor `₩700,000/mo`. **0% post-return withholding** (`사후지급금` abolished `2025-01-01`).
    - **6+6 Parental Leave (`6+6 부모육아휴직제`, 시행령 제95조의3 제1항)**: Same child, both parents independently satisfy Employment Insurance eligibility (`>= 180` insured unit days each) and both start parental leave while the child is `<= 18 months` old (leave continuing past 18 months still qualifies once started within 18 months). For each parent's matched months `1..min(m1, m2, 6)`, `100%` of that parent's own `통상임금`, floor `₩700,000/mo`, monthly caps **`₩2,500,000 / ₩2,500,000 / ₩3,000,000 / ₩3,500,000 / ₩4,000,000 / ₩4,500,000`**. For any **unmatched month `m > matchedMonths`**, the parent reverts to the exact **Standard tier for month `m`**: **M1–3 → `100%` cap `₩2,500,000`**, **M4–6 → `100%` cap `₩2,000,000`**, **M7–18 → `80%` cap `₩1,600,000`**. Outputs represent **Statutory Entitlement** (if Parent 1 takes leave sequentially before Parent 2, Parent 1 initially receives Standard rates and receives the 6+6 difference retroactively once Parent 2's leave is verified).
    - **Single-Parent Special (`한부모 근로자 특례`, 시행령 제95조의3 제3항)**: Months 1–3 `100%`, cap `₩3,000,000/mo`, floor `₩700,000/mo`; Months 4–6 `100%`, cap `₩2,000,000/mo`, floor `₩700,000/mo`; Months 7–18 `80%`, cap `₩1,600,000/mo`, floor `₩700,000/mo`.
    - **Duration (`남녀고용평등법` 제19조 제2항, eff. `2025-02-23`)**: Up to `12 months` standard per parent (`2025-01-01`–`2025-02-22` strictly capped at `12 months`); up to `18 months` per parent (`2025-02-23+`) if (1) both parents each use `>= 3 months` for the same child, (2) single-parent worker (`한부모가족지원법` Art. 4(1)), or (3) parent of a severely disabled child (`중증장애아동`, per Ministry of Employment and Labor decree).
    - **Tax Treatment (`소득세법` 제12조 제3호 마목)**: Statutory `고용보험법` parental leave benefit is **100% income-tax exempt** (`비과세 근로소득`).
  - Scope exclusions: Pre-2025 legacy 25% post-return retention (`사후지급금` for leave periods on or before `2024-12-31`), public officials / private school teachers (`공무원·사학연금 육아휴직수당`), maternity leave pay (`출산전후휴가급여` — 90/100/120 days under `근로기준법` Art. 74), reduced working hours for childcare (`육아기 근로시간 단축급여`), short-term 1–2 week leave (`단기 육아휴직`, eff. `2026-08-20`), male spouse parental leave during high-risk pregnancy (`배우자 임신 중 육아휴직`, eff. `2026-09-18`, `남녀고용평등법` Art. 19 & `시행령` Art. 95-3(2)), employer discretionary top-ups, and during-leave employment / benefit restrictions (`고용보험법` Art. 70(3) & Art. 73) are out of scope.
  - Refuse calculation and retract outputs on negative/non-numeric inputs, leave months outside statutory caps (`1..12` standard or `1..18` when extension-eligible), `leaveMonths === maxMonths && partialDays > 0` (cannot exceed 12m/18m statutory cap), or cross-field contradictions (e.g., selecting `6+6 부모육아휴직제` when child age at leave start `> 18 months`, or only one parent takes leave).
- **Review**: Independently audited by Codex R0 (`01a2c741-5937-7523-bd97-2a0061df6982`) against South Korea primary statutes (`law.go.kr`, `법제처` `easylaw.go.kr`), Ministry of Employment and Labor (`moel.go.kr`), and Work24 (`work24.go.kr`). All P0/P1/P2 findings resolved and verified.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Ministry of Government Legislation (`법제처 국가법령정보센터`) — *Employment Insurance Act* (`고용보험법`), Arts. 70 & 73 (Eligibility: `>= 180` insured unit days `피보험 단위기간`, `>= 30` actual calendar leave days, 12-month filing deadline; Art. 73 benefit restriction on employment/income) | `2025-01-01` – `2026-12-31` | `in-force` | https://www.law.go.kr/법령/고용보험법/제70조 |
| S2 | Ministry of Government Legislation (`법제처 국가법령정보센터`) — *Enforcement Decree of the Employment Insurance Act* (`고용보험법 시행령`), Art. 95 (Standard tiers: M1–3 `100%` cap `₩2.5M`, M4–6 `100%` cap `₩2.0M`, M7+ `80%` cap `₩1.6M`, floor `₩700K`; 25% `사후지급금` abolished; Art. 95(3) daily pro-rata formula) | `2025-01-01` – `2026-12-31` | `in-force` | https://www.law.go.kr/법령/고용보험법시행령/제95조 |
| S3 | Ministry of Government Legislation (`법제처 국가법령정보센터`) — *Enforcement Decree of the Employment Insurance Act* (`고용보험법 시행령`), Art. 95-3 (Art. 95-3(1) `6+6 부모육아휴직제` caps `₩2.5M/₩2.5M/₩3.0M/₩3.5M/₩4.0M/₩4.5M` for child `<= 18m`; Art. 95-3(2) pregnant-spouse leave eff. `2026-09-18`; Art. 95-3(3) Single-parent `한부모` M1–3 `100%` cap `₩3.0M`, M4–6 `100%` cap `₩2.0M`, M7+ `80%` cap `₩1.6M`) | `2025-01-01` – `2026-12-31` | `in-force` | https://www.law.go.kr/법령/고용보험법시행령/제95조의3 |
| S4 | Ministry of Government Legislation (`법제처 국가법령정보센터`) — *Equal Employment Opportunity and Work-Family Balance Assistance Act* (`남녀고용평등과 일·가정 양립 지원에 관한 법률`), Arts. 19 & 19-4 (Child `<= age 8` or `<= 2nd grade`; `1 year` standard + `6 months` extension to `18 months` eff. `2025-02-23` for both parents `>= 3m`, single parents, or severely disabled child `중증장애아동`; Art. 19-4 3 splits / 4 segments; Art. 19(6)–(7) short-term 1–2w leave eff. `2026-08-20`) | `2025-02-23` – `2026-12-31` | `in-force` | https://www.law.go.kr/법령/남녀고용평등과일ㆍ가정양립지원에관한법률/제19조 |
| S5 | Ministry of Government Legislation (`법제처 국가법령정보센터`) — *Income Tax Act* (`소득세법`), Art. 12(3)(마) (`고용보험법` parental leave benefit is 100% tax-exempt `비과세 근로소득`) | `2025-01-01` – `2026-12-31` | `in-force` | https://www.law.go.kr/법령/소득세법/제12조 |
| S6 | Ministry of Government Legislation (`법제처 국가법령정보센터`) — *Management of the National Funds Act* (`국고금 관리법`), Art. 47(1) (Treasury disbursement rounding: truncate remainders `< ₩10` `10원 미만 절사`) | `2025-01-01` – `2026-12-31` | `in-force` | https://www.law.go.kr/법령/국고금관리법/제47조 |
| S7 | Ministry of Government Legislation (`법제처`) — *Labor Standards Act* (`근로기준법`), Art. 74 (Maternity leave 90 / 100 / 120 days — boundary reference for out-of-scope `출산전후휴가급여`) & *Find Easy Law* (`찾기쉬운 생활법령정보` `easylaw.go.kr`) | `2025-02-23` – `2026-12-31` | `in-force` | https://www.law.go.kr/법령/근로기준법/제74조 |
| S8 | Ministry of Employment and Labor (`고용노동부`) — Official Policy Guidance on 2025–2026 Parental Leave Benefit Expansion & Childcare Support 3 Acts (`육아지원 3법`) | `2025-01-01` – `2026-12-31` | `in-force` | https://www.moel.go.kr/policy/policyinfo/woman/list4.do |
| S9 | Korea Employment Information Service — *Work24 (`고용24`)* Official Parental Leave Benefit Guide & Application Portal | `2025-01-01` – `2026-12-31` | `in-force` | https://www.work24.go.kr/cm/main.do |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds (2025–2026 In-Force)

| Parameter / Tier | Rate (% of Monthly `통상임금`) | Monthly Cap (`상한액`) | Monthly Floor (`하한액`) | Statutory Basis |
|---|---|---|---|---|
| **Standard — Months 1–3** (`일반 1~3개월`) | `100%` | `₩2,500,000` | `₩700,000` | S2 (`시행령` Art. 95(1)(1)) |
| **Standard — Months 4–6** (`일반 4~6개월`) | `100%` | `₩2,000,000` | `₩700,000` | S2 (`시행령` Art. 95(1)(2)) |
| **Standard — Months 7–12 / 7–18** (`일반 7개월 이후`) | `80%` | `₩1,600,000` | `₩700,000` | S2 (`시행령` Art. 95(1)(3)) |
| **6+6 Parental Leave — Month 1** *(per parent)* | `100%` | `₩2,500,000` *(raised from `₩2.0M` eff. `2025-01-01`)* | `₩700,000` | S3 (`시행령` Art. 95-3(1)) |
| **6+6 Parental Leave — Month 2** *(per parent)* | `100%` | `₩2,500,000` | `₩700,000` | S3 (`시행령` Art. 95-3(1)) |
| **6+6 Parental Leave — Month 3** *(per parent)* | `100%` | `₩3,000,000` | `₩700,000` | S3 (`시행령` Art. 95-3(1)) |
| **6+6 Parental Leave — Month 4** *(per parent)* | `100%` | `₩3,500,000` | `₩700,000` | S3 (`시행령` Art. 95-3(1)) |
| **6+6 Parental Leave — Month 5** *(per parent)* | `100%` | `₩4,000,000` | `₩700,000` | S3 (`시행령` Art. 95-3(1)) |
| **6+6 Parental Leave — Month 6** *(per parent)* | `100%` | `₩4,500,000` | `₩700,000` | S3 (`시행령` Art. 95-3(1)) |
| **Single-Parent (`한부모`) — Months 1–3** | `100%` | `₩3,000,000` | `₩700,000` | S3 (`시행령` Art. 95-3(3)) |
| **Single-Parent (`한부모`) — Months 4–6** | `100%` | `₩2,000,000` | `₩700,000` | S3 (`시행령` Art. 95-3(3)) |
| **Single-Parent (`한부모`) — Months 7–18** | `80%` | `₩1,600,000` | `₩700,000` | S3 (`시행령` Art. 95-3(3)) |
| **Post-Return Retention (`사후지급금`)** | `0%` *(25% retention abolished `2025-01-01`)* | — | — | S2 (`시행령` Art. 95), S7 |
| **Maximum Leave Duration (Standard)** | `12 months` per parent | — | — | S4 (`남녀고용평등법` Art. 19(2)) |
| **Maximum Leave Duration (Extended)** | `18 months` per parent *(both parents `>= 3m`, single parent, or severely disabled child; eff. `2025-02-23`)* | — | — | S4 (`남녀고용평등법` Art. 19(2)) |
| **Minimum Eligibility Thresholds** | `>= 180` insured unit days (`피보험 단위기간`) & `>= 30` leave days | — | — | S1 (`고용보험법` Art. 70(1)) |
| **Income Tax Treatment** | `0%` (`100%` tax-exempt `비과세`) | — | — | S5 (`소득세법` Art. 12(3)(마)) |

### 3.2 Formula, Calculation Order & Exact Integer Rounding

All arithmetic is performed in **exact `BigInt` KRW integers** (zero IEEE-754 floats).

1. **10-KRW Truncation Helper (`국고금 관리법` Art. 47(1))**:
   - `trunc10(n) = (n / 10n) * 10n` (for integer `n >= 0n`; amounts `< 10n` become `0n`).
2. **Eligibility & Duration Gate (`고용보험법` Art. 70 & `남녀고용평등법` Art. 19)**:
   - v1.0 assumes each modeled leave spell meets the statutory `>= 30` actual calendar days prerequisite (`고용보험법` Art. 70(1); note that a single February of 28/29 calendar days alone does not satisfy the 30-day statutory threshold unless extended to at least 30 calendar days).
   - **Independent Per-Parent Eligibility**:
     - Standard / Single-Parent: `eligible = (insuredUnitDays >= 180)`. If `!eligible`, statutory benefit = `₩0` across all months with explicit statutory reason.
     - `6+6 부모육아휴직제`: Both parents have independent eligibility flags (`parent1InsuredDays >= 180` and `parent2InsuredDays >= 180`), same child, and `childAgeMonths` represents the **child's age (in months) when the later-starting parent begins leave** (`<= 18 months`, ensuring both parents started within 18 months; leave continuing past 18 months remains eligible). If either parent is ineligible (`< 180` insured days), `6+6` special caps do **not** apply (`matchedMonths = 0`), the ineligible parent receives `₩0`, and the eligible parent (if any) receives Standard tiers.
   - `extensionEligible = (evaluationDate >= '2025-02-23') && ((regime === 'single_parent') || isDisabledChild || (bothParentsEach3Months))` (for `2025-01-01`–`2025-02-22`, statutory max is strictly `12 months`; `isDisabledChild` refers to a severely disabled child `중증장애아동` per statutory decree).
   - `maxAllowedMonths = extensionEligible ? 18 : 12`.
   - Reject cleanly and retract outputs if requested `leaveMonths > maxAllowedMonths`, `leaveMonths < 1`, or **`leaveMonths === maxAllowedMonths && partialDays > 0`** (cannot exceed the `12m` or `18m` statutory cap — never silently clamp).
3. **Monthly Benefit Formula for Month Index `m` (`1 <= m <= leaveMonths`)**:
   - Let `W` be the worker's monthly ordinary wage (`월 통상임금`, integer KRW `>= 0n`) as of the leave start date.
   - Helper `standardTier(m)`:
     - `m in 1..3`: `(100n, 2_500_000n)`
     - `m in 4..6`: `(100n, 2_000_000n)`
     - `m in 7..18`: `(80n, 1_600_000n)`
   - Determine `(ratePct, capKRW)` for month `m`:
     - **If `regime === 'standard'`**: `standardTier(m)`.
     - **If `regime === 'single_parent'`**:
       - `m in 1..3`: `(100n, 3_000_000n)`
       - `m in 4..6`: `(100n, 2_000_000n)`
       - `m in 7..18`: `(80n, 1_600_000n)`
     - **If `regime === 'six_plus_six'`**:
       - Cross-field validation: requires `childAgeMonths <= 18` (age at leave start) and both parents taking leave (`parent1Months >= 1` and `parent2Months >= 1`); otherwise reject cleanly and retract outputs.
       - Matched special-cap months (only if both parents are eligible): `matchedMonths = (p1Eligible && p2Eligible) ? Math.min(parent1Months, parent2Months, 6) : 0`.
       - `SIX_PLUS_SIX_CAPS = [2_500_000n, 2_500_000n, 3_000_000n, 3_500_000n, 4_000_000n, 4_500_000n]`.
       - For each eligible parent `p` independently on their own month `m`:
         - If `m <= matchedMonths`: `(100n, SIX_PLUS_SIX_CAPS[m - 1])`.
         - Else (`m > matchedMonths`): **`standardTier(m)`** — specifically **M1–3 → `100%` cap `₩2,500,000`**, **M4–6 → `100%` cap `₩2,000,000`**, **M7–18 → `80%` cap `₩1,600,000`**.
   - Compute raw monthly benefit:
     - `raw = trunc10((W * ratePct) / 100n)`
     - `monthlyBenefit(m) = min(max(raw, 700_000n), capKRW)`
   - **0% Post-Return Retention (`사후지급금 폐지`)**: `postReturnRetention(m) = 0n` (statutory entitlement; for sequential `6+6` leave, Parent 1 receives Standard monthly rates first and the `6+6` difference retroactively once Parent 2's leave is verified).
   - **Entitlement vs Payment Timing Disclosure**: All `6+6` figures represent **Statutory Entitlement**. If Parent 1 uses leave sequentially before Parent 2 starts leave, Parent 1 initially receives Standard monthly rates and receives the `6+6` difference retroactively once Parent 2's leave is verified by the Employment Center.
4. **Partial-Month Pro-Rata & Rational Monthly Average (`고용보험법 시행령` Art. 95(3) + `국고금 관리법` Art. 47(1))**:
   - Estimator convention for an optional final trailing partial month (`leaveMonths < maxAllowedMonths`, `1 <= partialDays < daysInMonth`, `daysInMonth` in `{28, 29, 30, 31}`, after at least `>= 30` days of qualifying leave):
     - Evaluated at month index `mPartial = leaveMonths + 1` using single-step `BigInt` integer arithmetic: `partialBenefit = trunc10((monthlyBenefit(mPartial) * BigInt(partialDays)) / BigInt(daysInMonth))`.
   - **Exact Rational Monthly Average**: `avgMonthlyKrw = floor((householdTotal * BigInt(daysInMonth)) / (BigInt(effectiveMonths) * BigInt(daysInMonth) + BigInt(partialDays)))` so trailing partial days never inflate the monthly average above statutory monthly caps.
5. **Totals & Household Summary**:
   - `parentTotal = sum_{m=1..leaveMonths} monthlyBenefit(m) + partialBenefit`.
   - For `six_plus_six`: `householdTotal = parent1Total + parent2Total`, with per-parent month-by-month breakdown and combined household cashflow schedule.
   - `incomeTaxWithheld = 0n` (`소득세법` Art. 12(3)(마)).

### 3.3 Eligibility, Exceptions & Exclusions

- **Qualifying Conditions**: Enrolled in Employment Insurance (`고용보험`), `>= 180` cumulative insured unit days (`피보험 단위기간`) prior to leave start, leave granted under `남녀고용평등법` Art. 19 for a child `<= age 8` or `<= 2nd grade` of elementary school (including adopted children and pregnancy-period leave), minimum `30 days` leave (`>= 7 days` for `2026-08-20` short-term leave), and application filed between 1 month after leave start and 12 months after leave end (`고용보험법` Art. 70(2)).
- **6+6 Matching Rule**: Applies whether parents take leave simultaneously or sequentially, provided both parents are independently eligible (`>= 180` insured days each) and both start leave while the same child is `<= 18 months` old (leave continuing past 18 months still qualifies once started within 18 months). When parents take different durations (e.g., 6 months vs 1 month), `6+6` special caps apply up to `min(parent1Months, parent2Months, 6)`; unmatched months revert to the exact Standard tier for that month index (M1–3 `₩2.5M`, M4–6 `₩2.0M`, M7–18 `₩1.6M`).
- **Exclusions**: Pre-2025 leave periods subject to the legacy 25% `사후지급금` rule, public officials (`공무원`) and private school teachers (`사학연금`) covered under separate statutory allowance schemes, maternity leave (`출산전후휴가급여` — 90/100/120 days under `근로기준법` Art. 74), reduced-hours childcare benefit (`육아기 근로시간 단축급여`), short-term 1–2 week leave (`단기 육아휴직`, eff. `2026-08-20`), male spouse parental leave during high-risk pregnancy (`배우자 임신 중 육아휴직`, eff. `2026-09-18`, `남녀고용평등법` Art. 19 & `시행령` Art. 95-3(2)), employment/income earned during leave (`고용보험법` Art. 70(3) & Art. 73 benefit restriction), and National Pension / Health Insurance deferral adjustments.

---

## 4. Independent Ground-Truth Spot Checks（7 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding:

1. **Case 1 (Standard 12-Month Leave — Above All Caps, 2025–2026)**: `regime = standard`, `monthlyWage = ₩3,500,000`, `leaveMonths = 12`, `insuredUnitDays = 200` → Months 1–3 = `3 × ₩2,500,000 = ₩7,500,000`; Months 4–6 = `3 × ₩2,000,000 = ₩6,000,000`; Months 7–12 = `6 × min(80% × ₩3,500,000 = ₩2,800,000, ₩1,600,000) = 6 × ₩1,600,000 = ₩9,600,000`; Total 12m Benefit = `₩7,500,000 + ₩6,000,000 + ₩9,600,000` = **`₩23,100,000`** (`₩0` post-return retention; `₩0` income tax).
2. **Case 2 (Standard 12-Month Leave — Mid-Wage Below Caps in All Tiers)**: `regime = standard`, `monthlyWage = ₩1,800,000`, `leaveMonths = 12`, `insuredUnitDays = 180` → Months 1–3 = `3 × ₩1,800,000 = ₩5,400,000` (`100% < ₩2.5M`); Months 4–6 = `3 × ₩1,800,000 = ₩5,400,000` (`100% < ₩2.0M`); Months 7–12 = `6 × (80% × ₩1,800,000 = ₩1,440,000) = ₩8,640,000`; Total 12m Benefit = `₩5,400,000 + ₩5,400,000 + ₩8,640,000` = **`₩19,440,000`**.
3. **Case 3 (6+6 부모육아휴직제 — Both Parents 6 Months, Mixed Cap & Wage-Limited Month 6)**: `regime = six_plus_six`, `childAgeMonths = 12`, `parent1Wage = ₩5,000,000` (`6m`), `parent2Wage = ₩4,200,000` (`6m`), both `>= 180` insured days → `matchedMonths = min(6, 6, 6) = 6`; Parent 1 = `₩2,500,000 + ₩2,500,000 + ₩3,000,000 + ₩3,500,000 + ₩4,000,000 + ₩4,500,000` = **`₩20,000,000`**; Parent 2 = `₩2,500,000 + ₩2,500,000 + ₩3,000,000 + ₩3,500,000 + ₩4,000,000 + ₩4,200,000` = **`₩19,700,000`**; Combined Household Total = **`₩39,700,000`**.
4. **Case 4 (6+6 Asymmetric Leave + 18-Month Extension — Parent 1 18m, Parent 2 3m)**: `regime = six_plus_six`, `childAgeMonths = 6`, `parent1Wage = ₩4,000,000` (`18m`), `parent2Wage = ₩3,500,000` (`3m`), both `>= 180` insured days → Both parents `>= 3m` unlocks `18m` max (`남녀고용평등법` Art. 19(2)(1)); `matchedMonths = min(18, 3, 6) = 3`; Parent 1 = Months 1–3 (`₩2,500,000 + ₩2,500,000 + ₩3,000,000 = ₩8,000,000`) + Months 4–6 Standard Tier 2 (`3 × ₩2,000,000 = ₩6,000,000`) + Months 7–18 Standard Tier 3 (`12 × ₩1,600,000 = ₩19,200,000`) = **`₩33,200,000`**; Parent 2 = `₩2,500,000 + ₩2,500,000 + ₩3,000,000` = **`₩8,000,000`**; Household Total = **`₩41,200,000`**.
5. **Case 5 (Single-Parent Worker 특례 — 18-Month Extended Leave)**: `regime = single_parent`, `monthlyWage = ₩3,200,000`, `leaveMonths = 18`, `insuredUnitDays = 365` → Months 1–3 = `3 × ₩3,000,000 = ₩9,000,000`; Months 4–6 = `3 × ₩2,000,000 = ₩6,000,000`; Months 7–18 = `12 × ₩1,600,000 = ₩19,200,000`; Total 18m Benefit = `₩9,000,000 + ₩6,000,000 + ₩19,200,000` = **`₩34,200,000`** (12m subtotal = `₩24,600,000`).
6. **Case 6 (Floor Protection `₩700K`, Final Partial-Month Pro-Rata `10원 미만 절사`, & Ineligibility Gate)**: (a) `regime = standard`, `monthlyWage = ₩800,000`, `leaveMonths = 12` → Months 1–6 = `6 × ₩800,000 = ₩4,800,000`, Months 7–12 (`80% × ₩800,000 = ₩640,000 < ₩700,000` → floored to `₩700,000`) = `6 × ₩700,000 = ₩4,200,000`, Total = **`₩9,000,000`**; (b) Standard `₩3,500,000` with `leaveMonths = 1` + final trailing partial month (`mPartial = 2`, `partialDays = 10`, `daysInMonth = 31`, total leave `>= 30` days): Month 1 = `₩2,500,000`, Month 2 partial (`₩2,500,000 × 10 / 31 = ₩806,451.61...` → `trunc10`) = `₩806,450`, Total = **`₩3,306,450`**; (c) `insuredUnitDays = 150 < 180` → **`₩0`** (ineligible).
7. **Case 7 (P0-01 Regression — 6+6 Asymmetric 6m vs 1m Reverts Unmatched M2–M3 to Standard Tier 1 `₩2.5M`)**: `regime = six_plus_six`, `childAgeMonths = 6`, `parent1Wage = ₩5,000,000` (`6m`), `parent2Wage = ₩5,000,000` (`1m`), both `>= 180` insured days → `matchedMonths = min(6, 1, 6) = 1`; Parent 1 = M1 (`6+6` `₩2,500,000`) + M2–M3 (unmatched, reverts to Standard Tier 1 `₩2,500,000 + ₩2,500,000 = ₩5,000,000`) + M4–M6 (unmatched, reverts to Standard Tier 2 `3 × ₩2,000,000 = ₩6,000,000`) = **`₩13,500,000`**; Parent 2 = M1 (`₩2,500,000`) = **`₩2,500,000`**; Combined Household Total = **`₩16,000,000`**.

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial R0 baseline + Codex R0 dual-audit fixes (`01a2c741-5937-7523-bd97-2a0061df6982`: P0-01 unmatched M2–M3 Standard Tier 1 reversion, P1-01 2026-09-18/2026-08-20 scope, P1-02 dual-parent eligibility, P1-03 entitlement vs retroactive timing, P1-04 30-day & partial cap, P1-05 18m scope, P2 citations/reviewDue) | `verified-enacted-in-force` | S1, S2, S3, S4, S5, S6, S7, S8, S9 | Updated `docs/LAW-SPEC.md` and marked `R0-VERIFIED`; cleared for build |

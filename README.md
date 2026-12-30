# 대한민국 육아휴직급여 계산기 · South Korea Parental Leave Benefit (`kr-parental-leave`)

100% offline, exact `BigInt` calculator for **2025–2026 South Korea Statutory Parental Leave Benefit (`육아휴직급여`)**, **6+6 Both-Parents Special (`6+6 부모육아휴직제`)**, **Single-Parent Worker Special (`한부모 근로자 특례`)**, and **18-Month Extended Leave (`육아지원 3법`, eff. `2025-02-23`)**.

## Key Statutory Coverage (`2025-01-01` – `2026-12-31`)

- **Standard (`고용보험법 시행령` Art. 95)**: Months 1–3 `100%` (cap `₩2,500,000`), Months 4–6 `100%` (cap `₩2,000,000`), Months 7–12/18 `80%` (cap `₩1,600,000`), floor `₩700,000/mo`.
- **25% Post-Return Retention (`사후지급금`) Abolished**: 100% paid during leave from `2025-01-01` (`₩0` withheld).
- **6+6 Both-Parents Special (`시행령` Art. 95-3(1))**: Child `<= 18 months`, both parents eligible (`>= 180` insured days each); matched months `1..min(m1, m2, 6)` receive `100%` up to `₩2.5M / ₩2.5M / ₩3.0M / ₩3.5M / ₩4.0M / ₩4.5M`; unmatched months revert to exact Standard tiers (M1–3 `₩2.5M`, M4–6 `₩2.0M`, M7+ `₩1.6M`).
- **Single-Parent Special (`시행령` Art. 95-3(3))**: Months 1–3 `100%` (cap `₩3,000,000`), Months 4–6 `100%` (cap `₩2,000,000`), Months 7–18 `80%` (cap `₩1,600,000`).
- **Tax-Exempt & Rounding**: 100% income-tax exempt (`소득세법` Art. 12(3)(마)); `< ₩10` truncation (`국고금 관리법` Art. 47(1)).

## License

MIT — see [LICENSE](./LICENSE).

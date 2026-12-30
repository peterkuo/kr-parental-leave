# `kr-parental-leave` Agent Notes

- **App Type**: M05 `calculator-kit v1.1.0` South Korea 2025–2026 Parental Leave Benefit Calculator (bilingual `ko-KR` primary + `en` secondary).
- **Statutory Spec**: Read `docs/LAW-SPEC.md` (`R0-VERIFIED`) before changing any calculation rule.
- **Single Source of Truth**: `tools/calculator-kit/descriptor.json` compiles to `calc-descriptor.js` and drives `calc.js` via `calc-kit.js`. Never diverge `calc.js` from `descriptor.json`.
- **Privacy**: Strict `optIn` storage (`0` `localStorage` writes before opt-in, including language switching). Clean default share URL strips both `search` and `hash`.
- **Verification**:
  - `node tools/verify.mjs`
  - `node C:\projects\webApp\webapp-kit\tools\verify-calc-app.mjs kr-parental-leave --smoke --require-law-spec`
  - `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs C:\projects\webApp\kr-parental-leave --strict`

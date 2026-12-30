'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "kr-parental-leave",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "KR",
    "jurisdiction": "KR-National",
    "taxYear": 2026,
    "effectiveFrom": "2025-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-31",
    "authority": "Ministry of Employment and Labor (고용노동부) — 고용보험법 제70조·제73조, 고용보험법 시행령 제95조·제95조의3, 남녀고용평등법 제19조·제19조의4, 소득세법 제12조, 국고금 관리법 제47조",
    "officialUrl": "https://www.law.go.kr/법령/고용보험법시행령/제95조",
    "checkedAt": "2026-12-30",
    "timeZone": "Asia/Seoul",
    "sources": [
      "법제처 국가법령정보센터 — 고용보험법 제70조·제73조 (피보험 단위기간 180일 이상, 30일 이상 육아휴직, 신청 기한 12개월).",
      "법제처 국가법령정보센터 — 고용보험법 시행령 제95조 (일반 육아휴직급여 1~3개월 100% 상한 250만·4~6개월 100% 상한 200만·7개월 이후 80% 상한 160만, 하한 70만, 25% 사후지급금 폐지, 제3항 일할계산).",
      "법제처 국가법령정보센터 — 고용보험법 시행령 제95조의3 (제1항 6+6 부모육아휴직제 월별 상한 250·250·300·350·400·450만, 제3항 한부모 특례 1~3개월 100% 상한 300만).",
      "법제처 국가법령정보센터 — 남녀고용평등법 제19조·제19조의4 (2025-02-23 육아지원 3법: 부모 모두 3개월 이상·한부모·중증장애아동 시 최대 18개월, 3회 분할), 소득세법 제12조(비과세), 국고금 관리법 제47조(10원 미만 절사)."
    ],
    "exclusions": [
      "2024년 12월 31일 이전 휴직분에 대한 구 사후지급금(25% 유보) 및 공무원·사학연금 육아휴직수당은 제외합니다.",
      "출산전후휴가급여(근로기준법 제74조 90/100/120일), 육아기 근로시간 단축급여, 단기 1~2주 육아휴직(2026-08-20 시행), 배우자 임신 중 육아휴직(2026-09-18 시행)은 v1.0 범위 밖입니다.",
      "휴직 중 취업·월 150만원 이상 소득 발생 시 감액(고용보험법 제70조·제73조) 및 사업주 자체 지원금은 제외합니다."
    ],
    "assumptions": [
      "모든 금액은 BigInt 정수(원) 연산 및 국고금 관리법 제47조 10원 미만 절사 기준을 적용하며, 고용보험법상 육아휴직급여는 소득세법 제12조에 따라 전액 비과세입니다.",
      "6+6 부모육아휴직제 산출액은 법정 수급권(Statutory Entitlement) 기준이며, 순차 사용 시 1번 부모는 일반 급여를 우선 수령하고 2번 부모 사용 확인 후 차액을 소급 지급받습니다.",
      "6+6 미매칭 구간(m > min(부모1, 부모2, 6))은 해당 월의 일반 육아휴직급여 기준(1~3개월 100% 상한 250만, 4~6개월 100% 상한 200만, 7개월 이후 80% 상한 160만)으로 정확히 복귀합니다."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "kr-parental-leave-2025-26",
      "from": "2025-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "kr2025_26"
    }
  ],
  "format": {
    "currency": "KRW",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "FLOOR"
  },
  "inputs": [
    {
      "id": "regime",
      "type": "enum",
      "options": [
        "standard",
        "six_plus_six",
        "single_parent"
      ],
      "default": "standard",
      "privacy": "public",
      "required": true
    },
    {
      "id": "parent1WageKrw",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "3500000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "parent1Months",
      "type": "integer",
      "min": "1",
      "max": "18",
      "default": "12",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "parent1InsuredDays",
      "type": "integer",
      "min": "0",
      "max": "3650",
      "default": "200",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "parent2WageKrw",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "3500000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "parent2Months",
      "type": "integer",
      "min": "0",
      "max": "18",
      "default": "6",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "parent2InsuredDays",
      "type": "integer",
      "min": "0",
      "max": "3650",
      "default": "200",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "childAgeMonths",
      "type": "integer",
      "min": "0",
      "max": "108",
      "default": "6",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "isDisabledChild",
      "type": "enum",
      "options": [
        "0",
        "1"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "bothParents3m",
      "type": "enum",
      "options": [
        "0",
        "1"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "partialDays",
      "type": "integer",
      "min": "0",
      "max": "30",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "daysInMonth",
      "type": "enum",
      "options": [
        "28",
        "29",
        "30",
        "31"
      ],
      "default": "31",
      "privacy": "public",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "standard12m",
      "kind": "official",
      "values": {
        "regime": "standard",
        "parent1WageKrw": "3500000",
        "parent1Months": "12",
        "parent1InsuredDays": "200",
        "parent2WageKrw": "3500000",
        "parent2Months": "6",
        "parent2InsuredDays": "200",
        "childAgeMonths": "6",
        "isDisabledChild": "0",
        "bothParents3m": "0",
        "partialDays": "0",
        "daysInMonth": "31"
      }
    },
    {
      "id": "sixPlusSixMax",
      "kind": "official",
      "values": {
        "regime": "six_plus_six",
        "parent1WageKrw": "5000000",
        "parent1Months": "6",
        "parent1InsuredDays": "240",
        "parent2WageKrw": "4200000",
        "parent2Months": "6",
        "parent2InsuredDays": "240",
        "childAgeMonths": "12",
        "isDisabledChild": "0",
        "bothParents3m": "1",
        "partialDays": "0",
        "daysInMonth": "31"
      }
    },
    {
      "id": "singleParent18m",
      "kind": "official",
      "values": {
        "regime": "single_parent",
        "parent1WageKrw": "3200000",
        "parent1Months": "18",
        "parent1InsuredDays": "365",
        "parent2WageKrw": "0",
        "parent2Months": "0",
        "parent2InsuredDays": "0",
        "childAgeMonths": "6",
        "isDisabledChild": "0",
        "bothParents3m": "0",
        "partialDays": "0",
        "daysInMonth": "31"
      }
    },
    {
      "id": "sixPlusSixAsymmetric",
      "kind": "official",
      "values": {
        "regime": "six_plus_six",
        "parent1WageKrw": "4000000",
        "parent1Months": "18",
        "parent1InsuredDays": "300",
        "parent2WageKrw": "3500000",
        "parent2Months": "3",
        "parent2InsuredDays": "200",
        "childAgeMonths": "6",
        "isDisabledChild": "0",
        "bothParents3m": "1",
        "partialDays": "0",
        "daysInMonth": "31"
      }
    }
  ],
  "params": {
    "kr2025_26": {
      "floorKrw": "700000",
      "stdCap1to3Krw": "2500000",
      "stdCap4to6Krw": "2000000",
      "stdCap7PlusKrw": "1600000",
      "singleCap1to3Krw": "3000000",
      "s6Cap1Krw": "2500000",
      "s6Cap2Krw": "2500000",
      "s6Cap3Krw": "3000000",
      "s6Cap4Krw": "3500000",
      "s6Cap5Krw": "4000000",
      "s6Cap6Krw": "4500000",
      "minInsuredDays": "180",
      "maxWageKrw": "50000000"
    }
  },
  "nodes": [
    {
      "id": "isSixPlusSix",
      "op": "logic.eq",
      "args": [
        "$in.regime",
        "six_plus_six"
      ]
    },
    {
      "id": "isSingleParent",
      "op": "logic.eq",
      "args": [
        "$in.regime",
        "single_parent"
      ]
    },
    {
      "id": "p1Eligible",
      "op": "logic.gte",
      "args": [
        "$in.parent1InsuredDays",
        "$p.minInsuredDays"
      ]
    },
    {
      "id": "p2EligibleRaw",
      "op": "logic.gte",
      "args": [
        "$in.parent2InsuredDays",
        "$p.minInsuredDays"
      ]
    },
    {
      "id": "p2HasLeave",
      "op": "logic.gte",
      "args": [
        "$in.parent2Months",
        "1"
      ]
    },
    {
      "id": "p2InRegime",
      "op": "logic.and",
      "args": [
        "$n.isSixPlusSix",
        "$n.p2HasLeave"
      ]
    },
    {
      "id": "p2Eligible",
      "op": "logic.and",
      "args": [
        "$n.p2InRegime",
        "$n.p2EligibleRaw"
      ]
    },
    {
      "id": "bothEligible",
      "op": "logic.and",
      "args": [
        "$n.p1Eligible",
        "$n.p2Eligible"
      ]
    },
    {
      "id": "minP1P2",
      "op": "math.min",
      "args": [
        "$in.parent1Months",
        "$in.parent2Months"
      ]
    },
    {
      "id": "matchedRaw",
      "op": "math.min",
      "args": [
        "$n.minP1P2",
        "6"
      ]
    },
    {
      "id": "matchedMonths",
      "op": "logic.if",
      "args": [
        "$n.bothEligible",
        "$n.matchedRaw",
        "0"
      ]
    },
    {
      "id": "p1WageDiv10",
      "op": "math.divRound",
      "args": [
        "$in.parent1WageKrw",
        "10"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "p1Raw100",
      "op": "math.mul",
      "args": [
        "$n.p1WageDiv10",
        "10"
      ]
    },
    {
      "id": "p1Raw80Div10",
      "op": "math.mulDivRound",
      "args": [
        "$in.parent1WageKrw",
        "8",
        "100"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "p1Raw80",
      "op": "math.mul",
      "args": [
        "$n.p1Raw80Div10",
        "10"
      ]
    },
    {
      "id": "p1Floor100",
      "op": "math.max",
      "args": [
        "$n.p1Raw100",
        "$p.floorKrw"
      ]
    },
    {
      "id": "p1Floor80",
      "op": "math.max",
      "args": [
        "$n.p1Raw80",
        "$p.floorKrw"
      ]
    },
    {
      "id": "baseCap1to3",
      "op": "logic.if",
      "args": [
        "$n.isSingleParent",
        "$p.singleCap1to3Krw",
        "$p.stdCap1to3Krw"
      ]
    },
    {
      "id": "m1Matched",
      "op": "logic.gte",
      "args": [
        "$n.matchedMonths",
        "1"
      ]
    },
    {
      "id": "m2Matched",
      "op": "logic.gte",
      "args": [
        "$n.matchedMonths",
        "2"
      ]
    },
    {
      "id": "m3Matched",
      "op": "logic.gte",
      "args": [
        "$n.matchedMonths",
        "3"
      ]
    },
    {
      "id": "m4Matched",
      "op": "logic.gte",
      "args": [
        "$n.matchedMonths",
        "4"
      ]
    },
    {
      "id": "m5Matched",
      "op": "logic.gte",
      "args": [
        "$n.matchedMonths",
        "5"
      ]
    },
    {
      "id": "m6Matched",
      "op": "logic.gte",
      "args": [
        "$n.matchedMonths",
        "6"
      ]
    },
    {
      "id": "p1Cap1",
      "op": "logic.if",
      "args": [
        "$n.m1Matched",
        "$p.s6Cap1Krw",
        "$n.baseCap1to3"
      ]
    },
    {
      "id": "p1Cap2",
      "op": "logic.if",
      "args": [
        "$n.m2Matched",
        "$p.s6Cap2Krw",
        "$n.baseCap1to3"
      ]
    },
    {
      "id": "p1Cap3",
      "op": "logic.if",
      "args": [
        "$n.m3Matched",
        "$p.s6Cap3Krw",
        "$n.baseCap1to3"
      ]
    },
    {
      "id": "p1Cap4",
      "op": "logic.if",
      "args": [
        "$n.m4Matched",
        "$p.s6Cap4Krw",
        "$p.stdCap4to6Krw"
      ]
    },
    {
      "id": "p1Cap5",
      "op": "logic.if",
      "args": [
        "$n.m5Matched",
        "$p.s6Cap5Krw",
        "$p.stdCap4to6Krw"
      ]
    },
    {
      "id": "p1Cap6",
      "op": "logic.if",
      "args": [
        "$n.m6Matched",
        "$p.s6Cap6Krw",
        "$p.stdCap4to6Krw"
      ]
    },
    {
      "id": "p1HasM1",
      "op": "logic.gte",
      "args": [
        "$in.parent1Months",
        "1"
      ]
    },
    {
      "id": "p1HasM2",
      "op": "logic.gte",
      "args": [
        "$in.parent1Months",
        "2"
      ]
    },
    {
      "id": "p1HasM3",
      "op": "logic.gte",
      "args": [
        "$in.parent1Months",
        "3"
      ]
    },
    {
      "id": "p1HasM4",
      "op": "logic.gte",
      "args": [
        "$in.parent1Months",
        "4"
      ]
    },
    {
      "id": "p1HasM5",
      "op": "logic.gte",
      "args": [
        "$in.parent1Months",
        "5"
      ]
    },
    {
      "id": "p1HasM6",
      "op": "logic.gte",
      "args": [
        "$in.parent1Months",
        "6"
      ]
    },
    {
      "id": "p1Act1",
      "op": "logic.and",
      "args": [
        "$n.p1Eligible",
        "$n.p1HasM1"
      ]
    },
    {
      "id": "p1Act2",
      "op": "logic.and",
      "args": [
        "$n.p1Eligible",
        "$n.p1HasM2"
      ]
    },
    {
      "id": "p1Act3",
      "op": "logic.and",
      "args": [
        "$n.p1Eligible",
        "$n.p1HasM3"
      ]
    },
    {
      "id": "p1Act4",
      "op": "logic.and",
      "args": [
        "$n.p1Eligible",
        "$n.p1HasM4"
      ]
    },
    {
      "id": "p1Act5",
      "op": "logic.and",
      "args": [
        "$n.p1Eligible",
        "$n.p1HasM5"
      ]
    },
    {
      "id": "p1Act6",
      "op": "logic.and",
      "args": [
        "$n.p1Eligible",
        "$n.p1HasM6"
      ]
    },
    {
      "id": "p1Pay1Raw",
      "op": "math.min",
      "args": [
        "$n.p1Floor100",
        "$n.p1Cap1"
      ]
    },
    {
      "id": "p1Pay2Raw",
      "op": "math.min",
      "args": [
        "$n.p1Floor100",
        "$n.p1Cap2"
      ]
    },
    {
      "id": "p1Pay3Raw",
      "op": "math.min",
      "args": [
        "$n.p1Floor100",
        "$n.p1Cap3"
      ]
    },
    {
      "id": "p1Pay4Raw",
      "op": "math.min",
      "args": [
        "$n.p1Floor100",
        "$n.p1Cap4"
      ]
    },
    {
      "id": "p1Pay5Raw",
      "op": "math.min",
      "args": [
        "$n.p1Floor100",
        "$n.p1Cap5"
      ]
    },
    {
      "id": "p1Pay6Raw",
      "op": "math.min",
      "args": [
        "$n.p1Floor100",
        "$n.p1Cap6"
      ]
    },
    {
      "id": "p1M1",
      "op": "logic.if",
      "args": [
        "$n.p1Act1",
        "$n.p1Pay1Raw",
        "0"
      ]
    },
    {
      "id": "p1M2",
      "op": "logic.if",
      "args": [
        "$n.p1Act2",
        "$n.p1Pay2Raw",
        "0"
      ]
    },
    {
      "id": "p1M3",
      "op": "logic.if",
      "args": [
        "$n.p1Act3",
        "$n.p1Pay3Raw",
        "0"
      ]
    },
    {
      "id": "p1M4",
      "op": "logic.if",
      "args": [
        "$n.p1Act4",
        "$n.p1Pay4Raw",
        "0"
      ]
    },
    {
      "id": "p1M5",
      "op": "logic.if",
      "args": [
        "$n.p1Act5",
        "$n.p1Pay5Raw",
        "0"
      ]
    },
    {
      "id": "p1M6",
      "op": "logic.if",
      "args": [
        "$n.p1Act6",
        "$n.p1Pay6Raw",
        "0"
      ]
    },
    {
      "id": "p1M12",
      "op": "math.add",
      "args": [
        "$n.p1M1",
        "$n.p1M2"
      ]
    },
    {
      "id": "p1Tier1TotalKrw",
      "op": "math.add",
      "args": [
        "$n.p1M12",
        "$n.p1M3"
      ]
    },
    {
      "id": "p1M45",
      "op": "math.add",
      "args": [
        "$n.p1M4",
        "$n.p1M5"
      ]
    },
    {
      "id": "p1Tier2TotalKrw",
      "op": "math.add",
      "args": [
        "$n.p1M45",
        "$n.p1M6"
      ]
    },
    {
      "id": "p1MonthsMinus6",
      "op": "math.sub",
      "args": [
        "$in.parent1Months",
        "6"
      ]
    },
    {
      "id": "p1Tier3Months",
      "op": "math.max",
      "args": [
        "0",
        "$n.p1MonthsMinus6"
      ]
    },
    {
      "id": "p1Tier3RateCapped",
      "op": "math.min",
      "args": [
        "$n.p1Floor80",
        "$p.stdCap7PlusKrw"
      ]
    },
    {
      "id": "p1Tier3RateKrw",
      "op": "logic.if",
      "args": [
        "$n.p1Eligible",
        "$n.p1Tier3RateCapped",
        "0"
      ]
    },
    {
      "id": "p1Tier3TotalKrw",
      "op": "math.mul",
      "args": [
        "$n.p1Tier3Months",
        "$n.p1Tier3RateKrw"
      ]
    },
    {
      "id": "p1PartialIn1to3",
      "op": "logic.lte",
      "args": [
        "$in.parent1Months",
        "2"
      ]
    },
    {
      "id": "p1PartialIn4to6",
      "op": "logic.lte",
      "args": [
        "$in.parent1Months",
        "5"
      ]
    },
    {
      "id": "p1PartialFull1to3",
      "op": "math.min",
      "args": [
        "$n.p1Floor100",
        "$n.baseCap1to3"
      ]
    },
    {
      "id": "p1PartialFull4to6",
      "op": "math.min",
      "args": [
        "$n.p1Floor100",
        "$p.stdCap4to6Krw"
      ]
    },
    {
      "id": "p1PartialFullStep",
      "op": "logic.if",
      "args": [
        "$n.p1PartialIn4to6",
        "$n.p1PartialFull4to6",
        "$n.p1Tier3RateCapped"
      ]
    },
    {
      "id": "p1PartialFullMonth",
      "op": "logic.if",
      "args": [
        "$n.p1PartialIn1to3",
        "$n.p1PartialFull1to3",
        "$n.p1PartialFullStep"
      ]
    },
    {
      "id": "daysInMonth10",
      "op": "math.mul",
      "args": [
        "$in.daysInMonth",
        "10"
      ]
    },
    {
      "id": "p1PartialDiv10",
      "op": "math.mulDivRound",
      "args": [
        "$n.p1PartialFullMonth",
        "$in.partialDays",
        "$n.daysInMonth10"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "p1PartialRaw",
      "op": "math.mul",
      "args": [
        "$n.p1PartialDiv10",
        "10"
      ]
    },
    {
      "id": "p1PartialBenefitKrw",
      "op": "logic.if",
      "args": [
        "$n.p1Eligible",
        "$n.p1PartialRaw",
        "0"
      ]
    },
    {
      "id": "p1Full1to6",
      "op": "math.add",
      "args": [
        "$n.p1Tier1TotalKrw",
        "$n.p1Tier2TotalKrw"
      ]
    },
    {
      "id": "p1FullTotal",
      "op": "math.add",
      "args": [
        "$n.p1Full1to6",
        "$n.p1Tier3TotalKrw"
      ]
    },
    {
      "id": "parent1TotalKrw",
      "op": "math.add",
      "args": [
        "$n.p1FullTotal",
        "$n.p1PartialBenefitKrw"
      ]
    },
    {
      "id": "p2WageDiv10",
      "op": "math.divRound",
      "args": [
        "$in.parent2WageKrw",
        "10"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "p2Raw100",
      "op": "math.mul",
      "args": [
        "$n.p2WageDiv10",
        "10"
      ]
    },
    {
      "id": "p2Raw80Div10",
      "op": "math.mulDivRound",
      "args": [
        "$in.parent2WageKrw",
        "8",
        "100"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "p2Raw80",
      "op": "math.mul",
      "args": [
        "$n.p2Raw80Div10",
        "10"
      ]
    },
    {
      "id": "p2Floor100",
      "op": "math.max",
      "args": [
        "$n.p2Raw100",
        "$p.floorKrw"
      ]
    },
    {
      "id": "p2Floor80",
      "op": "math.max",
      "args": [
        "$n.p2Raw80",
        "$p.floorKrw"
      ]
    },
    {
      "id": "p2Cap1",
      "op": "logic.if",
      "args": [
        "$n.m1Matched",
        "$p.s6Cap1Krw",
        "$p.stdCap1to3Krw"
      ]
    },
    {
      "id": "p2Cap2",
      "op": "logic.if",
      "args": [
        "$n.m2Matched",
        "$p.s6Cap2Krw",
        "$p.stdCap1to3Krw"
      ]
    },
    {
      "id": "p2Cap3",
      "op": "logic.if",
      "args": [
        "$n.m3Matched",
        "$p.s6Cap3Krw",
        "$p.stdCap1to3Krw"
      ]
    },
    {
      "id": "p2Cap4",
      "op": "logic.if",
      "args": [
        "$n.m4Matched",
        "$p.s6Cap4Krw",
        "$p.stdCap4to6Krw"
      ]
    },
    {
      "id": "p2Cap5",
      "op": "logic.if",
      "args": [
        "$n.m5Matched",
        "$p.s6Cap5Krw",
        "$p.stdCap4to6Krw"
      ]
    },
    {
      "id": "p2Cap6",
      "op": "logic.if",
      "args": [
        "$n.m6Matched",
        "$p.s6Cap6Krw",
        "$p.stdCap4to6Krw"
      ]
    },
    {
      "id": "p2HasM1",
      "op": "logic.gte",
      "args": [
        "$in.parent2Months",
        "1"
      ]
    },
    {
      "id": "p2HasM2",
      "op": "logic.gte",
      "args": [
        "$in.parent2Months",
        "2"
      ]
    },
    {
      "id": "p2HasM3",
      "op": "logic.gte",
      "args": [
        "$in.parent2Months",
        "3"
      ]
    },
    {
      "id": "p2HasM4",
      "op": "logic.gte",
      "args": [
        "$in.parent2Months",
        "4"
      ]
    },
    {
      "id": "p2HasM5",
      "op": "logic.gte",
      "args": [
        "$in.parent2Months",
        "5"
      ]
    },
    {
      "id": "p2HasM6",
      "op": "logic.gte",
      "args": [
        "$in.parent2Months",
        "6"
      ]
    },
    {
      "id": "p2Act1",
      "op": "logic.and",
      "args": [
        "$n.p2Eligible",
        "$n.p2HasM1"
      ]
    },
    {
      "id": "p2Act2",
      "op": "logic.and",
      "args": [
        "$n.p2Eligible",
        "$n.p2HasM2"
      ]
    },
    {
      "id": "p2Act3",
      "op": "logic.and",
      "args": [
        "$n.p2Eligible",
        "$n.p2HasM3"
      ]
    },
    {
      "id": "p2Act4",
      "op": "logic.and",
      "args": [
        "$n.p2Eligible",
        "$n.p2HasM4"
      ]
    },
    {
      "id": "p2Act5",
      "op": "logic.and",
      "args": [
        "$n.p2Eligible",
        "$n.p2HasM5"
      ]
    },
    {
      "id": "p2Act6",
      "op": "logic.and",
      "args": [
        "$n.p2Eligible",
        "$n.p2HasM6"
      ]
    },
    {
      "id": "p2Pay1Raw",
      "op": "math.min",
      "args": [
        "$n.p2Floor100",
        "$n.p2Cap1"
      ]
    },
    {
      "id": "p2Pay2Raw",
      "op": "math.min",
      "args": [
        "$n.p2Floor100",
        "$n.p2Cap2"
      ]
    },
    {
      "id": "p2Pay3Raw",
      "op": "math.min",
      "args": [
        "$n.p2Floor100",
        "$n.p2Cap3"
      ]
    },
    {
      "id": "p2Pay4Raw",
      "op": "math.min",
      "args": [
        "$n.p2Floor100",
        "$n.p2Cap4"
      ]
    },
    {
      "id": "p2Pay5Raw",
      "op": "math.min",
      "args": [
        "$n.p2Floor100",
        "$n.p2Cap5"
      ]
    },
    {
      "id": "p2Pay6Raw",
      "op": "math.min",
      "args": [
        "$n.p2Floor100",
        "$n.p2Cap6"
      ]
    },
    {
      "id": "p2M1",
      "op": "logic.if",
      "args": [
        "$n.p2Act1",
        "$n.p2Pay1Raw",
        "0"
      ]
    },
    {
      "id": "p2M2",
      "op": "logic.if",
      "args": [
        "$n.p2Act2",
        "$n.p2Pay2Raw",
        "0"
      ]
    },
    {
      "id": "p2M3",
      "op": "logic.if",
      "args": [
        "$n.p2Act3",
        "$n.p2Pay3Raw",
        "0"
      ]
    },
    {
      "id": "p2M4",
      "op": "logic.if",
      "args": [
        "$n.p2Act4",
        "$n.p2Pay4Raw",
        "0"
      ]
    },
    {
      "id": "p2M5",
      "op": "logic.if",
      "args": [
        "$n.p2Act5",
        "$n.p2Pay5Raw",
        "0"
      ]
    },
    {
      "id": "p2M6",
      "op": "logic.if",
      "args": [
        "$n.p2Act6",
        "$n.p2Pay6Raw",
        "0"
      ]
    },
    {
      "id": "p2M12",
      "op": "math.add",
      "args": [
        "$n.p2M1",
        "$n.p2M2"
      ]
    },
    {
      "id": "p2Tier1TotalKrw",
      "op": "math.add",
      "args": [
        "$n.p2M12",
        "$n.p2M3"
      ]
    },
    {
      "id": "p2M45",
      "op": "math.add",
      "args": [
        "$n.p2M4",
        "$n.p2M5"
      ]
    },
    {
      "id": "p2Tier2TotalKrw",
      "op": "math.add",
      "args": [
        "$n.p2M45",
        "$n.p2M6"
      ]
    },
    {
      "id": "p2MonthsMinus6",
      "op": "math.sub",
      "args": [
        "$in.parent2Months",
        "6"
      ]
    },
    {
      "id": "p2Tier3Months",
      "op": "math.max",
      "args": [
        "0",
        "$n.p2MonthsMinus6"
      ]
    },
    {
      "id": "p2Tier3RateCapped",
      "op": "math.min",
      "args": [
        "$n.p2Floor80",
        "$p.stdCap7PlusKrw"
      ]
    },
    {
      "id": "p2Tier3RateKrw",
      "op": "logic.if",
      "args": [
        "$n.p2Eligible",
        "$n.p2Tier3RateCapped",
        "0"
      ]
    },
    {
      "id": "p2Tier3TotalKrw",
      "op": "math.mul",
      "args": [
        "$n.p2Tier3Months",
        "$n.p2Tier3RateKrw"
      ]
    },
    {
      "id": "p2Full1to6",
      "op": "math.add",
      "args": [
        "$n.p2Tier1TotalKrw",
        "$n.p2Tier2TotalKrw"
      ]
    },
    {
      "id": "parent2TotalKrw",
      "op": "math.add",
      "args": [
        "$n.p2Full1to6",
        "$n.p2Tier3TotalKrw"
      ]
    },
    {
      "id": "householdTotalKrw",
      "op": "math.add",
      "args": [
        "$n.parent1TotalKrw",
        "$n.parent2TotalKrw"
      ]
    },
    {
      "id": "combinedMonthsRaw",
      "op": "math.add",
      "args": [
        "$in.parent1Months",
        "$in.parent2Months"
      ]
    },
    {
      "id": "effectiveMonths",
      "op": "logic.if",
      "args": [
        "$n.isSixPlusSix",
        "$n.combinedMonthsRaw",
        "$in.parent1Months"
      ]
    },
    {
      "id": "effectiveMonthDays",
      "op": "math.mul",
      "args": [
        "$n.effectiveMonths",
        "$in.daysInMonth"
      ]
    },
    {
      "id": "totalDayEquiv",
      "op": "math.add",
      "args": [
        "$n.effectiveMonthDays",
        "$in.partialDays"
      ]
    },
    {
      "id": "avgMonthlyKrw",
      "op": "math.mulDivRound",
      "args": [
        "$n.householdTotalKrw",
        "$in.daysInMonth",
        "$n.totalDayEquiv"
      ],
      "rounding": "FLOOR"
    }
  ],
  "outputs": [
    {
      "id": "p1Eligible",
      "ref": "$n.p1Eligible",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "p2Eligible",
      "ref": "$n.p2Eligible",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "matchedMonths",
      "ref": "$n.matchedMonths",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "p1M1",
      "ref": "$n.p1M1",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p1M2",
      "ref": "$n.p1M2",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p1M3",
      "ref": "$n.p1M3",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p1M4",
      "ref": "$n.p1M4",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p1M5",
      "ref": "$n.p1M5",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p1M6",
      "ref": "$n.p1M6",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p1Tier1TotalKrw",
      "ref": "$n.p1Tier1TotalKrw",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p1Tier2TotalKrw",
      "ref": "$n.p1Tier2TotalKrw",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p1Tier3Months",
      "ref": "$n.p1Tier3Months",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "p1Tier3RateKrw",
      "ref": "$n.p1Tier3RateKrw",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p1Tier3TotalKrw",
      "ref": "$n.p1Tier3TotalKrw",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p1PartialBenefitKrw",
      "ref": "$n.p1PartialBenefitKrw",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "parent1TotalKrw",
      "ref": "$n.parent1TotalKrw",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p2M1",
      "ref": "$n.p2M1",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p2M2",
      "ref": "$n.p2M2",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p2M3",
      "ref": "$n.p2M3",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p2M4",
      "ref": "$n.p2M4",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p2M5",
      "ref": "$n.p2M5",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p2M6",
      "ref": "$n.p2M6",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p2Tier1TotalKrw",
      "ref": "$n.p2Tier1TotalKrw",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p2Tier2TotalKrw",
      "ref": "$n.p2Tier2TotalKrw",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p2Tier3Months",
      "ref": "$n.p2Tier3Months",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "p2Tier3RateKrw",
      "ref": "$n.p2Tier3RateKrw",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p2Tier3TotalKrw",
      "ref": "$n.p2Tier3TotalKrw",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "parent2TotalKrw",
      "ref": "$n.parent2TotalKrw",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "householdTotalKrw",
      "ref": "$n.householdTotalKrw",
      "type": "money",
      "role": "primary"
    },
    {
      "id": "avgMonthlyKrw",
      "ref": "$n.avgMonthlyKrw",
      "type": "money",
      "role": "secondary"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "householdTotalKrw",
          "parent1TotalKrw",
          "parent2TotalKrw",
          "avgMonthlyKrw"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "kr-01-std-12m-capped",
      "kr-02-std-12m-mid-1800k",
      "kr-05-std-12m-floor-800k",
      "kr-07-std-18m-extended",
      "kr-11-std-ineligible-179d",
      "kr-13-66-both-6m-max",
      "kr-14-66-both-6m-mixed-wage",
      "kr-15-66-asymmetric-6m-1m-p0-regression",
      "kr-17-66-asymmetric-18m-3m",
      "kr-20-66-p2-ineligible-fallback",
      "kr-23-single-parent-18m-capped",
      "kr-26-partial-month-trunc10-m2",
      "kr-28-wage-trunc10-nonround"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));

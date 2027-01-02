'use strict';

const messages = {
  ko: {
    name: '한국어',
    auto: '자동',
    appTitle: '대한민국 육아휴직급여 계산기',
    regionBadge: 'KR · 2025–2026',
    tabResult: '계산 결과',
    tabInput: '조건 입력',
    tabDetail: '상세 내역',
    heroLabel: '총 법정 육아휴직급여 (수급권 기준 · 전액 비과세)',
    barP1Label: '본인 (부모 1)',
    barP2Label: '배우자 (부모 2)',
    barPartialLabel: '잔여 일할급여',
    barTotalLabel: '가구 합계',
    kpiTier1Label: '1~3개월 (통상임금 100%)',
    kpiTier2Label: '4~6개월 (통상임금 100%)',
    kpiTier3Label: '7개월 이후 (통상임금 80%)',
    kpiRetainLabel: '사후지급금 유보 (2025 폐지)',
    compareTitle: '법정 구간별 내역 및 제도 요건',
    traceLabel: '적용 법령',
    rowEligLabel: '고용보험 수급 자격 (180일)',
    rowMaxMonthsLabel: '법정 최대 휴직 기간',
    rowMatchLabel: '6+6 특례 매칭 개월',
    rowTaxLabel: '소득세 과세 여부',
    copySummary: '요약 복사',
    exportCsv: 'CSV 내보내기',
    printBtn: 'A4 인쇄',
    shareBtn: '공유',
    shareIncludeLabel: '시나리오 포함',
    inputsTitle: '육아휴직 유형 · 통상임금 · 기간',
    reset: '초기화',
    presetStd12: '일반 12개월',
    preset66Max: '6+6 부부 6+6',
    presetSingle18: '한부모 18개월',
    preset66Asym: '6+6 18+3개월',
    regimeLabel: '육아휴직 급여 유형',
    regimeStandard: '일반 육아휴직급여 (250·200·160만)',
    regimeSixPlusSix: '6+6 부모육아휴직제 (생후 18개월 이내 · 최대 450만)',
    regimeSingleParent: '한부모 근로자 특례 (1~3개월 최대 300만)',
    p1WageLabel: '본인 월 통상임금 (원)',
    p1MonthsLabel: '본인 휴직 기간 (1~18개월)',
    p1InsuredLabel: '본인 피보험 단위기간 (일)',
    childAgeLabel: '늦게 시작하는 부모 기준 자녀 월령 (개월)',
    extSectionTitle: '18개월 연장 요건 (2025-02-23 육아지원 3법)',
    both3mLabel: '같은 자녀 부모 모두 각각 3개월 이상 사용',
    disabledLabel: '고용노동부령 중증장애아동 해당 여부',
    optNo: '아니오',
    optYes: '예 (최대 18개월 가능)',
    p2SectionTitle: '배우자 정보 (6+6 부모육아휴직제)',
    p2WageLabel: '배우자 월 통상임금 (원)',
    p2MonthsLabel: '배우자 휴직 기간 (0~18개월)',
    p2InsuredLabel: '배우자 피보험 단위기간 (일)',
    partialSectionTitle: '마지막 달 잔여 일할계산 (선택 · 10원 미만 절사)',
    partialDaysLabel: '마지막 달 잔여 휴직 일수 (0~30일)',
    daysInMonthLabel: '해당 월의 총 일수',
    legalNote: '2025년 1월 1일부터 사후지급금(25% 유보)이 전면 폐지되어 유보금은 0%이며, 고용보험법상 육아휴직급여는 소득세법 제12조에 따라 전액 비과세입니다. 6+6 순차 사용 시 1번 부모는 우선 일반 급여를 받고 2번 부모 사용 확인 후 차액을 소급 지급받습니다.',
    lawReviewText: '2025–2026 고용보험법 시행령 제95조·제95조의3 및 남녀고용평등법 제19조(2025-02-23 시행) 기준입니다. 2027년 개정 여부를 고용노동부(moel.go.kr)에서 확인하세요.',
    storageRecoveryMsg: '저장된 설정이 손상되었거나 호환되지 않습니다. 안전 기본값으로 복구할 수 있습니다.',
    storageRecoverBtn: '저장 데이터 초기화',
    storageConflictMsg: '다른 탭에서 기기 저장 설정이 갱신되어 이 탭의 자동 저장이 중지되었습니다. 최신 탭의 데이터는 유지됩니다.',
    storageConflictDismiss: '확인',
    errorRecovery: '예상치 못한 오류가 발생했습니다. 입력을 초기화하거나 새로고침하세요.',
    helpTitle: '도움말 · 법령 근거 · 개인정보 설정',
    languageLabel: '언어 / Language',
    sourcesHeading: '공식 법령 근거 (대한민국)',
    sourcesBody: '고용보험법 제70조·제73조(피보험 단위기간 180일, 30일 이상 휴직), 고용보험법 시행령 제95조(일반 1~3개월 100% 상한 250만·4~6개월 100% 상한 200만·7개월 이후 80% 상한 160만, 하한 70만, 25% 사후지급금 폐지, 일할계산), 시행령 제95조의3(6+6 부모육아휴직제 250·250·300·350·400·450만 및 한부모 특례 1~3개월 300만), 남녀고용평등법 제19조·제19조의4(18개월 연장·3회 분할), 소득세법 제12조(비과세), 국고금 관리법 제47조(10원 미만 절사).',
    assumptionsHeading: '적용 범위 및 제외 항목',
    assumptionsBody: '모든 계산은 BigInt 정수(원) 연산 및 10원 미만 절사를 적용합니다. 2024-12-31 이전 구 사후지급금, 공무원·사학연금 육아휴직수당, 출산전후휴가급여(근로기준법 제74조), 육아기 근로시간 단축급여, 단기 1~2주 육아휴직(2026-08-20 시행), 배우자 임신 중 육아휴직(2026-09-18 시행), 휴직 중 취업·소득 감액은 범위에서 제외됩니다.',
    saveLocalLabel: '이 기기에 입력값 저장 (기본 꺼짐)',
    saveLocalBtn: '기기에 저장',
    clearSavedBtn: '저장 데이터 삭제',
    updates: '업데이트 및 오프라인',
    updateBtn: '앱 업데이트',
    browserUpdates: '온라인 상태에서 자동으로 업데이트를 확인합니다.',
    downloadOffline: '오프라인 단일 HTML 다운로드',
    downloadHelp: '인터넷 없이 동작하는 단일 HTML 파일로 저장합니다.',
    copied: '요약이 복사되었습니다',
    csvDownloaded: 'CSV 파일이 다운로드되었습니다',
    shareCopied: '링크가 복사되었습니다',
    shareFailed: '복사에 실패했습니다',
    toastReset: '기본 시나리오로 초기화되었습니다',
    toastSavedClear: '저장된 데이터가 삭제되었습니다',
    undoBtn: '실행 취소',
    statusStd: '일반 육아휴직급여 적용',
    status66: '6+6 부모육아휴직제 적용',
    statusSingle: '한부모 특례 적용',
    statusIneligible: '수급 자격 미달 (<180일)',
    statusPartial66: '6+6 일부 미충족 (일반 전환)',
    statusInvalid: '입력값 확인 필요',
    errInvalidInput: '강조 표시된 숫자 입력을 확인하세요 — 산출 결과가 일시 보류되었습니다.',
    errInvalidHash: '유효하지 않은 URL 시나리오입니다. 입력을 수정하거나 초기화를 누르세요.',
    errCorruptStorage: '기기에 저장된 데이터가 손상되었습니다. "저장 데이터 초기화"를 눌러 복구하세요.',
    err66ChildAge: '6+6 부모육아휴직제는 휴직 시작 시 자녀 월령이 생후 18개월 이하인 경우에만 적용됩니다.',
    err66NeedBoth: '6+6 부모육아휴직제는 배우자도 최소 1개월 이상 육아휴직을 사용해야 합니다.',
    errP1MaxMonths: '본인 휴직 기간이 법정 상한(일반 12개월 · 연장 요건 충족 시 18개월)을 초과했습니다.',
    errP2MaxMonths: '배우자 휴직 기간이 법정 상한(일반 12개월 · 연장 요건 충족 시 18개월)을 초과했습니다.',
    errPartialExceedsMonth: '잔여 휴직 일수는 해당 월의 총 일수보다 작아야 합니다.',
    errPartialExceedsCap: '법정 최대 개월(12개월 또는 18개월)에 도달한 경우 잔여 일할 일수를 추가로 입력할 수 없습니다.',
    moreAppsAria: 'TaiOne 웹앱 전체 보기',
    author: "TaiOne은 대만의 영어 이름인 Taiwan과 발음이 비슷해요. 이 작은 도구들이 마음에 드셨다면 대만도 조금 더 좋아해 주시면 좋겠어요.",
    shareApp: "이 앱 공유하기"
  },
  en: {
    name: 'English',
    auto: 'Auto',
    appTitle: 'South Korea Parental Leave Benefit',
    regionBadge: 'KR · 2025–2026',
    tabResult: 'Result',
    tabInput: 'Inputs',
    tabDetail: 'Details',
    heroLabel: 'Total Statutory Parental Leave Benefit (Entitlement · Tax-Exempt)',
    barP1Label: 'Parent 1 (Self)',
    barP2Label: 'Parent 2 (Spouse)',
    barPartialLabel: 'Final Partial Mo.',
    barTotalLabel: 'Household Total',
    kpiTier1Label: 'Months 1–3 (100% Wage)',
    kpiTier2Label: 'Months 4–6 (100% Wage)',
    kpiTier3Label: 'Months 7+ (80% Wage)',
    kpiRetainLabel: 'Post-Return Holdback',
    compareTitle: 'Statutory Schedule & Eligibility Summary',
    traceLabel: 'Active Rule',
    rowEligLabel: 'Employment Insurance (≥180d)',
    rowMaxMonthsLabel: 'Statutory Max Duration',
    rowMatchLabel: '6+6 Matched Months',
    rowTaxLabel: 'Income Tax Treatment',
    copySummary: 'Copy Summary',
    exportCsv: 'Export CSV',
    printBtn: 'Print A4',
    shareBtn: 'Share',
    shareIncludeLabel: 'Include scenario',
    inputsTitle: 'Regime, Ordinary Wage & Duration',
    reset: 'Reset',
    presetStd12: 'Standard 12m',
    preset66Max: '6+6 Both 6m',
    presetSingle18: 'Single-Parent 18m',
    preset66Asym: '6+6 18m + 3m',
    regimeLabel: 'Benefit Regime',
    regimeStandard: 'Standard Parental Leave (₩2.5M / ₩2.0M / ₩1.6M)',
    regimeSixPlusSix: '6+6 Both-Parents Special (Child ≤18m · up to ₩4.5M)',
    regimeSingleParent: 'Single-Parent Worker Special (M1–3 up to ₩3.0M)',
    p1WageLabel: 'Parent 1 Monthly Ordinary Wage (KRW)',
    p1MonthsLabel: 'Parent 1 Leave Months (1–18)',
    p1InsuredLabel: 'Parent 1 Insured Unit Days',
    childAgeLabel: 'Child Age When Later Parent Starts (months)',
    extSectionTitle: '18-Month Extension Criteria (Eff. 2025-02-23)',
    both3mLabel: 'Both parents each take ≥ 3 months (same child)',
    disabledLabel: 'Severely disabled child (per MOEL decree)',
    optNo: 'No',
    optYes: 'Yes (unlocks up to 18 months)',
    p2SectionTitle: 'Spouse / Parent 2 Details (6+6 Regime)',
    p2WageLabel: 'Parent 2 Monthly Ordinary Wage (KRW)',
    p2MonthsLabel: 'Parent 2 Leave Months (0–18)',
    p2InsuredLabel: 'Parent 2 Insured Unit Days',
    partialSectionTitle: 'Final Trailing Partial Month (Optional · <₩10 Truncated)',
    partialDaysLabel: 'Trailing Partial Leave Days (0–30)',
    daysInMonthLabel: 'Calendar Days in That Month',
    legalNote: 'Effective 2025-01-01, the 25% post-return retention (사후지급금) is abolished (0% holdback) and benefits are 100% income-tax exempt (Income Tax Act Art. 12). Figures reflect statutory entitlement; in sequential 6+6 leave, Parent 1 receives standard rates first and the 6+6 difference retroactively once Parent 2 is verified.',
    lawReviewText: 'Based on 2025–2026 Employment Insurance Act Enforcement Decree Arts. 95 & 95-3 and Equal Employment Act Art. 19 (eff. 2025-02-23). Verify 2027 updates on moel.go.kr.',
    storageRecoveryMsg: 'Saved settings used a newer or unreadable format. Running on safe defaults.',
    storageRecoverBtn: 'Reset saved data',
    storageConflictMsg: 'Device storage was updated in another tab. Local saving in this tab was turned off without deleting the newer tab’s data.',
    storageConflictDismiss: 'Dismiss',
    errorRecovery: 'Unexpected error. Reset inputs or reload the page.',
    helpTitle: 'Help, Sources & Privacy Settings',
    languageLabel: 'Language / 언어',
    sourcesHeading: 'Official South Korea Primary Sources',
    sourcesBody: 'Employment Insurance Act Arts. 70 & 73 (≥180 insured days, ≥30 leave days); Enforcement Decree Art. 95 (M1–3 100% cap ₩2.5M, M4–6 100% cap ₩2.0M, M7+ 80% cap ₩1.6M, floor ₩700K, 25% holdback abolished, Art. 95(3) daily pro-rata); Enforcement Decree Art. 95-3 (6+6 caps ₩2.5M–₩4.5M & Single-Parent M1–3 cap ₩3.0M); Equal Employment Act Arts. 19 & 19-4 (18m extension, 3 splits); Income Tax Act Art. 12 (tax-exempt); National Funds Act Art. 47 (<₩10 truncation).',
    assumptionsHeading: 'Scope & Exclusions',
    assumptionsBody: 'Exact BigInt KRW integer arithmetic with <₩10 treasury truncation. Excludes pre-2025 25% holdback periods, public official / private school teacher allowances, maternity leave pay (Labor Standards Act Art. 74), reduced-hours childcare benefit, 2026-08-20 short-term 1–2w leave, 2026-09-18 pregnant-spouse leave, and during-leave side-income reductions.',
    saveLocalLabel: 'Save inputs on this device (off by default)',
    saveLocalBtn: 'Save on this device',
    clearSavedBtn: 'Clear saved data',
    updates: 'Updates & Offline',
    updateBtn: 'Update app',
    browserUpdates: 'The app checks for updates when online.',
    downloadOffline: 'Download offline HTML',
    downloadHelp: 'Save a single self-contained HTML file that works offline.',
    copied: 'Summary copied',
    csvDownloaded: 'CSV exported',
    shareCopied: 'Link copied',
    shareFailed: 'Copy failed',
    toastReset: 'Reset to default scenario',
    toastSavedClear: 'Saved data cleared',
    undoBtn: 'Undo',
    statusStd: 'Standard Regime Active',
    status66: '6+6 Both-Parents Active',
    statusSingle: 'Single-Parent Special Active',
    statusIneligible: 'Ineligible (<180 Insured Days)',
    statusPartial66: '6+6 Fallback (1 Parent Ineligible)',
    statusInvalid: 'Check inputs',
    errInvalidInput: 'Check highlighted numeric inputs — derived totals retracted.',
    errInvalidHash: 'Invalid URL scenario parameters. Edit any input or click Reset.',
    errCorruptStorage: 'Saved device data is unreadable. Click "Reset saved data" to continue.',
    err66ChildAge: '6+6 Parental Leave requires the child to be aged 18 months or younger when leave starts.',
    err66NeedBoth: '6+6 Parental Leave requires Parent 2 to take at least 1 month of leave.',
    errP1MaxMonths: 'Parent 1 leave months exceed the statutory cap (12m standard; 18m when extension-eligible).',
    errP2MaxMonths: 'Parent 2 leave months exceed the statutory cap (12m standard; 18m when extension-eligible).',
    errPartialExceedsMonth: 'Trailing partial leave days must be less than the total calendar days in that month.',
    errPartialExceedsCap: 'Trailing partial days cannot be added when already at the 12-month or 18-month statutory maximum.',
    moreAppsAria: 'All TaiOne WebApps',
    author: "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    shareApp: "Share this app"
  }
};

function matchLanguage(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const norm = raw.trim().toLowerCase();
  if (norm === 'ko' || norm.startsWith('ko-')) return 'ko';
  if (norm === 'en' || norm.startsWith('en-')) return 'en';
  return null;
}

function detectLanguage(list) {
  if (Array.isArray(list)) {
    for (const item of list) {
      const m = matchLanguage(item);
      if (m) return m;
    }
  }
  return 'ko';
}


/* taione-brand-footer */
;(function(){
  var _b = {"en":{"author":"TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.","moreApps":"More apps by TaiOne ↗","feedback":"Report issue / suggestion / wish"},"zh-TW":{"author":"TaiOne，諧音「臺灣」。希望你喜歡這些小工具，也因此多喜歡臺灣一點。","moreApps":"查看 TaiOne 的其他應用程式 ↗","feedback":"回報問題／建議／敲碗"},"zh-CN":{"author":"TaiOne，谐音“台湾”。希望你喜欢这些小工具，也因此多喜欢台湾一点。","moreApps":"查看 TaiOne 的其他应用 ↗","feedback":"反馈问题／建议／许愿"},"ja":{"author":"TaiOne は「台湾」と響きが似ています。この小さなツールを気に入って、台湾のことも少し好きになってくれたらうれしいです。","moreApps":"TaiOne の他のアプリを見る ↗","feedback":"不具合報告・ご提案・リクエスト"},"ko":{"author":"TaiOne은 대만의 영어 이름인 Taiwan과 발음이 비슷해요. 이 작은 도구들이 마음에 드셨다면 대만도 조금 더 좋아해 주시면 좋겠어요.","moreApps":"TaiOne의 다른 앱 보기 ↗","feedback":"문제 신고 / 제안 / 새 앱 요청"},"es":{"author":"TaiOne suena a Taiwán. Si te gustan estas pequeñas herramientas, espero que también le tomes un poco más de cariño a Taiwán.","moreApps":"Más apps de TaiOne ↗","feedback":"Reportar problema / sugerencia / idea"},"pt":{"author":"TaiOne soa como Taiwan. Se você gostar destas pequenas ferramentas, espero que goste um pouquinho mais de Taiwan também.","moreApps":"Mais apps de TaiOne ↗","feedback":"Relatar problema / sugestão / ideia"},"fr":{"author":"TaiOne se prononce presque comme Taïwan. Si ces petits outils vous plaisent, j’espère qu’ils vous feront aimer Taïwan un peu plus.","moreApps":"Plus d’apps de TaiOne ↗","feedback":"Signaler un bug / suggestion / idée"},"de":{"author":"TaiOne klingt wie Taiwan. Wenn dir diese kleinen Helfer gefallen, hoffe ich, dass dir auch Taiwan ein wenig mehr ans Herz wächst.","moreApps":"Weitere Apps von TaiOne ↗","feedback":"Problem melden / Vorschlag / Wunsch"},"it":{"author":"TaiOne suona come Taiwan. Se questi piccoli strumenti ti piacciono, spero che ti facciano amare un po’ di più anche Taiwan.","moreApps":"Altre app di TaiOne ↗","feedback":"Segnala problema / suggerimento / idea"},"ru":{"author":"TaiOne созвучно слову «Тайвань». Надеюсь, если вам понравятся эти маленькие инструменты, Тайвань тоже станет вам чуточку ближе.","moreApps":"Другие приложения TaiOne ↗","feedback":"Сообщить о проблеме / идея / пожелание"},"tr":{"author":"TaiOne, Tayvan gibi okunuyor. Umarım bu küçük araçları beğenir ve Tayvan’ı da biraz daha seversiniz.","moreApps":"TaiOne’un diğer uygulamaları ↗","feedback":"Sorun bildir / öneri / yeni uygulama isteği"},"ar":{"author":"يُشبه نطق TaiOne اسم تايوان. إذا أعجبتك هذه الأدوات الصغيرة، فأتمنى أن تحبّ تايوان أكثر قليلًا أيضًا.","moreApps":"المزيد من تطبيقات TaiOne ↗","feedback":"الإبلاغ عن مشكلة / اقتراح / أمنية"},"hi":{"author":"TaiOne सुनने में ताइवान जैसा लगता है। उम्मीद है कि अगर आपको ये छोटे-छोटे टूल पसंद आएँ, तो ताइवान भी थोड़ा और प्यारा लगेगा।","moreApps":"TaiOne के अन्य ऐप ↗","feedback":"समस्या रिपोर्ट / सुझाव / नए ऐप का अनुरोध"},"bn":{"author":"TaiOne নামটি শুনতে তাইওয়ানের মতো। আশা করি এই ছোট ছোট টুলগুলো আপনার ভালো লাগলে তাইওয়ানকেও আরেকটু বেশি ভালো লাগবে।","moreApps":"TaiOne-এর অন্যান্য অ্যাপ ↗","feedback":"সমস্যা জানান / পরামর্শ / নতুন অ্যাপের অনুরোধ"},"id":{"author":"TaiOne terdengar seperti Taiwan. Jika Anda menyukai alat-alat kecil ini, semoga Anda juga makin menyukai Taiwan.","moreApps":"Aplikasi TaiOne lainnya ↗","feedback":"Laporkan masalah / saran / ide aplikasi"},"vi":{"author":"TaiOne nghe gần giống Taiwan, tên tiếng Anh của Đài Loan. Nếu bạn thích những công cụ nhỏ này, hy vọng bạn cũng sẽ yêu Đài Loan thêm một chút.","moreApps":"Ứng dụng khác của TaiOne ↗","feedback":"Báo lỗi / góp ý / đề xuất ứng dụng"},"th":{"author":"TaiOne ออกเสียงคล้ายกับคำว่าไต้หวัน ถ้าคุณชอบเครื่องมือเล็ก ๆ เหล่านี้ ก็หวังว่าคุณจะชอบไต้หวันมากขึ้นอีกนิดด้วย","moreApps":"แอปอื่น ๆ ของ TaiOne ↗","feedback":"แจ้งปัญหา / ข้อเสนอแนะ / ขอแอปใหม่"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _b[_k] || _b[_k.split('-')[0]] || _b.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.author) _add.author = _src.author;
      if (!_o.moreApps) _add.moreApps = _src.moreApps;
      if (!_o.feedback) _add.feedback = _src.feedback;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _src.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _src.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { messages, matchLanguage, detectLanguage };
}

import type { LanguageCode } from "@/types/nirvighna";

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "hi", label: "Hindi", nativeLabel: "हिन्दी" },
  { code: "kn", label: "Kannada", nativeLabel: "ಕನ್ನಡ" },
];

export const DEFAULT_LANGUAGE: LanguageCode = "en";

export interface TranslationSchema {
  common: {
    brandTagline: string;
    copy: string;
    copied: string;
    clear: string;
    delete: string;
    open: string;
    openModule: string;
    backToDashboard: string;
    apiLabel: string;
    apiOnline: string;
    apiOffline: string;
    apiChecking: string;
    workspaceHeader: string;
    notifications: string;
    noNotifications: string;
    account: string;
    publicHome: string;
    evidenceIntegrityTitle: string;
    evidenceIntegrityBody: string;
    howToUse: string;
    analysisAndFindings: string;
    riskLabel: string;
    originalEvidencePreserved: string;
    geminiUnavailableNote: string;
    backendErrorPrefix: string;
    selectCaseOptional: string;
    noCaseLinked: string;
    selectLanguageLabel: string;
  };
  risk: {
    low: string;
    suspicious: string;
    high: string;
    unverified: string;
  };
  moduleStatus: {
    ready: string;
    backendPending: string;
    modelPending: string;
  };
  nav: {
    home: string;
    about: string;
    howItWorks: string;
    safety: string;
    privacy: string;
    terms: string;
    login: string;
    getStarted: string;
    dashboard: string;
    sections: {
      overview: string;
      analyse: string;
      investigate: string;
      takeAction: string;
      account: string;
    };
    items: {
      dashboard: string;
      urlScanner: string;
      messageAnalyzer: string;
      paymentAnalyzer: string;
      audioAnalysis: string;
      identityVerification: string;
      investigations: string;
      evidence: string;
      reports: string;
      cases: string;
      complaints: string;
      safety: string;
      profile: string;
      settings: string;
    };
  };
  footer: {
    description: string;
    helpline: string;
    platformHeading: string;
    channelsHeading: string;
    cyberPortal: string;
    helpline1930: string;
    consumerPortal: string;
    rbiPortal: string;
    bottomLeft: string;
    bottomRight: string;
  };
  landing: {
    heroEyebrow: string;
    heroHeadline: string;
    heroSubtext: string;
    primaryCta: string;
    secondaryCta: string;
    demoEyebrow: string;
    demoTitle: string;
    demoBadge: string;
    demoStep1Title: string;
    demoStep1Body: string;
    demoStep2Title: string;
    demoStep2Body: string;
    demoStep3Title: string;
    demoStep3Body: string;
    demoConclusionTitle: string;
    demoConclusionBody: string;
    workflowEyebrow: string;
    workflowHeading: string;
    workflowSubheading: string;
    workflowStages: { step: string; title: string; description: string }[];
    modulesEyebrow: string;
    modulesHeading: string;
    modulesSubheading: string;
    safetyEyebrow: string;
    safetyHeading: string;
    safetySubheading: string;
    safetyCta: string;
    safetyCards: { title: string; body: string }[];
  };
  about: {
    eyebrow: string;
    title: string;
    description: string;
    card1Title: string;
    card1Body: string;
    card2Title: string;
    card2Body: string;
    ctaTitle: string;
    ctaBody: string;
    ctaButton: string;
  };
  howItWorks: {
    eyebrow: string;
    title: string;
    description: string;
    steps: { number: string; title: string; detail: string }[];
    ctaPrimary: string;
    ctaSecondary: string;
  };
  safetyPage: {
    eyebrow: string;
    title: string;
    description: string;
    urgentTitle: string;
    urgentBody: string;
    neverShareTitle: string;
    neverShareItems: string[];
    tacticsTitle: string;
    tacticsItems: string[];
    channelsTitle: string;
    visitPortal: string;
    channels: { name: string; note: string; url: string | null }[];
  };
  legal: {
    privacyEyebrow: string;
    privacyTitle: string;
    privacyDesc: string;
    privacyP1: string;
    privacyP2: string;
    privacyNote: string;
    termsEyebrow: string;
    termsTitle: string;
    termsDesc: string;
    termsP1: string;
    termsP2: string;
  };
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    signupTitle: string;
    signupSubtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    passwordSignupPlaceholder: string;
    signInBtn: string;
    createAccountBtn: string;
    loginError: string;
    signupError: string;
    authPendingTitle: string;
    authPendingBody: string;
    newPrompt: string;
    createLink: string;
    existingPrompt: string;
    signInLink: string;
    openWorkspace: string;
  };
  dashboard: {
    eyebrow: string;
    welcomeTitle: string;
    welcomeBody: string;
    quickActions: {
      scanUrl: string;
      analyseMessage: string;
      checkPayment: string;
      startInvestigation: string;
    };
    safetyLabel: string;
    safetyTitle: string;
    safetyBody: string;
    safetyButton: string;
    modulesTitle: string;
    modulesSubtitle: string;
    recentTitle: string;
    recentSubtitle: string;
    viewCases: string;
    emptyTitle: string;
    emptyBody: string;
    emptyCta: string;
    caseEvidenceCount: string;
  };
  modules: {
    urlScanner: {
      title: string;
      eyebrow: string;
      description: string;
      inputLabel: string;
      placeholder: string;
      helper: string;
      submitBtn: string;
      loadingTitle: string;
      loadingDesc: string;
      emptyTitle: string;
      emptyDesc: string;
      errorEmpty: string;
      errorProtocol: string;
      errorInvalid: string;
      instructions: string[];
      hostLabel: string;
      httpsLabel: string;
      tlsLabel: string;
      threatIntelTitle: string;
      indicatorsTitle: string;
      noIndicators: string;
    };
    messageAnalyzer: {
      title: string;
      eyebrow: string;
      description: string;
      channelLabel: string;
      channels: { whatsapp: string; sms: string; email: string; other: string };
      inputLabel: string;
      placeholder: string;
      submitBtn: string;
      loadingTitle: string;
      loadingDesc: string;
      emptyTitle: string;
      emptyDesc: string;
      errorEmpty: string;
      instructions: string[];
      entitiesTitle: string;
      indicatorsTitle: string;
      aiTitle: string;
      claimedIdentity: string;
      requestedAction: string;
      scamCategory: string;
      recommendations: string;
    };
    paymentAnalyzer: {
      title: string;
      eyebrow: string;
      description: string;
      upiLabel: string;
      upiPlaceholder: string;
      upiHelper: string;
      instrLabel: string;
      instrPlaceholder: string;
      uploadLabel: string;
      uploadDesc: string;
      submitBtn: string;
      loadingTitle: string;
      loadingDesc: string;
      emptyTitle: string;
      emptyDesc: string;
      errorEmpty: string;
      instructions: string[];
      extractedUpis: string;
      qrPayload: string;
      aiExplanation: string;
    };
    audioAnalysis: {
      title: string;
      eyebrow: string;
      description: string;
      uploadLabel: string;
      uploadDesc: string;
      submitBtn: string;
      emptyTitle: string;
      emptyDesc: string;
      errorEmpty: string;
      instructions: string[];
      modelNoticeTitle: string;
      modelNoticeBody: string;
      limitationsLabel: string;
    };
    identityVerification: {
      title: string;
      eyebrow: string;
      description: string;
      orgLabel: string;
      orgPlaceholder: string;
      repLabel: string;
      repPlaceholder: string;
      webLabel: string;
      emailLabel: string;
      phoneLabel: string;
      submitBtn: string;
      emptyTitle: string;
      emptyDesc: string;
      errorEmpty: string;
      instructions: string[];
      classificationLabel: string;
      sourceLabel: string;
      verifiedAtLabel: string;
      classifications: {
        verified: string;
        inconsistent: string;
        suspicious: string;
        unable_to_verify: string;
      };
    };
    investigations: {
      title: string;
      eyebrow: string;
      description: string;
      createCaseTitle: string;
      caseTitleLabel: string;
      caseTitlePlaceholder: string;
      caseDescLabel: string;
      caseDescPlaceholder: string;
      createCaseBtn: string;
      selectCaseLabel: string;
      correlateBtn: string;
      emptyTitle: string;
      emptyDesc: string;
      findingsTitle: string;
      relationshipsTitle: string;
      entitiesTitle: string;
      recommendationsTitle: string;
      summaryTitle: string;
      noFindings: string;
      noRelationships: string;
    };
    evidenceVault: {
      title: string;
      eyebrow: string;
      description: string;
      emptyTitle: string;
      emptyDesc: string;
      typeLabel: string;
      createdLabel: string;
    };
    reports: {
      title: string;
      eyebrow: string;
      description: string;
      selectCaseLabel: string;
      generateBtn: string;
      downloadMdBtn: string;
      printPdfBtn: string;
      emptyTitle: string;
      emptyDesc: string;
      structureTitle: string;
      structureItems: string[];
    };
    complaints: {
      title: string;
      eyebrow: string;
      description: string;
      urgentBanner: string;
      categoryLabel: string;
      categories: {
        upi_financial: string;
        phishing: string;
        job_scam: string;
        investment: string;
        other: string;
      };
      dateLabel: string;
      summaryLabel: string;
      summaryPlaceholder: string;
      submitBtn: string;
      errorEmpty: string;
      draftTitle: string;
      channelsTitle: string;
      channelsNote: string;
    };
    cases: {
      title: string;
      eyebrow: string;
      description: string;
      emptyTitle: string;
      emptyDesc: string;
      createCta: string;
      deleteConfirm: string;
    };
    profile: {
      title: string;
      subtitle: string;
      sessionTitle: string;
      sessionLocal: string;
    };
    settings: {
      title: string;
      subtitle: string;
      langTitle: string;
      langSubtitle: string;
      motionTitle: string;
      motionBody: string;
    };
  };
  notFound: {
    eyebrow: string;
    title: string;
    body: string;
    homeBtn: string;
    dashBtn: string;
  };
}

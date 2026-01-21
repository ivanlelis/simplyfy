export type Severity = 1 | 2 | 3 | 4 | 5;

export type RiskGroup =
    | "lifecycle"
    | "financial"
    | "legal"
    | "ip"
    | "other";

export type RiskCategory =
    // existing...
    | "termination"
    | "terminationImbalance"
    | "serviceChange"
    | "autoRenewal"
    | "penalty"
    | "payment"
    | "nonRefundable"
    | "liability"
    | "indemnity"
    | "confidentiality"
    | "governingLaw"
    | "ip"
    | "nonCompete"
    | "dispute"

    // ✅ NEW — Unilateral control beyond termination
    | "unilateralPricing"
    | "unilateralScopeReduction"
    | "policyEnforcementDiscretion"

    // ✅ NEW — Remedy imbalance
    | "soleRemedy"
    | "noServiceCredits"
    | "noCureObligation"

    // ✅ NEW — Data & content risk
    | "dataLossDisclaimer"
    | "dataDeletion"
    | "dataPortabilityLimits"
    | "userBackupResponsibility"

    // ✅ NEW — Asymmetric obligations
    | "asymmetricObligations"
    | "reasonableEffortsOnly"
    | "bestEffortsDisclaimed"

    // ✅ NEW — Enforcement & dispute friction
    | "arbitrationMandatory"
    | "classActionWaiver"
    | "venueSelection"
    | "feeShifting"

    // ✅ NEW — Survival & post-termination effects
    | "survivalClauses"
    | "postTerminationObligations";



export const CATEGORY_TO_GROUP: Record<RiskCategory, RiskGroup> = {
    // lifecycle
    termination: "lifecycle",
    terminationImbalance: "lifecycle",
    autoRenewal: "lifecycle",
    serviceChange: "lifecycle",
    survivalClauses: "lifecycle",
    postTerminationObligations: "lifecycle",

    // financial
    penalty: "financial",
    payment: "financial",
    nonRefundable: "financial",
    unilateralPricing: "financial",
    unilateralScopeReduction: "financial",
    soleRemedy: "financial",
    noServiceCredits: "financial",
    feeShifting: "financial",

    // legal
    liability: "legal",
    indemnity: "legal",
    confidentiality: "legal",
    governingLaw: "legal",
    dispute: "legal",
    nonCompete: "legal",
    policyEnforcementDiscretion: "legal",
    noCureObligation: "legal",
    arbitrationMandatory: "legal",
    classActionWaiver: "legal",
    venueSelection: "legal",
    asymmetricObligations: "legal",
    reasonableEffortsOnly: "legal",
    bestEffortsDisclaimed: "legal",

    // ip
    ip: "ip",

    // data/content (pick legal or other; legal is fine for now)
    dataLossDisclaimer: "legal",
    dataDeletion: "legal",
    dataPortabilityLimits: "legal",
    userBackupResponsibility: "legal",
};

export type Rule = {
    id: string;
    category: RiskCategory;
    severity: Severity;
    title: string;
    description: string;
    // any of these can trigger
    regex?: RegExp[];
    keywords?: string[];
};

export type RuleMatch = {
    ruleId: string;
    category: RiskCategory;
    severity: Severity;

    title: string;
    description: string;

    // where it happened
    lineIndex: number;
    lineText: string;

    // evidence
    matchText: string; // regex match or keyword
    start: number; // char index within lineText
    end: number;
};

export type RiskSummary = {
    totalMatches: number;
    byCategory: Record<RiskCategory, number>;
    maxSeverity: Severity;
};

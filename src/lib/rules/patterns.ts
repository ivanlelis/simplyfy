import type { Rule } from "./types";

const rx = (r: string) => new RegExp(r, "i");

export const RULES: Rule[] = [
    {
        id: "termination_notice",
        category: "termination",
        severity: 3,
        title: "Termination & notice period",
        description: "Termination terms can lock you in or require long notice.",
        regex: [
            rx(String.raw`\bterminate\b`),
            rx(String.raw`\btermination\b`),
            rx(String.raw`\bnotice\s+period\b`),
            rx(String.raw`\b(\d{1,3})\s*(day|days|month|months)\b.*\bnotice\b`),
        ],
        keywords: ["termination for convenience", "without cause"],
    },

    {
        id: "penalty_fees",
        category: "penalty",
        severity: 4,
        title: "Penalties & fees",
        description: "Penalties or liquidated damages may be costly.",
        regex: [
            rx(String.raw`\bpenalt(y|ies)\b`),
            rx(String.raw`\bliquidated\s+damages\b`),
            rx(String.raw`\bearly\s+termination\s+fee\b`),
            rx(String.raw`\blate\s+fee(s)?\b`),
        ],
    },

    {
        id: "auto_renewal",
        category: "autoRenewal",
        severity: 4,
        title: "Auto-renewal clause",
        description: "Auto-renewal can continue the contract unless cancelled.",
        regex: [
            rx(String.raw`\bauto-?renew(al)?\b`),
            rx(String.raw`\brenews?\s+automatically\b`),
            rx(String.raw`\bshall\s+renew\b`),
        ],
    },

    {
        id: "liability_limit",
        category: "liability",
        severity: 5,
        title: "Limitation of liability",
        description: "Liability caps may severely limit recovery.",
        regex: [
            rx(String.raw`\blimitation\s+of\s+liability\b`),
            rx(String.raw`\bnot\s+liable\b`),
            rx(String.raw`\bno\s+liability\b`),
            rx(String.raw`\bliability\s+shall\s+not\s+exceed\b`),
        ],
    },

    {
        id: "indemnity_clause",
        category: "indemnity",
        severity: 5,
        title: "Indemnity obligation",
        description: "Indemnity shifts legal and financial risk to you.",
        regex: [rx(String.raw`\bindemnif(y|ication)\b`), rx(String.raw`\bhold\s+harmless\b`)],
    },

    {
        id: "non_refundable_fees",
        category: "nonRefundable",
        severity: 4,
        title: "Non-refundable / fully earned fees",
        description:
            "Fees are stated as non-refundable or fully earned, meaning you may not recover payments even if services are not fully delivered.",
        keywords: [
            "non-refundable",
            "non refundable",
            "fees shall be deemed fully earned",
            "payments are final",
            "shall not be subject to refund",
        ],
    },

    {
        id: "termination_imbalance",
        category: "terminationImbalance",
        severity: 4,
        title: "Termination imbalance",
        description: "One party can terminate easily while the other has limited or conditional termination rights.",
        regex: [
            rx(String.raw`\bmay\s+terminate\b.*\b(at\s+its\s+convenience|for\s+any\s+reason|without\s+cause)\b`),
            rx(String.raw`\bclient\s+may\s+terminate\b.*\bonly\b`),
            rx(String.raw`\bonly\s+upon\s+material\s+breach\b`),
            rx(String.raw`\buncured\b.*\bafter\s+notice\b`),
        ],
    },

    {
        id: "service_change_unilateral",
        category: "serviceChange",
        severity: 4,
        title: "Service can change/suspend anytime",
        description: "Provider can modify, suspend, or discontinue services, which can disrupt your operations.",
        regex: [
            rx(String.raw`\bmay\s+modify\b`),
            rx(String.raw`\bsuspend\b`),
            rx(String.raw`\bdiscontinue\b`),
            rx(String.raw`\bat\s+any\s+time\b`),
            rx(String.raw`\bwithout\s+liability\b`),
        ],
    },

    {
        id: "unilateral_pricing",
        category: "unilateralPricing",
        severity: 4,
        title: "Unilateral price changes",
        description: "Provider may change prices/fees without your approval.",
        regex: [
            rx(String.raw`\breserves?\s+the\s+right\b.*\b(change|modify|update)\b.*\b(fees?|pricing|price)\b`),
            rx(String.raw`\bfees?\b.*\bmay\s+be\s+(changed|modified|updated)\b`),
        ],
    },
    {
        id: "unilateral_scope_reduction",
        category: "unilateralScopeReduction",
        severity: 4,
        title: "Unilateral scope/feature reduction",
        description: "Provider may reduce features/services while you remain bound to pay.",
        regex: [
            rx(String.raw`\bmay\s+(modify|change|remove|discontinue)\b.*\b(features?|functionality|services?)\b`),
            rx(String.raw`\bsubject\s+to\s+availability\b`),
            rx(String.raw`\bat\s+(its|their)\s+discretion\b`),
        ],
    },
    {
        id: "policy_enforcement_discretion",
        category: "policyEnforcementDiscretion",
        severity: 3,
        title: "Broad policy enforcement discretion",
        description: "Provider has broad discretion to enforce policies or decide compliance outcomes.",
        regex: [
            rx(String.raw`\bsole\s+discretion\b`),
            rx(String.raw`\bmay\s+determine\b.*\b(compliance|violation)\b`),
            rx(String.raw`\breserves?\s+the\s+right\b.*\b(enforce|interpret)\b`),
        ],
    },

    {
        id: "sole_remedy",
        category: "soleRemedy",
        severity: 4,
        title: "Sole remedy clause",
        description: "Your only remedy may be limited, even if the provider fails.",
        regex: [
            rx(String.raw`\bsole\s+remedy\b`),
            rx(String.raw`\bexclusive\s+remedy\b`),
        ],
    },
    {
        id: "no_service_credits",
        category: "noServiceCredits",
        severity: 3,
        title: "No service credits",
        description: "No credits/compensation for outages or failures.",
        regex: [
            rx(String.raw`\bno\s+service\s+credits?\b`),
            rx(String.raw`\bservice\s+credits?\b.*\b(not|no)\b`),
        ],
    },
    {
        id: "no_cure_obligation",
        category: "noCureObligation",
        severity: 3,
        title: "No obligation to fix issues",
        description: "Provider may not be obligated to correct defects or interruptions.",
        regex: [
            rx(String.raw`\bno\s+obligation\b.*\b(fix|correct|repair|remedy)\b`),
            rx(String.raw`\bas\s+is\b`),
        ],
    },

    {
        id: "data_loss_disclaimer",
        category: "dataLossDisclaimer",
        severity: 4,
        title: "No responsibility for data loss",
        description: "Provider disclaims responsibility for loss/corruption of data.",
        regex: [
            rx(String.raw`\bnot\s+responsible\b.*\b(data\s+loss|loss\s+of\s+data)\b`),
            rx(String.raw`\bno\s+liability\b.*\b(data|content)\b.*\b(loss|corruption)\b`),
        ],
    },
    {
        id: "user_backup_responsibility",
        category: "userBackupResponsibility",
        severity: 4,
        title: "User responsible for backups",
        description: "You may be responsible for backing up your own data.",
        regex: [
            rx(String.raw`\bresponsible\b.*\b(backups?|backup)\b`),
            rx(String.raw`\byou\s+(are|shall\s+be)\s+responsible\b.*\bdata\b`),
        ],
    },
    {
        id: "data_deletion",
        category: "dataDeletion",
        severity: 4,
        title: "Provider can delete content/data",
        description: "Provider may delete or remove your data/content.",
        regex: [
            rx(String.raw`\bmay\s+delete\b.*\b(data|content)\b`),
            rx(String.raw`\bremove\b.*\bcontent\b.*\bat\s+any\s+time\b`),
        ],
    },
    {
        id: "data_portability_limits",
        category: "dataPortabilityLimits",
        severity: 3,
        title: "Data portability limits",
        description: "Limits on exporting or retrieving your data.",
        regex: [
            rx(String.raw`\bno\s+obligation\b.*\b(export|provide)\b.*\bdata\b`),
            rx(String.raw`\bportability\b`),
        ],
    },

    {
        id: "reasonable_efforts_only",
        category: "reasonableEffortsOnly",
        severity: 3,
        title: "Provider only promises reasonable efforts",
        description: "Provider obligations may be weak compared to your strict duties.",
        regex: [
            rx(String.raw`\breasonable\s+efforts\b`),
            rx(String.raw`\bcommercially\s+reasonable\b`),
        ],
    },
    {
        id: "best_efforts_disclaimed",
        category: "bestEffortsDisclaimed",
        severity: 3,
        title: "Best efforts disclaimed",
        description: "Provider disclaims stronger performance commitments.",
        regex: [
            rx(String.raw`\bno\s+guarantee\b`),
            rx(String.raw`\bnot\s+guaranteed\b`),
            rx(String.raw`\buninterrupted\b.*\bnot\s+guaranteed\b`),
        ],
    },
    {
        id: "asymmetric_obligations",
        category: "asymmetricObligations",
        severity: 4,
        title: "Asymmetric obligations",
        description: "Your obligations are strict while the provider’s are flexible/discretionary.",
        regex: [
            rx(String.raw`\bclient\s+shall\b`),
            rx(String.raw`\bprovider\s+may\b`),
            rx(String.raw`\bat\s+(its|their)\s+discretion\b`),
        ],
    },

    {
        id: "arbitration_mandatory",
        category: "arbitrationMandatory",
        severity: 4,
        title: "Mandatory arbitration",
        description: "Disputes may be forced into arbitration, limiting court options.",
        regex: [
            rx(String.raw`\bmandatory\s+arbitration\b`),
            rx(String.raw`\bshall\s+be\s+resolved\b.*\barbitration\b`),
        ],
    },
    {
        id: "class_action_waiver",
        category: "classActionWaiver",
        severity: 4,
        title: "Class action waiver",
        description: "You may waive the right to participate in class actions.",
        regex: [
            rx(String.raw`\bclass\s+action\b.*\bwaive(r|s)?\b`),
            rx(String.raw`\bwaive\b.*\bclass\s+action\b`),
        ],
    },
    {
        id: "venue_selection",
        category: "venueSelection",
        severity: 3,
        title: "Venue selection",
        description: "Disputes may be required in a specific (possibly distant) venue.",
        regex: [
            rx(String.raw`\bexclusive\s+jurisdiction\b`),
            rx(String.raw`\bvenue\b.*\bshall\s+be\b`),
        ],
    },
    {
        id: "fee_shifting",
        category: "feeShifting",
        severity: 4,
        title: "Fee shifting (attorney’s fees)",
        description: "You may have to pay the other side’s attorney’s fees or costs.",
        regex: [
            rx(String.raw`\battorney'?s\s+fees\b`),
            rx(String.raw`\bprevailing\s+party\b.*\bfees\b`),
        ],
    },

    {
        id: "survival_clauses",
        category: "survivalClauses",
        severity: 3,
        title: "Clauses survive termination",
        description: "Some obligations continue even after termination.",
        regex: [
            rx(String.raw`\bsurvive(s)?\s+termination\b`),
            rx(String.raw`\bshall\s+survive\b`),
        ],
    },
    {
        id: "post_termination_obligations",
        category: "postTerminationObligations",
        severity: 4,
        title: "Post-termination obligations",
        description: "Ongoing duties or payments may continue after termination.",
        regex: [
            rx(String.raw`\bafter\s+termination\b`),
            rx(String.raw`\bcontinue\b.*\bafter\s+termination\b`),
            rx(String.raw`\bpayment\b.*\bafter\s+termination\b`),
        ],
    },

];

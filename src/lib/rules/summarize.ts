import type { RuleMatch } from "./types";

/** Parent semantic groups */
type RiskGroup = "lifecycle" | "financial" | "legal" | "ip";

/** Category → group mapping */
const CATEGORY_TO_GROUP: Record<RuleMatch["category"], RiskGroup> = {
    // ── Lifecycle ──
    termination: "lifecycle",
    terminationImbalance: "lifecycle",
    autoRenewal: "lifecycle",
    serviceChange: "lifecycle",
    survivalClauses: "lifecycle",
    postTerminationObligations: "lifecycle",

    // ── Financial ──
    penalty: "financial",
    payment: "financial",
    nonRefundable: "financial",
    unilateralPricing: "financial",
    unilateralScopeReduction: "financial",
    soleRemedy: "financial",
    noServiceCredits: "financial",
    feeShifting: "financial",

    // ── Legal ──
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

    // ── Data / Content (modeled as legal risk) ──
    dataLossDisclaimer: "legal",
    dataDeletion: "legal",
    dataPortabilityLimits: "legal",
    userBackupResponsibility: "legal",

    // ── IP ──
    ip: "ip",
};


/** Group display labels */
const GROUP_LABEL: Record<RiskGroup, string> = {
    lifecycle: "Lifecycle risks",
    financial: "Financial risks",
    legal: "Legal risks",
    ip: "IP risks",
};

/**
 * ✅ Semantic summary
 * - Uses RuleMatch titles (real clauses only)
 * - No category counts
 * - No fake “Termination” placeholders
 */
export function formatRiskSummaryFromMatches(matches: RuleMatch[]) {
    const lines: string[] = [];

    const grouped: Record<RiskGroup, Record<string, number>> = {
        lifecycle: {},
        financial: {},
        legal: {},
        ip: {},
    };

    for (const m of matches) {
        const group = CATEGORY_TO_GROUP[m.category];
        grouped[group][m.title] = (grouped[group][m.title] ?? 0) + 1;
    }

    for (const group of Object.keys(grouped) as RiskGroup[]) {
        const rules = Object.entries(grouped[group]);
        if (!rules.length) continue;

        lines.push(`${GROUP_LABEL[group]}:`);

        for (const [title, count] of rules) {
            lines.push(`- ${title}${count > 1 ? ` (${count})` : ""}`);
        }

        lines.push("");
    }

    // trim trailing blank line
    while (lines.length && lines[lines.length - 1] === "") lines.pop();

    return lines.join("\n");
}

/**
 * Top clauses list (unchanged, already correct)
 */
/**
 * Cut text on a word boundary and add ellipsis.
 * Prevents ugly cutoffs like "upon no" / "reasona".
 */
function clipAtWord(text: string, max = 180) {
    const s = (text || "").trim().replace(/\s+/g, " ");
    if (s.length <= max) return s;

    const cut = s.slice(0, max);
    const lastSpace = cut.lastIndexOf(" ");

    // If we found a reasonable word boundary, cut there; otherwise cut hard.
    const safeCut = lastSpace > 60 ? cut.slice(0, lastSpace) : cut;

    return safeCut.trim() + "…";
}

/**
 * Heuristic: detect when the matched text is probably just a section heading,
 * e.g. "8. Limitation of Liability", which is not helpful as an excerpt.
 */
function looksLikeHeading(line: string) {
    const t = (line || "").trim().replace(/\s+/g, " ");
    if (t.length <= 40 && /^\d+(\.\d+)*\s+[A-Z][\w\s-]+$/.test(t)) return true; // "8. Limitation of Liability"
    if (t.length <= 25) return true; // too short to be a meaningful excerpt
    return false;
}

/**
 * Top clauses list (improved)
 */
export function formatTopMatches(matches: RuleMatch[], limit = 12) {
    return matches
        .slice(0, limit)
        .map((m) => {
            const raw = m.lineText.trim();

            // If it's likely a heading-only match, show a clearer hint instead of a useless excerpt.
            const excerpt = looksLikeHeading(raw)
                ? `${raw} (section heading)`
                : clipAtWord(raw, 180);

            return `• [S${m.severity}] ${m.title}\n  → ${excerpt}`;
        })
        .join("\n\n");
}

/**
 * Deduplicate by sentence, keep highest severity
 */
export function dedupeBySentenceHighestSeverity(matches: RuleMatch[]): RuleMatch[] {
    const bestPerLine = new Map<number, RuleMatch>();

    for (const m of matches) {
        const existing = bestPerLine.get(m.lineIndex);
        if (!existing || m.severity > existing.severity) {
            bestPerLine.set(m.lineIndex, m);
        }
    }

    return Array.from(bestPerLine.values());
}

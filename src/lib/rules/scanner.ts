import type { Rule, RuleMatch, RiskSummary, RiskCategory, Severity } from "./types";

type ScanOptions = {
    maxMatchesPerRule?: number;
    includeContext?: boolean;
};

const defaultOptions: Required<ScanOptions> = {
    maxMatchesPerRule: 50,
    includeContext: false,
};

function initCategoryCounts(): Record<RiskCategory, number> {
    return {
        // ── Lifecycle ──
        termination: 0,
        terminationImbalance: 0,
        autoRenewal: 0,
        serviceChange: 0,
        survivalClauses: 0,
        postTerminationObligations: 0,

        // ── Financial ──
        penalty: 0,
        payment: 0,
        nonRefundable: 0,
        unilateralPricing: 0,
        unilateralScopeReduction: 0,
        soleRemedy: 0,
        noServiceCredits: 0,
        feeShifting: 0,

        // ── Legal ──
        liability: 0,
        indemnity: 0,
        confidentiality: 0,
        governingLaw: 0,
        dispute: 0,
        nonCompete: 0,
        policyEnforcementDiscretion: 0,
        noCureObligation: 0,
        arbitrationMandatory: 0,
        classActionWaiver: 0,
        venueSelection: 0,
        asymmetricObligations: 0,
        reasonableEffortsOnly: 0,
        bestEffortsDisclaimed: 0,

        // ── Data / Content ──
        dataLossDisclaimer: 0,
        dataDeletion: 0,
        dataPortabilityLimits: 0,
        userBackupResponsibility: 0,

        // ── IP ──
        ip: 0,
    };
}


function findRegexMatches(
    line: string,
    r: RegExp
): Array<{ text: string; start: number; end: number }> {
    const matches: Array<{ text: string; start: number; end: number }> = [];

    const flags = Array.from(new Set((r.flags + "g").split(""))).join("");
    const rg = new RegExp(r.source, flags);

    let m: RegExpExecArray | null;
    while ((m = rg.exec(line)) !== null) {
        matches.push({ text: m[0], start: m.index, end: m.index + m[0].length });
        if (m.index === rg.lastIndex) rg.lastIndex++;
    }

    return matches;
}

function findKeywordMatches(line: string, kw: string) {
    const lower = line.toLowerCase();
    const needle = kw.toLowerCase();
    const out: Array<{ text: string; start: number; end: number }> = [];

    let idx = 0;
    while (true) {
        const found = lower.indexOf(needle, idx);
        if (found === -1) break;
        out.push({
            text: line.slice(found, found + needle.length),
            start: found,
            end: found + needle.length,
        });
        idx = found + needle.length;
    }

    return out;
}

export function scanTextForRisks(
    text: string,
    rules: Rule[],
    options?: ScanOptions
    
): { matches: RuleMatch[]; summary: RiskSummary } {
    const opts = { ...defaultOptions, ...(options ?? {}) };

    const lines = text.split(/\r?\n/);
    const matches: RuleMatch[] = [];
    const perRuleCount = new Map<string, number>();

    // ✅ One match per (rule, line)
    const emittedRuleLine = new Set<string>();

    let maxSeverity: Severity = 1;
    const byCategory = initCategoryCounts();

    for (let i = 0; i < lines.length; i++) {
        const lineText = lines[i];
        if (!lineText.trim()) continue;

        for (const rule of rules) {
            // cap guard per rule
            const used = perRuleCount.get(rule.id) ?? 0;
            if (used >= opts.maxMatchesPerRule) continue;

            // if already emitted a match for this rule on this line, skip
            const rlKey = `${rule.id}|${i}`;
            if (emittedRuleLine.has(rlKey)) continue;

            let firstHit: { text: string; start: number; end: number } | null = null;

            // regex hits
            if (rule.regex && !firstHit) {
                for (const r of rule.regex) {
                    const hits = findRegexMatches(lineText, r);
                    if (hits.length) {
                        firstHit = hits[0]; // ✅ take first hit only
                        break;
                    }
                }
            }

            // keyword hits (only if regex didn’t hit)
            if (rule.keywords && !firstHit) {
                for (const kw of rule.keywords) {
                    const hits = findKeywordMatches(lineText, kw);
                    if (hits.length) {
                        firstHit = { ...hits[0], text: kw }; // store keyword as evidence label
                        break;
                    }
                }
            }

            if (!firstHit) continue;

            // emit exactly once for this rule-line
            emittedRuleLine.add(rlKey);

            function isRealClause(line: string) {
                const trimmed = line.trim();
                if (trimmed.length < 20) return false;            // too short
                if (!/[a-zA-Z]{3,}.*\s+/.test(trimmed)) return false; // no sentence structure
                return true;
            }

            if (!isRealClause(lineText)) continue;

            matches.push({
                ruleId: rule.id,
                category: rule.category,
                severity: rule.severity,
                title: rule.title,
                description: rule.description,
                lineIndex: i,
                lineText,
                matchText: firstHit.text,
                start: firstHit.start,
                end: firstHit.end,
            });

            perRuleCount.set(rule.id, used + 1);
        }
    }

    // summary
    for (const m of matches) {
        byCategory[m.category] += 1;
        if (m.severity > maxSeverity) maxSeverity = m.severity;
    }

    const summary: RiskSummary = {
        totalMatches: matches.length,
        byCategory,
        maxSeverity,
    };

    matches.sort((a, b) => b.severity - a.severity || a.lineIndex - b.lineIndex);

    return { matches, summary };
}

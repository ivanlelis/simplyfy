import { useMemo, useRef, useState } from "react";
import type { ExplainState, InputState } from "../types/explain";
import { RULES } from "../lib/rules/patterns";
import { scanTextForRisks } from "../lib/rules/scanner";
import { formatRiskSummaryFromMatches, formatTopMatches } from "../lib/rules/summarize";
import { extractTextFromFile, detectSource } from "../lib/extract";
import { normalizeText } from "../lib/normalize";
import { buildPrompt } from "../lib/ai/prompt";


import type { RiskCategory, Severity, RiskSummary, RuleMatch } from "../lib/rules/types";


function isSupportedFile(file: File) {
    return detectSource(file) !== null;
}

// Deduplicate by sentence (lineIndex), keep highest severity only
function dedupeBySentenceHighestSeverity(matches: RuleMatch[]): RuleMatch[] {
    const bestPerLine = new Map<number, RuleMatch>();

    for (const m of matches) {
        const existing = bestPerLine.get(m.lineIndex);
        if (!existing || m.severity > existing.severity) {
            bestPerLine.set(m.lineIndex, m);
        }
    }

    return Array.from(bestPerLine.values());
}

// Build summary based on what the user actually sees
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


function summarizeMatches(matches: RuleMatch[]): RiskSummary {
    const byCategory = initCategoryCounts();
    let maxSeverity: Severity = 1;

    for (const m of matches) {
        byCategory[m.category] += 1;
        if (m.severity > maxSeverity) maxSeverity = m.severity;
    }

    return {
        totalMatches: matches.length,
        byCategory,
        maxSeverity,
    };
}

function buildDetectedRisksSummary(matches: RuleMatch[]): string {
    if (!matches.length) return "• (None)";

    // Dedup by (category + title) so the summary doesn't feel spammy
    const seen = new Set<string>();
    const lines: string[] = [];

    for (const m of matches) {
        const key = `${m.category}::${m.title}`;
        if (seen.has(key)) continue;
        seen.add(key);

        // Keep it human-readable; avoid enums/internal IDs
        // Include a short quote to ground the explanation
        const quote = m.lineText.trim().replace(/\s+/g, " ");
        const clipped = quote.length > 160 ? quote.slice(0, 160) + "…" : quote;

        lines.push(`• ${m.title} — "${clipped}"`);
    }

    return lines.join("\n");
}


export function useExplain() {
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const [input, setInput] = useState<InputState>({
        text: "",
        file: null,
        source: "paste",
        rawExtracted: "",
        normalized: "",
    });

    const [state, setState] = useState<ExplainState>({
        status: "idle",
        output: "",
        error: "",
    });

    // ✅ AI loading UX state (Phase 5)
    const [aiLoading, setAiLoading] = useState<{ progress: number; text: string } | null>(null);

    const hasInput = useMemo(() => {
        return input.text.trim().length > 0 || !!input.file;
    }, [input.text, input.file]);

    const setText = (text: string) =>
        setInput((p) => ({
            ...p,
            text,
            source: "paste",
            normalized: normalizeText(text),
        }));

    const setFile = (file: File | null) =>
        setInput((p) => ({
            ...p,
            file,
        }));

    const clearError = () => setState((p) => ({ ...p, error: "" }));
    const setError = (error: string) => setState((p) => ({ ...p, error }));

    const pickFile = async (file: File | null) => {
        if (!file) return;

        if (!isSupportedFile(file)) {
            setFile(null);
            setError("Unsupported file type. Please upload PDF, DOCX, or TXT.");
            return;
        }

        clearError();
        setState((p) => ({ ...p, status: "loading", output: "" }));
        setFile(file);

        try {
            const { source, text: raw } = await extractTextFromFile(file);
            const normalized = normalizeText(raw, { maxChars: 12000 });

            setInput((p) => ({
                ...p,
                file,
                source,
                rawExtracted: raw,
                normalized,
                text: normalized,
            }));

            setState((p) => ({ ...p, status: "idle" }));
        } catch {
            setState((p) => ({ ...p, status: "error" }));
            setError("Failed to extract text from the file.");
        }
    };

    const reset = () => {
        setInput({ text: "", file: null, source: "paste", rawExtracted: "", normalized: "" });
        setState({ status: "idle", output: "", error: "" });
        setAiLoading(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    type ConfirmedRiskItem = {
        title: string;
        quote: string;
        severity: Severity;
        category: RiskCategory;
    };

    function buildConfirmedRiskItems(matches: RuleMatch[]): ConfirmedRiskItem[] {
        const seen = new Set<string>();
        const items: ConfirmedRiskItem[] = [];

        for (const m of matches) {
            const key = `${m.category}::${m.title}`;
            if (seen.has(key)) continue;
            seen.add(key);

            items.push({
                title: m.title,
                quote: m.lineText.trim().replace(/\s+/g, " "),
                severity: m.severity,
                category: m.category,
            });
        }

        return items;
    }


    const explain = async () => {
        if (!hasInput) return;

        setState({ status: "loading", output: "", error: "" });

        try {
            await new Promise((r) => setTimeout(r, 300));

            const cleanText = input.normalized || input.text;

            // Phase 3: Rule Engine
            const { matches: rawMatches } = scanTextForRisks(cleanText, RULES);
            const matches = dedupeBySentenceHighestSeverity(rawMatches);
            const summary = summarizeMatches(matches);

            // ✅ STEP 1 — Build confirmed risk items (NO AI)
            const confirmedRiskItems = buildConfirmedRiskItems(matches);

            // ✅ LIMIT how many risks we explain with AI
            const MAX_AI_RISKS = 6;

            const risksToExplain = confirmedRiskItems
                .sort((a, b) => b.severity - a.severity)
                .slice(0, MAX_AI_RISKS);

            const skippedCount = Math.max(
                0,
                confirmedRiskItems.length - risksToExplain.length
            );

            const severityLegend = [
                "Severity legend:",
                "S5 – High legal / financial exposure",
                "S4 – Cost, lock-in, or long-term commitment risk",
                "S3 – Operational or flexibility limitation",
            ].join("\n");

            // ✅ Rule-only output (shown immediately)
            const ruleOnlyOutput = [
                "🟢 Rule Engine Analysis (Phase 3)",
                "",
                formatRiskSummaryFromMatches(matches),
                "",
                severityLegend,
                "",
                "---",
                "",
                "Top flagged clauses:",
                matches.length
                    ? formatTopMatches(matches)
                    : "• No risky clauses detected by current rules.",
                "",
                "---",
                "",
                "ℹ️ This analysis is rule-based.",
                "AI explanations will be added in Phase 5.",
            ].join("\n");

            setState({ status: "done", output: ruleOnlyOutput, error: "" });

            // ── Gibberish / loop guard ──
            const isBadAIText = (t: string) => {
                const s = (t || "").trim();

                if (s.length < 20) return true;
                if (!/[a-zA-Z]{3,}/.test(s)) return true;
                if (/(wizard|iota|notoc|asdf|lorem|ororor|estest)/i.test(s)) return true;
                if (/(AI\.){10,}/i.test(s)) return true;
                if (/(\b\w+\b)(\s+\1){6,}/i.test(s)) return true;
                if (/(\bI\.\s){3,}/.test(s)) return true;

                return false;
            };

            const explanations: string[] = [];

            for (let i = 0; i < risksToExplain.length; i++) {
                const risk = risksToExplain[i];

                setAiLoading({
                    progress: Math.round(((i + 1) / risksToExplain.length) * 100),
                    text: `Explaining ${i + 1}/${risksToExplain.length}…`,
                });

                const perRiskPrompt = buildPrompt({
                    riskTitle: risk.title,
                    riskQuote: risk.quote,
                });

                // ✅ SERVER-SIDE OpenAI call (via API route)
                const response = await fetch("/api/explain-risk", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ prompt: perRiskPrompt }),
                });

                let cleaned = "";
                if (response.ok) {
                    const data = await response.json();
                    cleaned = (data?.text || "").trim();
                }

                const safe = isBadAIText(cleaned)
                    ? "(AI output was unclear for this item. Please rely on the rule-based finding above.)"
                    : cleaned;

                explanations.push(`• ${risk.title}: ${safe}`);

                // Small delay = better API + UX stability
                await new Promise((r) => setTimeout(r, 150));
            }

            if (skippedCount > 0) {
                explanations.push(
                    `\nℹ️ ${skippedCount} additional confirmed risk${skippedCount > 1 ? "s are" : " is"
                    } listed above in the rule-based analysis.`
                );
            }

            const finalOutput = [
                ruleOnlyOutput,
                "",
                "",
                "🤖 AI Explanation (Phase 5)",
                "",
                explanations.join("\n"),
            ].join("\n");

            setAiLoading(null);
            setState({ status: "done", output: finalOutput, error: "" });
        } catch {
            setAiLoading(null);
            setState((p) => ({
                ...p,
                status: "done",
                error:
                    "AI explanation failed to load/run. Rule-based analysis is still shown above.",
            }));
        }
    };


    const copyOutput = async () => {
        if (!state.output) return;
        try {
            await navigator.clipboard.writeText(state.output);
        } catch {
            setError("Copy failed. Your browser may block clipboard access.");
        }
    };

    return {
        fileInputRef,
        input,
        state,
        aiLoading, // ✅ expose to UI
        hasInput,
        setText,
        setFile,
        pickFile,
        reset,
        explain,
        copyOutput,
    };
}

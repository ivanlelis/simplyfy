export type NormalizeOptions = {
    maxChars?: number;         // hard cap
    removeRepeatedLines?: boolean;
    repeatedLineMinCount?: number; // how many repeats before it’s “header/footer”
    minLineLength?: number;        // ignore tiny lines
};

const defaultOpts: Required<NormalizeOptions> = {
    maxChars: 12000,
    removeRepeatedLines: true,
    repeatedLineMinCount: 3,
    minLineLength: 6,
};

function normalizeLine(line: string) {
    return line
        .replace(/\s+/g, " ")
        .trim();
}

function removeRepeatedLinesHeuristic(text: string, opts: Required<NormalizeOptions>) {
    // Split into lines, normalize each line for matching
    const rawLines = text.split(/\r?\n/);
    const normLines = rawLines.map(normalizeLine);

    // Count normalized lines
    const counts = new Map<string, number>();
    for (const l of normLines) {
        if (l.length < opts.minLineLength) continue;
        counts.set(l, (counts.get(l) ?? 0) + 1);
    }

    // Identify repeats (likely headers/footers/page numbers)
    const toRemove = new Set<string>();
    for (const [line, c] of counts.entries()) {
        if (c >= opts.repeatedLineMinCount) toRemove.add(line);
    }

    // Filter out repeats but keep structure
    const kept: string[] = [];
    for (let i = 0; i < rawLines.length; i++) {
        const raw = rawLines[i];
        const norm = normLines[i];

        if (toRemove.has(norm)) continue;
        kept.push(raw);
    }

    return kept.join("\n");
}

function collapseWhitespace(text: string) {
    // keep paragraph-ish structure: collapse spaces, tame blank lines
    let t = text.replace(/\r/g, "");
    t = t.replace(/[ \t]+\n/g, "\n");     // trailing spaces before newline
    t = t.replace(/\n{3,}/g, "\n\n");     // max 2 newlines
    t = t.replace(/[ \t]{2,}/g, " ");     // collapse big spaces
    return t.trim();
}

function safeTruncate(text: string, maxChars: number) {
    if (text.length <= maxChars) return text;

    // Try to cut at paragraph boundary near the limit
    const slice = text.slice(0, maxChars);
    const lastBreak = Math.max(slice.lastIndexOf("\n\n"), slice.lastIndexOf("\n"));
    const cutAt = lastBreak > maxChars * 0.7 ? lastBreak : maxChars;

    return text.slice(0, cutAt).trimEnd() + "\n\n[TRUNCATED]";
}

export function normalizeText(raw: string, options?: NormalizeOptions) {
    const opts = { ...defaultOpts, ...(options ?? {}) };

    let t = raw ?? "";
    if (opts.removeRepeatedLines) t = removeRepeatedLinesHeuristic(t, opts);
    t = collapseWhitespace(t);
    t = safeTruncate(t, opts.maxChars);

    return t;
}

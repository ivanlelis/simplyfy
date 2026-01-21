export function mockExplain(inputText: string, file: File | null) {
    const source = file ? `Uploaded file: ${file.name}` : "Pasted text";

    const sampleClauses = [
        { title: "Termination", note: "Notice period, cause, early termination fees." },
        { title: "Payment Terms", note: "Due dates, late fees, invoicing rules." },
        { title: "Liability", note: "Limitations, exclusions, indemnities." },
        { title: "Confidentiality", note: "Definition + duration + exceptions." },
    ];

    const preview =
        inputText.trim().slice(0, 600) ||
        "(No text preview yet — file parsing comes in Phase 2.)";

    return `✅ Draft explanation (mock)

Source: ${source}

Plain-English summary:
- This is placeholder output to validate the UI flow.
- Next: replace this with your AI call + clause highlighting.

Key clauses to review:
${sampleClauses.map((c) => `- ${c.title}: ${c.note}`).join("\n")}

Preview:
${preview}
`;
}

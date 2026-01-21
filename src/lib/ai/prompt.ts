export function buildPrompt(args: {
    riskTitle: string;
    riskQuote: string;
}) {
    return `
SYSTEM:
You are a contract explainer for non-lawyers. No legal advice.

CONFIRMED RISK:
${args.riskTitle}

QUOTE (context):
"${args.riskQuote}"

TASK:
Explain ONLY this risk in plain English.

RULES:
- Max 3 sentences
- Do not mention other risks
- Do not add new concerns
- Plain text only
`.trim();
}

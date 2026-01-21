export async function runAI(prompt: string): Promise<string> {
    const r = await fetch("/api/explain-risk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
    });

    if (!r.ok) return "";
    const data = await r.json();
    return (data?.text || "") as string;
}

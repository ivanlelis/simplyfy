export default async function handler(req: Request) {
    if (req.method !== "POST") {
        return new Response("Method not allowed", { status: 405 });
    }

    const { prompt } = await req.json();

    if (!prompt || typeof prompt !== "string") {
        return new Response(
            JSON.stringify({ error: "Missing prompt" }),
            { status: 400 }
        );
    }

    if (!process.env.OPENAI_API_KEY) {
        return new Response(JSON.stringify({ error: "Missing OPENAI_API_KEY" }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
        });
    }

    const r = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
            model: "gpt-5-nano",
            input: prompt,
        }),
    });

    if (!r.ok) {
        return new Response(
            JSON.stringify({ error: "OpenAI error" }),
            { status: 500 }
        );
    }

    const data: any = await r.json();

    const text =
        (data.output || [])
            .flatMap((o: any) => o.content || [])
            .filter((c: any) => c.type === "output_text")
            .map((c: any) => c.text)
            .join("\n")
            .trim() || "";

    return new Response(JSON.stringify({ text }), {
        headers: { "Content-Type": "application/json" },
    });
}

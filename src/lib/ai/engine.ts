import { CreateMLCEngine, type MLCEngine } from "@mlc-ai/web-llm";

const MODEL_ID = "Phi-3-mini-4k-instruct-q4f16_1-MLC";

let engine: MLCEngine | null = null;

export type AIProgress = {
    progress: number; // 0–100
    text: string;
};

export async function initAI(
    onProgress?: (p: AIProgress) => void
): Promise<MLCEngine> {
    if (engine) return engine;

    engine = await CreateMLCEngine(
        MODEL_ID,
        {
            initProgressCallback: (report) => {
                if (!onProgress) return;

                const pct = Math.round(report.progress * 100);

                onProgress({
                    progress: pct,
                    text: report.text || "Downloading AI model…",
                });
            },
        }
    );

    return engine;
}

export function getAI(): MLCEngine {
    if (!engine) {
        throw new Error("AI engine not initialized");
    }
    return engine;
}

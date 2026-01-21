import { extractTextFromPdf } from "./pdf";
import { extractTextFromDocx } from "./docx";
import { extractTextFromTxt } from "./txt";
import type { InputSource } from "../../types/explain";

function ext(name: string) {
    const m = name.toLowerCase().match(/\.(pdf|docx|txt)$/);
    return (m?.[1] as InputSource | undefined) ?? undefined;
}

export function detectSource(file: File): InputSource | null {
    if (!file) return null;

    if (file.type === "application/pdf") return "pdf";
    if (
        file.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    )
        return "docx";
    if (file.type === "text/plain") return "txt";

    // fallback by extension
    const e = ext(file.name);
    return e ?? null;
}

export async function extractTextFromFile(file: File): Promise<{
    source: InputSource;
    text: string;
}> {
    const source = detectSource(file);
    if (!source) throw new Error("Unsupported file type");

    if (source === "pdf") return { source, text: await extractTextFromPdf(file) };
    if (source === "docx") return { source, text: await extractTextFromDocx(file) };
    return { source, text: await extractTextFromTxt(file) };
}

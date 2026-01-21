import mammoth from "mammoth";

export async function extractTextFromDocx(file: File): Promise<string> {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });

    // result.value is plain text; result.messages contains warnings (optional)
    return result.value || "";
}

export async function extractTextFromTxt(file: File): Promise<string> {
    return await file.text();
}

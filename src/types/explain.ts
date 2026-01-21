export type ExplainStatus = "idle" | "loading" | "done" | "error";

export type ExplainState = {
    status: ExplainStatus;
    output: string;
    error: string;
};

export type InputSource = "paste" | "pdf" | "docx" | "txt";

export type InputState = {
    text: string;              // what user sees/edits in textarea
    file: File | null;         // uploaded file
    source: InputSource;       // last source of the textarea
    rawExtracted?: string;     // unnormalized extracted text
    normalized?: string;       // normalized text (what AI will receive later)
};

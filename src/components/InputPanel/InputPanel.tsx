import type { ExplainState, InputSource } from "../../types/explain";
import { Dropzone } from "./Dropzone";
import { TextArea } from "./TextArea";

type InputPanelProps = {
    text: string;
    source: InputSource;
    file: File | null;
    state: ExplainState;
    hasInput: boolean;
    fileInputRef: React.RefObject<HTMLInputElement | null>;

    onTextChange: (v: string) => void;
    onPickFile: (f: File | null) => void;
    onRemoveFile: () => void;

    onExplain: () => void;
    onReset: () => void;

    error: string;
};

export function InputPanel({
    text,
    source,
    file,
    state,
    hasInput,
    fileInputRef,
    onTextChange,
    onPickFile,
    onRemoveFile,
    onExplain,
    onReset,
    error,
}: InputPanelProps) {
    const loading = state.status === "loading";

    return (
        <section className="panel panel--input">
            <div className="panel__header">
                <div>
                    <h2 className="panel__title">Input</h2>
                    <p className="panel__subtitle">Paste text or upload a PDF/DOCX/TXT.</p>
                </div>

                <div className="panel__actions">
                    <button onClick={onReset} className="btn btn--ghost" type="button">
                        Reset
                    </button>

                    <button
                        onClick={onExplain}
                        disabled={!hasInput || loading}
                        className="btn btn--primary"
                        type="button"
                    >
                        {loading ? "Explaining…" : "Explain"}
                    </button>
                </div>
            </div>

            <div className="panel__body panel__body--stack">
                <Dropzone
                    file={file}
                    fileInputRef={fileInputRef}
                    onFileChange={onPickFile}
                    onDropFile={onPickFile}
                    onRemoveFile={onRemoveFile}
                />

                <TextArea value={text} source={source} onChange={onTextChange} />

                {error ? <div className="alert alert--danger">{error}</div> : null}

                <div className="card card--muted">
                    <p className="card__title">Phase 2 ideas</p>
                    <ul className="card__list">
                        <li>Extract text from PDF/DOCX client-side (still 0 cost)</li>
                        <li>Send to AI endpoint for explanation + clause detection</li>
                        <li>Highlight risky clauses and generate “Questions to ask”</li>
                    </ul>
                </div>
            </div>
        </section>
    );
}

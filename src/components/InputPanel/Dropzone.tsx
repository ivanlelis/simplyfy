import { formatBytes } from "../../lib/format";

type DropzoneProps = {
    file: File | null;
    fileInputRef: React.RefObject<HTMLInputElement | null>;
    onFileChange: (file: File | null) => void;
    onRemoveFile: () => void;
    onDropFile: (file: File | null) => void;
};

export function Dropzone({
    file,
    fileInputRef,
    onFileChange,
    onRemoveFile,
    onDropFile,
}: DropzoneProps) {
    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
        const f = e.target.files?.[0] ?? null;
        onFileChange(f);
    }

    function handleDrop(e: React.DragEvent<HTMLDivElement>) {
        e.preventDefault();
        const f = e.dataTransfer.files?.[0] ?? null;
        onDropFile(f);
    }

    function handleDragOver(e: React.DragEvent<HTMLDivElement>) {
        e.preventDefault();
    }

    return (
        <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            className="card dropzone"
        >
            <div className="dropzone__row">
                <div className="dropzone__text">
                    <p className="card__title">Upload file</p>
                    <p className="card__meta">
                        Drag & drop or choose a file (PDF, DOCX, TXT).
                    </p>
                </div>

                <div className="dropzone__actions">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.docx,.txt,application/pdf,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        onChange={handleChange}
                        className="dropzone__input"
                        id="file"
                    />
                    <label
                        htmlFor="file"
                        className="btn btn--flat"
                    >
                        Choose file
                    </label>

                    {file && (
                        <button
                            type="button"
                            onClick={onRemoveFile}
                            className="btn btn--ghost"
                        >
                            Remove
                        </button>
                    )}
                </div>
            </div>

            {file ? (
                <div className="dropzone__file">
                    <div>
                        <p className="card__title">{file.name}</p>
                        <p className="card__meta">
                            {formatBytes(file.size)} • {file.type || "unknown type"}
                        </p>
                    </div>
                    <span className="badge">
                        Ready
                    </span>
                </div>
            ) : (
                <div className="dropzone__empty">No file selected.</div>
            )}
        </div>
    );
}

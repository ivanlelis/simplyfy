import type { InputSource } from "../../types/explain";

type TextAreaProps = {
    value: string;
    source: InputSource;
    onChange: (v: string) => void;
};

export function TextArea({ value, source, onChange }: TextAreaProps) {
    return (
        <div className="text-area">
            <div className="text-area__row">
                <p className="text-area__label">Paste contract text</p>

                <p className="text-area__count">
                    Source:{" "}
                    <span className="text-area__source">
                        {source.toUpperCase()}
                    </span>{" "}
                    • {value.trim().length.toLocaleString()} chars
                </p>
            </div>

            <textarea
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder="Paste sections of a contract here…"
                className="text-area__input"
            />
        </div>
    );
}

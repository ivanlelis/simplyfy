import "./OutputPanel.css";
import "./OutputPanel.css";
import type { ExplainState } from "../../types/explain";

type LoadingStatus = {
    progress: number;
    text: string;
};

type OutputPanelProps = {
    state: ExplainState;
    aiLoading: LoadingStatus | null;
    onCopy: () => void;
};

export function OutputPanel({ state, aiLoading, onCopy }: OutputPanelProps) {
    const { status, output } = state;

    const overlayState =
        status === "loading"
            ? { progress: null, text: "Analyzing input…" }
            : aiLoading
                ? { progress: aiLoading.progress, text: aiLoading.text || "Working…" }
                : null;

    const showOverlay = Boolean(overlayState);
    const overlayProgress = overlayState?.progress;
    const clampedProgress =
        typeof overlayProgress === "number"
            ? Math.min(100, Math.max(0, overlayProgress))
            : null;

    const surfaceClasses = ["surface", "surface--tall", showOverlay ? "surface--blurred" : ""]
        .filter(Boolean)
        .join(" ");

    return (
        <section className="panel panel--output">
            <div className="panel__header">
                <div>
                    <h2 className="panel__title">Output</h2>
                    <p className="panel__subtitle">Explanation and clauses will appear here.</p>
                </div>

                <button
                    onClick={onCopy}
                    disabled={!output}
                    className="btn btn--ghost"
                    type="button"
                >
                    Copy
                </button>
            </div>
            <div className="panel__body">
                <div className="output-panel__surface">
                    <div className={surfaceClasses}>
                        {status === "idle" && !output ? (
                            <div className="placeholder">
                                <p className="placeholder__title">Ready when you are.</p>
                                <p className="placeholder__text">
                                    Paste text or upload a file, then click <span className="placeholder__highlight">Explain</span>.
                                </p>
                                <div className="placeholder__list">
                                    <div className="chip">
                                        ✅ Clear input → action → output loop
                                    </div>
                                    <div className="chip">
                                        ✅ Works well on mobile & desktop
                                    </div>
                                    <div className="chip">
                                        ✅ Easy to swap mock → real API later
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <pre className="surface__pre">
                                {status === "loading" ? "Working on it…" : output}
                            </pre>
                        )}
                    </div>

                    {showOverlay ? (
                        <div className="output-panel__overlay" aria-live="polite">
                            <p className="output-panel__overlay-text">{overlayState?.text}</p>
                            {clampedProgress != null ? (
                                <div className="output-panel__overlay-progress" aria-hidden="true">
                                    <span
                                        className="output-panel__overlay-progress-bar"
                                        style={{ width: `${clampedProgress}%` }}
                                    ></span>
                                </div>
                            ) : null}
                            {clampedProgress != null ? (
                                <p className="output-panel__overlay-meta">{clampedProgress}%</p>
                            ) : null}
                        </div>
                    ) : null}
                </div>
            </div>
        </section>
    );
}

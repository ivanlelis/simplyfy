import "./AppShell.css";
import { Header } from "../components/Header/Header";
import { InputPanel } from "../components/InputPanel/InputPanel";
import { OutputPanel } from "../components/OutputPanel/OutputPanel";
import { useExplain } from "../hooks/useExplain";

export function AppShell() {
    const {
        fileInputRef,
        input,
        state,
        aiLoading,
        hasInput,
        setText,
        pickFile,
        setFile,
        reset,
        explain,
        copyOutput,
    } = useExplain();

    return (
        <div className="app-shell">
            <Header />

            <main className="app-shell__main">
                <div className="app-shell__container">
                    <div className="app-shell__grid">
                        <InputPanel
                            text={input.text}
                            source={input.source}
                            file={input.file}
                            state={state}
                            hasInput={hasInput}
                            fileInputRef={fileInputRef}
                            onTextChange={setText}
                            onPickFile={pickFile}
                            onRemoveFile={() => setFile(null)}
                            onExplain={explain}
                            onReset={reset}
                            error={state.error}
                        />

                        <OutputPanel state={state} aiLoading={aiLoading} onCopy={copyOutput} />
                    </div>
                </div>
                <footer className="app-shell__footer"></footer>
            </main>
        </div>
    );
}

import "./Header.css";

type HeaderProps = {
    appName?: string;
    subtitle?: string;
};

export function Header({
    appName = "Simplyfy",
    subtitle = "Contract explainer • Phase 1 UI skeleton",
}: HeaderProps) {
    return (
        <header className="app-header">
            <div className="app-header__inner">
                <div className="app-header__brand">
                    <div className="app-header__logo">
                        <span className="app-header__logo-text">S</span>
                    </div>
                    <div>
                        <h1 className="app-header__title">{appName}</h1>
                        <p className="app-header__subtitle">{subtitle}</p>
                    </div>
                </div>

                <div className="app-header__tip">
                    Tip: Avoid uploading sensitive docs until privacy + storage are finalized.
                </div>
            </div>
        </header>
    );
}

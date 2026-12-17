import Brand from "../../../shared/components/Brand";

export default function AuthLayout({ children }) {
  return (
    <div className="auth-page">
      <header className="auth-topbar">
        <Brand />
        <span className="topbar-note">A wallet built on clear accounting</span>
      </header>

      <main className="auth-layout">
        <section className="intro-panel">
          <div className="intro-content">
            <span className="intro-kicker">
              <span className="status-dot" />
              YOUR MONEY, IN BALANCE
            </span>
            <h1>
              Every rupee
              <br />
              has a <span>story.</span>
            </h1>
            <p className="intro-copy">
              A wallet designed around clear records, careful accounting, and
              confidence in every transaction.
            </p>
            <div className="principle-list">
              <div className="principle">
                <span className="principle-number">01</span>
                <span>One account, made for you</span>
                <span className="principle-check" aria-hidden="true">
                  ✓
                </span>
              </div>
              <div className="principle">
                <span className="principle-number">02</span>
                <span>Every movement leaves a record</span>
                <span className="principle-check" aria-hidden="true">
                  ✓
                </span>
              </div>
              <div className="principle">
                <span className="principle-number">03</span>
                <span>Built to keep balances honest</span>
                <span className="principle-check" aria-hidden="true">
                  ✓
                </span>
              </div>
            </div>
          </div>
          <div className="intro-foot">
            <span>PRIVATE BY DESIGN</span>
            <span>BUILT FOR CLARITY</span>
          </div>
          <div className="intro-orbit intro-orbit-one" />
          <div className="intro-orbit intro-orbit-two" />
          <div className="intro-glow" />
        </section>
        {children}
      </main>

      <footer className="page-footer">
        <span>DOUBLE LEDGER</span>
        <span>Wallet access, made simple.</span>
      </footer>
    </div>
  );
}

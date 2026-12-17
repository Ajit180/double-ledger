import { useEffect, useState } from "react";
import "./App.css";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api/v1";
const REFRESH_TOKEN_KEY = "wallet.refreshToken";
let sessionRestoreRequest;

async function apiRequest(path, { method = "GET", body, token } = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(payload?.error?.message || `Request failed (${response.status})`);
  }

  return payload.data;
}

function restoreSession(refreshToken) {
  if (!sessionRestoreRequest) {
    sessionRestoreRequest = apiRequest("/auth/refresh", {
      method: "POST",
      body: { refreshToken },
    }).finally(() => {
      sessionRestoreRequest = null;
    });
  }
  return sessionRestoreRequest;
}

function Brand() {
  return (
    <div className="brand">
      <span className="brand-mark" aria-hidden="true">
        d
      </span>
      <span>double</span>
      <span className="brand-light">ledger</span>
    </div>
  );
}

function App() {
  const [session, setSession] = useState(null);
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRestoring, setIsRestoring] = useState(() =>
    Boolean(sessionStorage.getItem(REFRESH_TOKEN_KEY)),
  );

  useEffect(() => {
    let active = true;
    const savedRefreshToken = sessionStorage.getItem(REFRESH_TOKEN_KEY);

    if (!savedRefreshToken) {
      return () => {
        active = false;
      };
    }

    restoreSession(savedRefreshToken)
      .then((data) => {
        if (!active) return;
        sessionStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
        setSession({ accessToken: data.accessToken, user: data.user });
      })
      .catch((error) => {
        sessionStorage.removeItem(REFRESH_TOKEN_KEY);
        if (active) {
          setNotice({
            type: "error",
            text: `Could not restore your session: ${error.message}`,
          });
        }
      })
      .finally(() => {
        if (active) setIsRestoring(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function changeMode(nextMode) {
    setMode(nextMode);
    setNotice(null);
    setPassword("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsLoading(true);
    setNotice(null);

    try {
      if (mode === "register") {
        const data = await apiRequest("/auth/register", {
          method: "POST",
          body: { name, email, password },
        });
        setMode("login");
        setName("");
        setPassword("");
        setNotice({
          type: "success",
          text: `Wallet created for ${data.user.name}. Sign in to continue.`,
        });
      } else {
        const data = await apiRequest("/auth/login", {
          method: "POST",
          body: { email, password },
        });
        sessionStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
        setSession({ accessToken: data.accessToken, user: data.user });
        setPassword("");
      }
    } catch (error) {
      setNotice({ type: "error", text: error.message });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleLogout() {
    setIsLoading(true);
    let logoutError;
    const refreshToken = sessionStorage.getItem(REFRESH_TOKEN_KEY);

    try {
      await apiRequest("/auth/logout", { method: "POST", token: session.accessToken });
    } catch (error) {
      logoutError = error;
      if (refreshToken) {
        try {
          const renewed = await apiRequest("/auth/refresh", {
            method: "POST",
            body: { refreshToken },
          });
          sessionStorage.setItem(REFRESH_TOKEN_KEY, renewed.refreshToken);
          await apiRequest("/auth/logout", {
            method: "POST",
            token: renewed.accessToken,
          });
          logoutError = null;
        } catch (refreshError) {
          logoutError = refreshError;
        }
      }
    } finally {
      sessionStorage.removeItem(REFRESH_TOKEN_KEY);
      setSession(null);
      setIsLoading(false);
      setNotice(
        logoutError
          ? {
              type: "error",
              text: "Signed out on this device, but the server could not revoke the session.",
            }
          : null,
      );
    }
  }

  if (isRestoring) {
    return (
      <main className="boot-screen" aria-live="polite">
        <span className="loader" />
        <p>Checking your secure session…</p>
      </main>
    );
  }

  if (session) {
    return (
      <div className="app-shell">
        <header className="topbar">
          <Brand />
          <div className="topbar-actions">
            <span className="signed-in">
              <span className="status-dot" />
              Signed in
            </span>
            <button
              className="button button-quiet"
              type="button"
              onClick={handleLogout}
              disabled={isLoading}
            >
              {isLoading ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </header>

        <main className="dashboard">
          {notice && <Notice notice={notice} />}
          <div className="dashboard-heading">
            <div>
              <p className="eyebrow">YOUR WALLET</p>
              <h1>Good to see you, {session.user.name.split(" ")[0]}.</h1>
              <p className="subheading">
                Your account is ready. Your money, clearly accounted for.
              </p>
            </div>
            <div className="avatar" aria-label={`Signed in as ${session.user.name}`}>
              {session.user.name.slice(0, 1).toUpperCase()}
            </div>
          </div>

          <section className="balance-card" aria-labelledby="balance-title">
            <div className="balance-card-copy">
              <span className="balance-label" id="balance-title">
                WALLET BALANCE
              </span>
              <p className="balance-pending">Balance view coming next</p>
              <p className="balance-detail">
                The wallet is created at registration. The balance API is not
                available yet.
              </p>
            </div>
            <div className="balance-symbol" aria-hidden="true">
              ₹
            </div>
            <div className="card-decoration card-decoration-one" />
            <div className="card-decoration card-decoration-two" />
          </section>

          <section className="account-panel">
            <div>
              <p className="eyebrow">ACCOUNT</p>
              <h2>You’re all set up</h2>
              <p className="account-description">
                Authentication is connected to the Wallet API. Balance,
                transfers, and transaction history will appear here as those
                endpoints are added.
              </p>
            </div>
            <div className="account-details">
              <div>
                <span>Name</span>
                <strong>{session.user.name}</strong>
              </div>
              <div>
                <span>Email</span>
                <strong>{session.user.email}</strong>
              </div>
              <div>
                <span>Access</span>
                <strong>{session.user.role}</strong>
              </div>
            </div>
          </section>
          <p className="connection-note">
            Connected to <code>{API_BASE_URL}</code>
          </p>
        </main>
      </div>
    );
  }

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

        <section className="form-panel">
          <div className="form-wrap">
            <div className="form-heading">
              <p className="eyebrow">{mode === "login" ? "WELCOME BACK" : "GET STARTED"}</p>
              <h2>{mode === "login" ? "Sign in to your wallet" : "Create your wallet"}</h2>
              <p>
                {mode === "login"
                  ? "Your financial home is right where you left it."
                  : "Create an account. Your wallet is set up automatically."}
              </p>
            </div>

            <div className="auth-tabs" role="tablist" aria-label="Account access">
              <button
                className={mode === "login" ? "auth-tab active" : "auth-tab"}
                id="login-tab"
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                onClick={() => changeMode("login")}
              >
                Sign in
              </button>
              <button
                className={mode === "register" ? "auth-tab active" : "auth-tab"}
                id="register-tab"
                type="button"
                role="tab"
                aria-selected={mode === "register"}
                onClick={() => changeMode("register")}
              >
                Create account
              </button>
            </div>

            {notice && <Notice notice={notice} />}

            <form className="auth-form" onSubmit={handleSubmit}>
              {mode === "register" && (
                <label className="field">
                  <span>Full name</span>
                  <input
                    autoComplete="name"
                    maxLength={100}
                    name="name"
                    onChange={(event) => setName(event.target.value)}
                    placeholder="e.g. Ravi Kumar"
                    required
                    value={name}
                  />
                </label>
              )}
              <label className="field">
                <span>Email address</span>
                <input
                  autoComplete="email"
                  name="email"
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  required
                  type="email"
                  value={email}
                />
              </label>
              <label className="field">
                <span>Password</span>
                <input
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  maxLength={72}
                  minLength={mode === "register" ? 8 : 1}
                  name="password"
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={mode === "register" ? "At least 8 characters" : "Enter your password"}
                  required
                  type="password"
                  value={password}
                />
                {mode === "register" && (
                  <small>Use 8 or more characters. Passwords are securely hashed.</small>
                )}
              </label>
              <button className="button button-primary submit-button" disabled={isLoading}>
                {isLoading
                  ? "Please wait…"
                  : mode === "login"
                    ? "Sign in"
                    : "Create my wallet"}
                {!isLoading && <span aria-hidden="true">→</span>}
              </button>
            </form>

            <div className="secure-note">
              <span className="secure-icon" aria-hidden="true">
                ◈
              </span>
              <span>Your credentials are protected with secure authentication.</span>
            </div>
          </div>
        </section>
      </main>
      <footer className="page-footer">
        <span>DOUBLE LEDGER</span>
        <span>Wallet access, made simple.</span>
      </footer>
    </div>
  );
}

function Notice({ notice }) {
  return (
    <p className={`notice notice-${notice.type}`} role="status">
      {notice.text}
    </p>
  );
}

export default App;

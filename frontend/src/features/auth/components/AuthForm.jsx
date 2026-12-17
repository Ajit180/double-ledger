import { Link } from "react-router-dom";
import Notice from "../../../shared/components/Notice";

export default function AuthForm({
  mode,
  isPending,
  error,
  notice,
  onSubmit,
}) {
  const isRegister = mode === "register";

  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    onSubmit({
      ...(isRegister ? { name: formData.get("name") } : {}),
      email: formData.get("email"),
      password: formData.get("password"),
    });
  }

  return (
    <section className="form-panel">
      <div className="form-wrap">
        <div className="form-heading">
          <p className="eyebrow">{isRegister ? "GET STARTED" : "WELCOME BACK"}</p>
          <h2>{isRegister ? "Create your wallet" : "Sign in to your wallet"}</h2>
          <p>
            {isRegister
              ? "Create an account. Your wallet is set up automatically."
              : "Your financial home is right where you left it."}
          </p>
        </div>

        <div className="auth-tabs" aria-label="Account access">
          <Link
            aria-current={!isRegister ? "page" : undefined}
            className={!isRegister ? "auth-tab active" : "auth-tab"}
            to="/login"
          >
            Sign in
          </Link>
          <Link
            aria-current={isRegister ? "page" : undefined}
            className={isRegister ? "auth-tab active" : "auth-tab"}
            to="/register"
          >
            Create account
          </Link>
        </div>

        <Notice notice={notice} />
        {error && <Notice notice={{ type: "error", text: error }} />}

        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegister && (
            <label className="field">
              <span>Full name</span>
              <input
                autoComplete="name"
                maxLength={100}
                name="name"
                placeholder="e.g. Ravi Kumar"
                required
              />
            </label>
          )}
          <label className="field">
            <span>Email address</span>
            <input
              autoComplete="email"
              name="email"
              placeholder="you@example.com"
              required
              type="email"
            />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              autoComplete={isRegister ? "new-password" : "current-password"}
              maxLength={72}
              minLength={isRegister ? 8 : 1}
              name="password"
              placeholder={isRegister ? "At least 8 characters" : "Enter your password"}
              required
              type="password"
            />
            {isRegister && (
              <small>Use 8 or more characters. Passwords are securely hashed.</small>
            )}
          </label>
          <button className="button button-primary submit-button" disabled={isPending}>
            {isPending
              ? "Please wait…"
              : isRegister
                ? "Create my wallet"
                : "Sign in"}
            {!isPending && <span aria-hidden="true">→</span>}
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
  );
}

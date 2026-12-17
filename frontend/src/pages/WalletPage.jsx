import { useNavigate } from "react-router-dom";
import Brand from "../shared/components/Brand";
import { useLogoutMutation } from "../features/auth/hooks/useAuthMutations";
import { useAuthStore } from "../features/auth/store/authStore";

export default function WalletPage() {
  const session = useAuthStore((state) => state.session);
  const logout = useLogoutMutation();
  const navigate = useNavigate();

  function handleLogout() {
    logout.mutate(session.accessToken, {
      onSuccess: (result) => {
        if (result.revoked) {
          navigate("/login", { replace: true });
        } else {
          navigate("/login", {
            replace: true,
            state: {
              notice: {
                type: "error",
                text: "Signed out on this device, but the server could not revoke the session.",
              },
            },
          });
        }
      },
    });
  }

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
            disabled={logout.isPending}
          >
            {logout.isPending ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </header>

      <main className="dashboard">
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
      </main>
    </div>
  );
}

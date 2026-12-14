import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { getCurrentUser, register, signIn, signOut, type AccountUser } from "../API/auth";
import "./Account.css";

export default function Account() {
  const dialog = useRef<HTMLDialogElement>(null);
  const fieldId = useId();
  const [user, setUser] = useState<AccountUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [logoutError, setLogoutError] = useState("");
  const isRegistering = mode === "register";

  // Restore the account from the server when the page is refreshed.
  useEffect(() => {
    const controller = new AbortController();

    getCurrentUser(controller.signal)
      .then((account) => {
        if (!controller.signal.aborted) setUser(account);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Unable to check your session.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setCheckingSession(false);
      });

    return () => controller.abort();
  }, []);

  function changeMode(nextMode: "login" | "register") {
    setMode(nextMode);
    setPassword("");
    setShowPassword(false);
    setError("");
    setNotice("");
  }

  function openDialog() {
    setMode("login");
    setNotice("");
    setPassword("");
    setShowPassword(false);
    dialog.current?.showModal();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");

    try {
      if (isRegistering) {
        await register(username.trim(), email.trim(), password);
        // Registration creates an account; signing in creates its session.
        setMode("login");
        setPassword("");
        setShowPassword(false);
        setNotice("Account created. You can sign in now.");
      } else {
        const account = await signIn(email.trim(), password);
        setUser(account);
        setLogoutError("");
        dialog.current?.close();
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    setLogoutError("");

    try {
      await signOut();
      setUser(null);
      setEmail("");
      setUsername("");
      setError("");
    } catch (cause) {
      setLogoutError(cause instanceof Error ? cause.message : "Unable to log out.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="account-controls">
      {user ? (
        <div className="account-profile">
          <span className="account-name" title={user.username}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="8" r="3.5" />
              <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
            </svg>
            <span>{user.username}</span>
          </span>
          <button className="account-logout" type="button" disabled={busy} onClick={logout}>
            {busy ? "Leaving…" : "Log out"}
          </button>
        </div>
      ) : (
        <button className="account-button" type="button" disabled={checkingSession} onClick={openDialog} aria-label="Sign in to Algo Academy">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="8" r="3.5" />
            <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
          </svg>
          <span className="account-button-label">{checkingSession ? "Checking…" : "Sign in"}</span>
        </button>
      )}
      {logoutError && <p className="account-error" role="alert">{logoutError}</p>}

      {/* The full-screen dialog keeps focus inside the form and supports Escape. */}
      <dialog
        className="auth-dialog"
        ref={dialog}
        aria-labelledby={`${fieldId}-title`}
        aria-describedby={`${fieldId}-intro`}
        onClose={() => { setPassword(""); setShowPassword(false); }}
      >
        <div className="auth-card">
          <span className="auth-emblem" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <circle cx="8" cy="8" r="4" />
              <path d="m11 11 9 9m-5-5 3-3m-1 5 3-3" />
            </svg>
          </span>
          <button className="auth-close" type="button" aria-label="Close account dialog" onClick={() => dialog.current?.close()}>×</button>
          <p className="auth-eyebrow">YOUR NEXT CHAPTER</p>
          <h1 id={`${fieldId}-title`}>{isRegistering ? "Begin your journey." : "Welcome back, explorer."}</h1>
          <p className="auth-intro" id={`${fieldId}-intro`}>
            {isRegistering ? "Create your Algo Academy account." : "Sign in and make yourself at home."}
          </p>

          <div className="auth-tabs" role="group" aria-label="Account action">
            <button type="button" aria-pressed={!isRegistering} disabled={busy} onClick={() => changeMode("login")}>Sign in</button>
            <button type="button" aria-pressed={isRegistering} disabled={busy} onClick={() => changeMode("register")}>Create account</button>
          </div>

          <form onSubmit={submit} aria-busy={busy}>
            <fieldset disabled={busy}>
              {isRegistering && (
                <div className="auth-field">
                  <label htmlFor={`${fieldId}-username`}>Username</label>
                  <input id={`${fieldId}-username`} name="username" autoComplete="nickname" placeholder="Your explorer name" required minLength={3} maxLength={50} value={username} onChange={(event) => setUsername(event.target.value)} />
                </div>
              )}
              <div className="auth-field">
                <label htmlFor={`${fieldId}-email`}>Email</label>
                <input id={`${fieldId}-email`} name="email" type="email" autoComplete={isRegistering ? "email" : "username"} placeholder="you@example.com" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} />
              </div>
              <div className="auth-field">
                <label htmlFor={`${fieldId}-password`}>Password</label>
                <div className="auth-password">
                  <input id={`${fieldId}-password`} name="password" type={showPassword ? "text" : "password"} autoComplete={isRegistering ? "new-password" : "current-password"} required minLength={isRegistering ? 15 : 1} maxLength={128} aria-describedby={isRegistering ? `${fieldId}-password-hint` : undefined} value={password} onChange={(event) => setPassword(event.target.value)} />
                  <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword((shown) => !shown)}>{showPassword ? "Hide" : "Show"}</button>
                </div>
                {isRegistering && <p className="auth-hint" id={`${fieldId}-password-hint`}>Use 15–128 characters.</p>}
              </div>
              {error && <p className="auth-message is-error" role="alert">{error}</p>}
              {notice && <p className="auth-message is-success" role="status">{notice}</p>}
              {/* Keep the glow outside the clipped gold button. */}
              <div className="auth-submit-frame">
                <button className="auth-submit" type="submit">
                  {busy ? (isRegistering ? "Creating account…" : "Signing in…") : (isRegistering ? "Create account" : "Continue your journey")}
                  {!busy && <span aria-hidden="true">→</span>}
                </button>
              </div>
            </fieldset>
          </form>
          <button className="auth-guest" type="button" onClick={() => dialog.current?.close()}>Continue as guest <span aria-hidden="true">↗</span></button>
          <p className="auth-footnote">Training and quests are open to everyone.</p>
        </div>
      </dialog>
    </div>
  );
}

import { useState } from "react";
import { loginUser, registerUser } from "./api";

export default function Login({ onLogin, onGuest }) {
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function submit(event) {
    event.preventDefault();
    const { username, email, password } = Object.fromEntries(
      new FormData(event.currentTarget),
    );
    setBusy(true);
    setMessage("");
    try {
      if (register) await registerUser(username, email, password);
      await loginUser(email, password);
      onLogin();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth-page">
      <div className="auth-stars" />
      <h1 className="auth-logo">
        L<span className="logo-three">3</span>PTARA
      </h1>
      <p className="auth-subtitle">THE DSA ARCHIPELAGO</p>
      <form className="auth-card" onSubmit={submit}>
        <h2>{register ? "Create your explorer" : "Welcome back"}</h2>
        <p className="auth-description">
          Explore four floating realms and master 80 DSA quests.
        </p>
        {register && (
          <label className="input-group">
            Explorer name
            <input name="username" required autoComplete="nickname" />
          </label>
        )}
        <label className="input-group">
          Email or login ID
          <input name="email" required autoComplete="username" />
        </label>
        <label className="input-group">
          Password
          <input
            name="password"
            type="password"
            required
            autoComplete={register ? "new-password" : "current-password"}
          />
        </label>
        <p role="status">{message}</p>
        <button className="auth-button" disabled={busy}>
          {busy ? "Connecting…" : register ? "Create account" : "Enter realms"}
        </button>
        <button
          type="button"
          className="guest-button"
          disabled={busy}
          onClick={onGuest}
        >
          Explore as guest
        </button>
        <div className="auth-switch">
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setRegister(!register);
              setMessage("");
            }}
          >
            {register ? "Back to login" : "Create account"}
          </button>
        </div>
      </form>
    </main>
  );
}

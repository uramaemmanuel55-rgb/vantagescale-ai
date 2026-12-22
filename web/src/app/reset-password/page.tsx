"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    async function init() {
      const code = new URLSearchParams(window.location.search).get("code");
      if (code) {
        await supabase.auth.exchangeCodeForSession(code).catch(() => null);
      }
      const { data } = await supabase.auth.getSession();
      if (!active) return;
      setReady(Boolean(data.session));
      setChecked(true);
    }

    init();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage("Password updated. Taking you to your dashboard...");
    setTimeout(() => {
      router.push("/dashboard");
      router.refresh();
    }, 1200);
  }

  if (!checked) {
    return (
      <main className="auth-wrap">
        <div className="auth-card">
          <p className="sub">Checking your link...</p>
        </div>
      </main>
    );
  }

  if (!ready) {
    return (
      <main className="auth-wrap">
        <div className="auth-card">
          <h1>Link not valid</h1>
          <p className="sub">
            This reset link is invalid or has expired. Please ask for a new one.
          </p>
          <p className="auth-alt">
            <Link href="/forgot-password">Send a new reset link</Link>
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="auth-wrap">
      <div className="auth-card">
        <h1>Choose a new password</h1>
        <p className="sub">Enter a new password for your account.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="password">New password</label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
          />

          <label htmlFor="confirm">Confirm new password</label>
          <input
            id="confirm"
            type="password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Type it again"
          />

          <button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save new password"}
          </button>
        </form>

        {error && <p className="auth-msg auth-error">{error}</p>}
        {message && <p className="auth-msg auth-ok">{message}</p>}
      </div>
    </main>
  );
}

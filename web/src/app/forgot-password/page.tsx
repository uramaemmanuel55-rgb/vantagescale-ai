"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }
    setMessage(
      "If that email has an account, a reset link is on its way. Check your inbox and your spam folder."
    );
  }

  return (
    <main className="auth-wrap">
      <div className="auth-card">
        <h1>Reset your password</h1>
        <p className="sub">
          Enter your email and we will send you a link to choose a new password.
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
          />

          <button type="submit" disabled={loading}>
            {loading ? "Sending..." : "Send reset link"}
          </button>
        </form>

        {error && <p className="auth-msg auth-error">{error}</p>}
        {message && <p className="auth-msg auth-ok">{message}</p>}

        <p className="auth-alt">
          Remembered it? <Link href="/login">Log in</Link>
        </p>
      </div>
    </main>
  );
}

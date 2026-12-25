"use client";
import Link from "next/link";
import { useState } from "react";

export default function Register() {
  const [msg, setMsg] = useState("");
  const [created, setCreated] = useState(false);

  return <section className="page-shell">
    <div className="page-heading" style={{ textAlign: "center" }}>
      <div className="eyebrow" style={{ justifyContent: "center" }}><span className="eyebrow-dot" /> GET STARTED WITH FLEETFLOW</div>
      <h1>Create your account.</h1>
      <p style={{ marginInline: "auto" }}>Join your delivery operation and stay in the loop from pickup to doorstep.</p>
    </div>
    <div className="box auth-card">
      {created ? <div className="empty-state">
        <h2 style={{ color: "var(--ink)", fontSize: 18 }}>You’re on your way.</h2>
        <p>Your customer account is ready. Log in to follow your deliveries.</p>
        <a className="btn btn-lime" href="/api/auth/signin?callbackUrl=/dashboard">Log in to FleetFlow <span aria-hidden="true">↗</span></a>
      </div> : <form onSubmit={async (event) => {
        event.preventDefault();
        const response = await fetch("/api/register", { method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))) });
        if (response.ok) {
          setCreated(true);
          setMsg("");
        } else {
          setMsg((await response.json()).error);
        }
      }}>
        <label><span className="field-label">Your name</span><input name="name" autoComplete="name" placeholder="Name" minLength={2} required className="field" /></label>
        <label><span className="field-label">Email address</span><input name="email" type="email" autoComplete="email" placeholder="you@example.com" required className="field" /></label>
        <label><span className="field-label">Password</span><input name="password" type="password" autoComplete="new-password" placeholder="At least 8 characters" minLength={8} maxLength={72} required className="field" /></label>
        <button className="btn btn-lime" type="submit">Create account <span aria-hidden="true">↗</span></button>
        <p className="notice" role="status">{msg}</p>
        <p className="auth-footnote">Already have an account? <Link href="/api/auth/signin?callbackUrl=/dashboard" className="text-link">Log in</Link></p>
      </form>}
    </div>
  </section>;
}

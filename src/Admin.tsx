import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import "./admin.css";

type Section = "overview" | "messages" | "services" | "settings";

export default function Admin() {
  const [section, setSection] = useState<Section>("overview");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function loadSession() {
    try {
      const response = await fetch("/api/admin/session", { credentials: "same-origin" });
      if (response.ok) {
        const data = await response.json();
        setSignedIn(Boolean(data.authenticated));
        if (data.settings?.contact_email) setContactEmail(data.settings.contact_email);
      }
    } catch {
      setNotice("Admin service is not connected yet. Complete the secure server setup to enable sign-in.");
    } finally {
      setChecking(false);
    }
  }

  useEffect(() => { void loadSession(); }, []);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Sign-in failed.");
      setSignedIn(true);
      setPassword("");
      setNotice("You are signed in.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ contact_email: contactEmail }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save settings.");
      setNotice("Contact settings saved.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to save settings.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    try {
      await fetch("/api/admin/logout", { method: "POST", credentials: "same-origin" });
    } finally {
      setSignedIn(false);
      setBusy(false);
      setSection("overview");
    }
  }

  if (checking) return <div className="admin-loading">Loading secure admin…</div>;

  if (!signedIn) {
    return (
      <main className="admin-login-wrap">
        <a className="admin-back" href="/">← Back to website</a>
        <form className="admin-login-card" onSubmit={signIn}>
          <div className="admin-logo">B<span>·</span></div>
          <p className="admin-eyebrow">BRANDCARER OWNER ACCESS</p>
          <h1>Welcome back.</h1>
          <p className="admin-muted">Sign in to manage your website and customer enquiries.</p>
          <label>Email address<input type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} /></label>
          <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
          <button disabled={busy}>{busy ? "Signing in…" : "Sign in securely ↗"}</button>
          {notice && <p className="admin-notice" role="status">{notice}</p>}
          <small>Owner account only · Protected sign-in</small>
        </form>
      </main>
    );
  }

  const nav: { id: Section; label: string; icon: string }[] = [
    { id: "overview", label: "Overview", icon: "⌂" },
    { id: "messages", label: "Messages & leads", icon: "✉" },
    { id: "services", label: "Services", icon: "✳" },
    { id: "settings", label: "Website settings", icon: "⚙" },
  ];

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/"><span>B·</span> brandcarer</a>
        <p className="admin-side-label">WORKSPACE</p>
        {nav.map(item => <button key={item.id} className={section === item.id ? "active" : ""} onClick={() => setSection(item.id)}><span>{item.icon}</span>{item.label}</button>)}
        <div className="admin-side-bottom"><span className="admin-status-dot" /> Owner workspace <button onClick={signOut}>Sign out ↗</button></div>
      </aside>
      <section className="admin-main">
        <header className="admin-topbar"><div><span>BRANDCARER</span><h1>{nav.find(item => item.id === section)?.label}</h1></div><a href="/" target="_blank" rel="noreferrer">View website ↗</a></header>
        {section === "overview" && <div className="admin-content"><div className="admin-welcome"><p className="admin-eyebrow">YOUR CONTROL CENTRE</p><h2>Good to have you here.</h2><p>Manage your BrandCarer website from one secure place.</p></div><div className="admin-stat-grid"><article><span>INBOX</span><strong>—</strong><small>Customer messages</small></article><article><span>SERVICES</span><strong>3</strong><small>Currently displayed</small></article><article><span>CONTACT EMAIL</span><strong>{contactEmail ? "Set" : "Not set"}</strong><small>Configure in settings</small></article></div><div className="admin-panel-note"><strong>Next step</strong><p>Connect the secure database to activate message storage, service editing and website settings.</p></div></div>}
        {section === "messages" && <div className="admin-content"><div className="admin-empty"><span>✉</span><h2>Your enquiries will appear here.</h2><p>Once the contact form and database are connected, you can read and manage customer messages here.</p></div></div>}
        {section === "services" && <div className="admin-content"><div className="admin-empty"><span>✳</span><h2>Manage your services.</h2><p>Service editing will be enabled after the database connection is complete.</p><p className="admin-service-list">01 · BrandCarer Creative<br/>02 · BrandCarer Motion<br/>03 · BrandCarer Intelligence</p></div></div>}
        {section === "settings" && <div className="admin-content"><form className="admin-settings-card" onSubmit={saveSettings}><p className="admin-eyebrow">CONTACT DETAILS</p><h2>Where should enquiries go?</h2><p className="admin-muted">Add your business email whenever you are ready. You can change it later.</p><label>Business contact email<input type="email" placeholder="you@example.com" value={contactEmail} onChange={e => setContactEmail(e.target.value)} /></label><button disabled={busy}>{busy ? "Saving…" : "Save settings"}</button>{notice && <p className="admin-notice" role="status">{notice}</p>}</form></div>}
      </section>
    </main>
  );
}

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import "./admin.css";

type Section = "overview" | "messages" | "services" | "settings";
type Lead = {id:string;name:string;email:string;company?:string|null;service?:string|null;message:string;status:string;created_at:string};
type Service = {id:string;title:string;description:string;active:number;sort_order:number};
type Settings = {
  business_name: string; tagline: string; business_description: string; location: string;
  contact_email: string; phone: string; whatsapp_url: string;
  facebook_url: string; instagram_url: string; linkedin_url: string; tiktok_url: string; youtube_url: string;
  business_days: string; business_hours: string; timezone: string;
  seo_title: string; seo_description: string; footer_text: string; primary_cta: string;
};
const defaults: Settings = {
  business_name: "BrandCarer", tagline: "We Care. You Grow.",
  business_description: "Creative & AI-Powered Digital Growth Studio.",
  location: "", contact_email: "", phone: "", whatsapp_url: "",
  facebook_url: "", instagram_url: "", linkedin_url: "", tiktok_url: "", youtube_url: "",
  business_days: "Monday–Friday", business_hours: "09:00–18:00", timezone: "Asia/Dhaka",
  seo_title: "BrandCarer | Creative & AI-Powered Digital Growth Studio",
  seo_description: "Grow your brand with social media design, UGC video ads and AI-powered chatbot automation.",
  footer_text: "© BrandCarer. All rights reserved.", primary_cta: "Let's grow together"
};
const fields: { key: keyof Settings; label: string; type?: string; placeholder?: string; wide?: boolean }[] = [
  {key:"business_name",label:"Agency / business name",placeholder:"BrandCarer"},
  {key:"tagline",label:"Tagline",placeholder:"We Care. You Grow."},
  {key:"business_description",label:"Short business description",wide:true,placeholder:"Creative & AI-Powered Digital Growth Studio."},
  {key:"location",label:"Business location",placeholder:"City, Country"},
  {key:"contact_email",label:"Business contact email",type:"email",placeholder:"you@example.com"},
  {key:"phone",label:"Business phone",type:"tel",placeholder:"+880..."},
  {key:"whatsapp_url",label:"WhatsApp link",type:"url",placeholder:"https://wa.me/..."},
  {key:"facebook_url",label:"Facebook page URL",type:"url",placeholder:"https://facebook.com/..."},
  {key:"instagram_url",label:"Instagram URL",type:"url",placeholder:"https://instagram.com/..."},
  {key:"linkedin_url",label:"LinkedIn URL",type:"url",placeholder:"https://linkedin.com/company/..."},
  {key:"tiktok_url",label:"TikTok URL",type:"url",placeholder:"https://tiktok.com/@..."},
  {key:"youtube_url",label:"YouTube URL",type:"url",placeholder:"https://youtube.com/@..."},
  {key:"business_days",label:"Working days",placeholder:"Monday–Friday"},
  {key:"business_hours",label:"Working hours",placeholder:"09:00–18:00"},
  {key:"timezone",label:"Time zone",placeholder:"Asia/Dhaka"},
  {key:"seo_title",label:"SEO page title",wide:true,placeholder:"BrandCarer | Digital Growth Studio"},
  {key:"seo_description",label:"SEO meta description",wide:true,placeholder:"Describe your agency in search results."},
  {key:"primary_cta",label:"Main call-to-action text",placeholder:"Let's grow together"},
  {key:"footer_text",label:"Footer text",wide:true,placeholder:"© BrandCarer. All rights reserved."}
];

export default function Admin() {
  const [section, setSection] = useState<Section>("overview");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [settings, setSettings] = useState<Settings>(defaults);
  const [signedIn, setSignedIn] = useState(false);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [services, setServices] = useState<Service[]>([]);
  const [serviceForm, setServiceForm] = useState({id:"",title:"",description:"",active:true});
  const [editingService, setEditingService] = useState(false);
  const [servicesLoading, setServicesLoading] = useState(false);

  async function loadSession() {
    try {
      const response = await fetch("/api/admin/session", { credentials: "same-origin" });
      if (response.ok) {
        const data = await response.json();
        setSignedIn(Boolean(data.authenticated));
        if (data.settings) setSettings({...defaults, ...data.settings});
      }
    } catch {
      setNotice("Admin service is not connected yet. Complete the secure server setup to enable sign-in.");
    } finally { setChecking(false); }
  }
  useEffect(() => { void loadSession(); }, []);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setNotice("");
    try {
      const response = await fetch("/api/admin/login", {method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({email,password})});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Sign-in failed.");
      setSignedIn(true); setPassword(""); setNotice("You are signed in."); await loadSession();
    } catch (error) { setNotice(error instanceof Error ? error.message : "Unable to sign in."); }
    finally { setBusy(false); }
  }
  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setNotice("");
    try {
      const response = await fetch("/api/admin/settings", {method:"PUT",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify(settings)});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save settings.");
      setNotice("Website settings saved successfully.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Unable to save settings."); }
    finally { setBusy(false); }
  }
  async function loadLeads() {
    setLeadsLoading(true);
    try {
      const response = await fetch("/api/admin/leads", {credentials:"same-origin"});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load enquiries.");
      setLeads(Array.isArray(data.leads) ? data.leads : []);
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not load enquiries."); }
    finally { setLeadsLoading(false); }
  }
  async function updateLeadStatus(id:string,status:string) {
    setNotice("");
    try {
      const response = await fetch(`/api/admin/leads/${encodeURIComponent(id)}`, {method:"PATCH",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({status})});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not update lead.");
      setLeads(current=>current.map(lead=>lead.id===id?{...lead,status}:lead));
      setNotice("Lead status updated.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not update lead."); }
  }
  useEffect(() => { if (signedIn && section==="messages") void loadLeads(); if (signedIn && section==="services") void loadServices(); }, [signedIn,section]);

  async function loadServices() { setServicesLoading(true); try { const response=await fetch("/api/admin/services",{credentials:"same-origin"}); const data=await response.json(); if(!response.ok) throw new Error(data.error||"Could not load services."); setServices(Array.isArray(data.services)?data.services:[]); } catch(error) { setNotice(error instanceof Error?error.message:"Could not load services."); } finally { setServicesLoading(false); } }
  async function saveService(event:FormEvent<HTMLFormElement>) { event.preventDefault(); setBusy(true); setNotice(""); try { const response=await fetch(editingService?`/api/admin/services/${encodeURIComponent(serviceForm.id)}`:"/api/admin/services",{method:editingService?"PUT":"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify(serviceForm)}); const data=await response.json(); if(!response.ok) throw new Error(data.error||"Could not save service."); setServiceForm({id:"",title:"",description:"",active:true}); setEditingService(false); await loadServices(); setNotice("Service saved successfully."); } catch(error) { setNotice(error instanceof Error?error.message:"Could not save service."); } finally { setBusy(false); } }
  async function deleteService(id:string) { if(!window.confirm("Delete this service? This cannot be undone.")) return; setNotice(""); try { const response=await fetch(`/api/admin/services/${encodeURIComponent(id)}`,{method:"DELETE",credentials:"same-origin"}); const data=await response.json(); if(!response.ok) throw new Error(data.error||"Could not delete service."); setServices(items=>items.filter(item=>item.id!==id)); setNotice("Service deleted."); } catch(error) { setNotice(error instanceof Error?error.message:"Could not delete service."); } }
  async function signOut() {
    setBusy(true);
    try { await fetch("/api/admin/logout", {method:"POST",credentials:"same-origin"}); }
    finally { setSignedIn(false); setBusy(false); setSection("overview"); }
  }
  if (checking) return <div className="admin-loading">Loading secure admin…</div>;
  if (!signedIn) return <main className="admin-login-wrap"><a className="admin-back" href="/">← Back to website</a><form className="admin-login-card" onSubmit={signIn}><div className="admin-logo">B<span>·</span></div><p className="admin-eyebrow">BRANDCARER OWNER ACCESS</p><h1>Welcome back.</h1><p className="admin-muted">Sign in to manage your website and customer enquiries.</p><label>Email address<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} /></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} /></label><button disabled={busy}>{busy?"Signing in…":"Sign in securely ↗"}</button>{notice&&<p className="admin-notice" role="status">{notice}</p>}<small>Owner account only · Protected sign-in</small></form></main>;

  const nav: {id:Section;label:string;icon:string}[] = [{id:"overview",label:"Overview",icon:"⌂"},{id:"messages",label:"Messages & leads",icon:"✉"},{id:"services",label:"Services",icon:"✳"},{id:"settings",label:"Website settings",icon:"⚙"}];
  return <main className="admin-shell"><aside className="admin-sidebar"><a className="admin-brand" href="/"><span>B·</span> brandcarer</a><p className="admin-side-label">WORKSPACE</p>{nav.map(item=><button key={item.id} className={section===item.id?"active":""} onClick={()=>setSection(item.id)}><span>{item.icon}</span>{item.label}</button>)}<div className="admin-side-bottom"><span className="admin-status-dot"/> Owner workspace <button onClick={signOut}>Sign out ↗</button></div></aside>
  <section className="admin-main"><header className="admin-topbar"><div><span>BRANDCARER</span><h1>{nav.find(item=>item.id===section)?.label}</h1></div><a href="/" target="_blank" rel="noreferrer">View website ↗</a></header>
  {section==="overview"&&<div className="admin-content"><div className="admin-welcome"><p className="admin-eyebrow">YOUR CONTROL CENTRE</p><h2>Good to have you here.</h2><p>Manage your BrandCarer website from one secure place.</p></div><div className="admin-stat-grid"><article><span>INBOX</span><strong>—</strong><small>Customer messages</small></article><article><span>SERVICES</span><strong>3</strong><small>Currently displayed</small></article><article><span>CONTACT EMAIL</span><strong>{settings.contact_email?"Set":"Not set"}</strong><small>Configure in settings</small></article></div><div className="admin-panel-note"><strong>Website setup</strong><p>Complete your business profile, contact channels, social links and SEO details in Website settings.</p></div></div>}
  {section==="messages"&&<div className="admin-content admin-leads-content"><div className="leads-toolbar"><div><p className="admin-eyebrow">CUSTOMER PIPELINE</p><h2>Enquiries & leads</h2><p className="admin-muted">Review incoming project requests and update their progress.</p></div><button onClick={()=>void loadLeads()} disabled={leadsLoading}>{leadsLoading?"Refreshing…":"Refresh inbox ↻"}</button></div>
  {notice&&<p className="admin-notice" role="status">{notice}</p>}
  {leadsLoading?<div className="admin-empty"><p>Loading enquiries…</p></div>:leads.length===0?<div className="admin-empty"><span>✉</span><h2>No enquiries yet.</h2><p>When a visitor submits the public project enquiry form, it will appear here.</p><a href="/#contact" target="_blank" rel="noreferrer">View public enquiry form ↗</a></div>:
  <div className="lead-list">{leads.map(lead=><article className="lead-card" key={lead.id}><div className="lead-card-head"><div><h3>{lead.name}</h3><a href={`mailto:${lead.email}`}>{lead.email}</a>{lead.company&&<span>{lead.company}</span>}</div><label>STATUS<select value={lead.status} onChange={e=>void updateLeadStatus(lead.id,e.target.value)}><option value="new">New</option><option value="contacted">Contacted</option><option value="qualified">Qualified</option><option value="converted">Converted</option></select></label></div><div className="lead-meta"><span>{lead.service||"Service not specified"}</span><span>{new Date(lead.created_at.replace(" ","T")+"Z").toLocaleString()}</span></div><p className="lead-message">{lead.message}</p></article>)}</div>}</div>}
  {section==="services"&&<div className="admin-content admin-services-content"><div className="leads-toolbar"><div><p className="admin-eyebrow">PUBLIC WEBSITE CONTENT</p><h2>Manage your services</h2><p className="admin-muted">Add, edit, publish or hide the services shown on your website.</p></div><button onClick={()=>{setServiceForm({id:"",title:"",description:"",active:true});setEditingService(false);}}>+ New service</button></div>{notice&&<p className="admin-notice" role="status">{notice}</p>}<form className="service-editor" onSubmit={saveService}><div className="service-editor-head"><h3>{editingService?"Edit service":"Add a service"}</h3><span>{editingService?"UPDATE DETAILS":"NEW SERVICE"}</span></div><div className="settings-grid"><label>Service name<input required maxLength={100} value={serviceForm.title} onChange={e=>setServiceForm(s=>({...s,title:e.target.value}))} placeholder="e.g. BrandCarer Strategy"/></label><label>Short description<input required maxLength={300} value={serviceForm.description} onChange={e=>setServiceForm(s=>({...s,description:e.target.value}))} placeholder="What does this service include?"/></label></div><label className="service-active"><input type="checkbox" checked={serviceForm.active} onChange={e=>setServiceForm(s=>({...s,active:e.target.checked}))}/> Visible on public website</label><div className="service-editor-actions"><button disabled={busy}>{busy?"Saving…":editingService?"Save changes":"Add service"}</button>{editingService&&<button type="button" className="service-cancel" onClick={()=>{setEditingService(false);setServiceForm({id:"",title:"",description:"",active:true});}}>Cancel</button>}</div></form>{servicesLoading?<div className="admin-empty"><p>Loading services…</p></div>:<div className="managed-service-list">{services.map((service,index)=><article className="managed-service" key={service.id}><div className="managed-service-number">{String(index+1).padStart(2,"0")}</div><div className="managed-service-copy"><h3>{service.title}</h3><p>{service.description}</p></div><span className={service.active?"service-state is-active":"service-state"}>{service.active?"Published":"Hidden"}</span><div className="managed-service-actions"><button onClick={()=>{setServiceForm({id:service.id,title:service.title,description:service.description,active:Boolean(service.active)});setEditingService(true);}}>Edit</button><button onClick={()=>void deleteService(service.id)}>Delete</button></div></article>)}</div>}</div>}
  {section==="settings"&&<div className="admin-content"><form className="admin-settings-card admin-settings-wide" onSubmit={saveSettings}><p className="admin-eyebrow">AGENCY CONFIGURATION</p><h2>Website settings</h2><p className="admin-muted">Configure your agency details and how customers find and contact BrandCarer. Optional fields can stay blank until ready.</p>
  <div className="settings-section"><h3>01 · Business profile</h3><p>How your agency is presented.</p><div className="settings-grid">{fields.slice(0,4).map(f=><label className={f.wide?"field-wide":""} key={f.key}>{f.label}<input type={f.type||"text"} placeholder={f.placeholder} value={settings[f.key]} onChange={e=>setSettings(s=>({...s,[f.key]:e.target.value}))}/></label>)}</div></div>
  <div className="settings-section"><h3>02 · Contact details</h3><p>Where prospective clients can reach you.</p><div className="settings-grid">{fields.slice(4,7).map(f=><label key={f.key}>{f.label}<input type={f.type||"text"} placeholder={f.placeholder} value={settings[f.key]} onChange={e=>setSettings(s=>({...s,[f.key]:e.target.value}))}/></label>)}</div></div>
  <div className="settings-section"><h3>03 · Social media links</h3><p>Only add official public profile URLs.</p><div className="settings-grid">{fields.slice(7,12).map(f=><label key={f.key}>{f.label}<input type={f.type||"text"} placeholder={f.placeholder} value={settings[f.key]} onChange={e=>setSettings(s=>({...s,[f.key]:e.target.value}))}/></label>)}</div></div>
  <div className="settings-section"><h3>04 · Business hours</h3><p>Help clients understand when your team is available.</p><div className="settings-grid">{fields.slice(12,15).map(f=><label key={f.key}>{f.label}<input type="text" placeholder={f.placeholder} value={settings[f.key]} onChange={e=>setSettings(s=>({...s,[f.key]:e.target.value}))}/></label>)}</div></div>
  <div className="settings-section"><h3>05 · Search engine optimisation</h3><p>These fields describe your website in search results.</p><div className="settings-grid">{fields.slice(15,17).map(f=><label className="field-wide" key={f.key}>{f.label}<textarea rows={3} placeholder={f.placeholder} value={settings[f.key]} onChange={e=>setSettings(s=>({...s,[f.key]:e.target.value}))}/></label>)}</div></div>
  <div className="settings-section"><h3>06 · Website footer & action</h3><p>Small details shown around the website.</p><div className="settings-grid">{fields.slice(17).map(f=><label className={f.wide?"field-wide":""} key={f.key}>{f.label}<input type="text" placeholder={f.placeholder} value={settings[f.key]} onChange={e=>setSettings(s=>({...s,[f.key]:e.target.value}))}/></label>)}</div></div>
  <button disabled={busy}>{busy?"Saving…":"Save all website settings"}</button>{notice&&<p className="admin-notice" role="status">{notice}</p>}</form></div>}
  </section></main>;
}

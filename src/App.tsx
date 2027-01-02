import { useEffect, useState } from "react";
import type { FormEvent } from "react";

type SiteSettings = {
  business_name?: string;
  tagline?: string;
  business_description?: string;
  location?: string;
  contact_email?: string;
  phone?: string;
  whatsapp_url?: string;
  facebook_url?: string;
  instagram_url?: string;
  linkedin_url?: string;
  tiktok_url?: string;
  youtube_url?: string;
  business_days?: string;
  business_hours?: string;
  timezone?: string;
  seo_title?: string;
  seo_description?: string;
  footer_text?: string;
  primary_cta?: string;
};

const defaults: SiteSettings = {
  business_name: "BrandCarer",
  tagline: "We Care. You Grow.",
  business_description: "A creative and AI-powered digital marketing agency helping businesses grow through social media design, UGC video ads, and intelligent automation.",
  primary_cta: "Start Your Growth",
};

const defaultServices = [
  {
    number: "01",
    name: "Creative",
    title: "Social media that makes people stop.",
    description: "Scroll-stopping social posts and content systems that help your brand show up consistently.",
    tags: ["Social media design", "Content creation", "Brand visuals"],
  },
  {
    number: "02",
    name: "Motion",
    title: "Video ads built to move audiences.",
    description: "Engaging short-form video and UGC-style ad creative designed around your message.",
    tags: ["UGC-style ads", "Short-form video", "Ad creatives"],
  },
  {
    number: "03",
    name: "Intelligence",
    title: "Smarter conversations. Better support.",
    description: "Helpful AI chat experiences and automated replies that keep customer conversations moving.",
    tags: ["AI chatbots", "Automated replies", "Lead capture"],
  },
];

const socialLinks: { key: keyof SiteSettings; label: string }[] = [
  { key: "facebook_url", label: "Facebook" },
  { key: "instagram_url", label: "Instagram" },
  { key: "linkedin_url", label: "LinkedIn" },
  { key: "tiktok_url", label: "TikTok" },
  { key: "youtube_url", label: "YouTube" },
];

function externalUrl(value?: string): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

function App() {
  const [settings, setSettings] = useState<SiteSettings>(defaults);
  const [services, setServices] = useState(defaultServices);
  const [enquiry, setEnquiry] = useState({name:"",email:"",company:"",service:"",message:"",website:""});
  const [sending, setSending] = useState(false);
  const [enquiryNotice, setEnquiryNotice] = useState("");
  const [enquirySuccess, setEnquirySuccess] = useState(false);

  async function submitEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSending(true); setEnquiryNotice(""); setEnquirySuccess(false);
    try {
      const response = await fetch("/api/leads", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(enquiry)});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not send your enquiry.");
      setEnquirySuccess(true); setEnquiryNotice("Thank you. Your enquiry has been sent successfully.");
      setEnquiry({name:"",email:"",company:"",service:"",message:"",website:""});
    } catch (error) { setEnquiryNotice(error instanceof Error ? error.message : "Please try again."); }
    finally { setSending(false); }
  }

  useEffect(() => { let active=true; fetch("/api/services").then(r=>{if(!r.ok)throw new Error("Services unavailable");return r.json() as Promise<{services?:{id:string;title:string;description:string}[]}>;}).then(data=>{if(active&&Array.isArray(data.services)&&data.services.length){setServices(data.services.map((item,index)=>({number:String(index+1).padStart(2,"0"),name:item.title.replace(/^BrandCarer\\s*/i,""),title:item.description,description:`Discover how ${item.title} can help your brand move forward.`,tags:/creative/i.test(item.title)?["Image posts","Carousel posts","Ad creatives","Captions & copy","Story designs"]: /motion/i.test(item.title)?["UGC-style video ads","Product promo videos","Reels & Shorts","Video editing","Testimonial-style videos"]: /intelligence/i.test(item.title)?["AI chatbots","Instant auto-replies","FAQ automation","Lead capture","Customer support"]:[]})));}}).catch(()=>{});return()=>{active=false;};}, []);

  useEffect(() => {
    let active = true;
    fetch("/api/site-settings")
      .then((response) => {
        if (!response.ok) throw new Error("Settings unavailable");
        return response.json() as Promise<{ settings?: SiteSettings }>;
      })
      .then((data) => {
        if (active && data.settings) setSettings({ ...defaults, ...data.settings });
      })
      .catch(() => {
        // Keep the built-in public content visible if the settings API is temporarily unavailable.
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const title = settings.seo_title?.trim() || `${settings.business_name || "BrandCarer"} — ${settings.tagline || "We Care. You Grow."}`;
    const description = settings.seo_description?.trim() || settings.business_description || defaults.business_description!;
    document.title = title;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", description);
  }, [settings]);

  const name = settings.business_name?.trim() || "BrandCarer";
  const tagline = settings.tagline?.trim() || defaults.tagline!;
  const description = settings.business_description?.trim() || defaults.business_description!;
  const email = settings.contact_email?.trim();
  const phone = settings.phone?.trim();
  const whatsapp = externalUrl(settings.whatsapp_url);
  const contactHref = whatsapp || (email ? `mailto:${email}` : "#contact");
  const cta = settings.primary_cta?.trim() || defaults.primary_cta!;

  return (
    <main>
      <nav className="nav shell">
        <a className="brand" href="#" aria-label={`${name} home`}>
          <span className="brand-mark">B<span>·</span></span>
          <span>{name.toLowerCase()}</span>
        </a>
        <div className="nav-links">
          <a href="#services">Services</a>
          <a href="#about">About</a>
          <a className="nav-cta" href="#contact">{cta} <span>↗</span></a>
        </div>
      </nav>

      <section className="hero shell">
        <div className="hero-copy">
          <div className="eyebrow"><span className="pulse" /> CREATIVE & AI-POWERED DIGITAL GROWTH</div>
          <h1>Good ideas.<br /><span>Greater growth.</span></h1>
          <p className="hero-text">{description}</p>
          <div className="hero-actions">
            <a className="button button-primary" href={contactHref}>{cta} <span>↗</span></a>
            <a className="text-link" href="#services">Explore services <span>↓</span></a>
          </div>
          <div className="hero-note"><span className="note-line" /> {tagline}</div>
        </div>
        <div className="hero-art" aria-label={`Abstract ${name} growth illustration`}>
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="orbit orbit-three" />
          <div className="art-core"><span>B</span><i>✳</i></div>
          <div className="float-card card-top"><span className="mini-dot" /> Creative thinking</div>
          <div className="float-card card-bottom"><strong>∞</strong><span>Room to grow</span></div>
          <div className="art-caption">IDEAS INTO IMPACT <span>✦</span></div>
        </div>
        <div className="hero-bottom"><span>INDEPENDENT DIGITAL STUDIO</span><span>BUILT FOR WHAT’S NEXT ↘</span></div>
      </section>

      <section className="intro shell" id="about">
        <p className="section-kicker">A LITTLE ABOUT US</p>
        <div>
          <h2>We care about the details.<br /><span>You grow beyond them.</span></h2>
          <p className="intro-text">{description}</p>
          {settings.location?.trim() && <p className="business-location">{settings.location}</p>}
        </div>
      </section>

      <section className="services-section" id="services">
        <div className="shell">
          <div className="section-heading">
            <div><p className="section-kicker">WHAT WE DO</p><h2>Three ways to<br />move your brand forward.</h2></div>
            <p>One connected approach to making your brand more visible, engaging and ready to grow.</p>
          </div>
          <div className="service-grid">
            {services.map((service) => (
              <article className="service-card" key={service.number}>
                <div className="service-top"><span>{service.number} / SERVICE</span><span className="service-arrow">↗</span></div>
                <h3>{name}<br /><span>{service.name}</span></h3>
                <h4>{service.title}</h4>
                <p>{service.description}</p>
                <div className="tags">{service.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="contact shell" id="contact">
        <p className="section-kicker">HAVE A PROJECT IN MIND?</p>
        <h2>Let’s make<br /><span>something matter.</span></h2>
        <p>Tell us where you want to go. We’ll help you think through the next step.</p>
        <form className="enquiry-form" onSubmit={submitEnquiry}>
          <div className="enquiry-form-heading"><div><span className="enquiry-step">01 / START A CONVERSATION</span><h3>Tell us about your project</h3><p>A few details will help us understand what you’re looking to achieve.</p></div><span className="enquiry-spark">✳</span></div>
          <div className="enquiry-grid">
            <label>Your name *<input required minLength={2} maxLength={100} value={enquiry.name} onChange={e=>setEnquiry(v=>({...v,name:e.target.value}))} placeholder="Your full name" /></label>
            <label>Email address *<input required type="email" maxLength={254} value={enquiry.email} onChange={e=>setEnquiry(v=>({...v,email:e.target.value}))} placeholder="you@example.com" /></label>
            <label>Company (optional)<input maxLength={120} value={enquiry.company} onChange={e=>setEnquiry(v=>({...v,company:e.target.value}))} placeholder="Your business name" /></label>
            <label>What do you need?<select value={enquiry.service} onChange={e=>setEnquiry(v=>({...v,service:e.target.value}))}><option value="">Choose a service</option><option>Social Media Design & Content</option><option>UGC & Video Ads</option><option>AI Chatbot & Automation</option><option>Not sure yet</option></select></label>
            <label className="enquiry-wide">Tell us about your project *<textarea required minLength={10} maxLength={3000} rows={5} value={enquiry.message} onChange={e=>setEnquiry(v=>({...v,message:e.target.value}))} placeholder="Share your goals, project details or questions…" /></label>
            <label className="enquiry-honeypot" aria-hidden="true">Leave this field empty<input tabIndex={-1} autoComplete="off" value={enquiry.website} onChange={e=>setEnquiry(v=>({...v,website:e.target.value}))} /></label>
          </div>
          <button className="button button-primary enquiry-submit" disabled={sending}>{sending?"Sending…":"Send project enquiry"} <span>↗</span></button>
          {enquiryNotice && <p className={enquirySuccess?"enquiry-success":"enquiry-error"} role="status">{enquiryNotice}</p>}
        </form>
        <div className="contact-details">
          {email && <a href={`mailto:${email}`}>{email}</a>}
          {phone && <a href={`tel:${phone.replace(/[^+\d]/g, "")}`}>{phone}</a>}
          {whatsapp && <a href={whatsapp} target="_blank" rel="noreferrer">Chat on WhatsApp ↗</a>}
          {settings.location?.trim() && <span>{settings.location}</span>}
        </div>
        {(settings.business_days?.trim() || settings.business_hours?.trim() || settings.timezone?.trim()) && (
          <div className="business-hours"><span>{settings.business_days}</span><span>{settings.business_hours}</span><span>{settings.timezone}</span></div>
        )}
        <div className="social-links">
          {socialLinks.map(({ key, label }) => { const href = externalUrl(settings[key]); return href ? <a key={key} href={href} target="_blank" rel="noreferrer">{label} ↗</a> : null; })}
        </div>
      </section>

      <footer className="footer shell">
        <a className="brand" href="#"><span className="brand-mark">B<span>·</span></span><span>{name.toLowerCase()}</span></a>
        <span>{settings.footer_text?.trim() || tagline}</span>
        <span>© {new Date().getFullYear()} {name}</span>
      </footer>
    </main>
  );
}

export default App;

const services = [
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

function App() {
  return (
    <main>
      <nav className="nav shell">
        <a className="brand" href="#" aria-label="BrandCarer home">
          <span className="brand-mark">B<span>·</span></span>
          <span>brandcarer</span>
        </a>
        <div className="nav-links">
          <a href="#services">Services</a>
          <a href="#about">About</a>
          <a className="nav-cta" href="#contact">Let’s talk <span>↗</span></a>
        </div>
      </nav>

      <section className="hero shell">
        <div className="hero-copy">
          <div className="eyebrow"><span className="pulse" /> CREATIVE & AI-POWERED DIGITAL GROWTH</div>
          <h1>Good ideas.<br /><span>Greater growth.</span></h1>
          <p className="hero-text">We help ambitious businesses build a stronger presence with creative content, video ads and smarter customer experiences.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#contact">Start a project <span>↗</span></a>
            <a className="text-link" href="#services">Explore services <span>↓</span></a>
          </div>
          <div className="hero-note"><span className="note-line" /> A thoughtful partner for your next stage of growth.</div>
        </div>
        <div className="hero-art" aria-label="Abstract BrandCarer growth illustration">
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
          <p className="intro-text">BrandCarer brings creative craft and practical technology together, giving growing brands the tools and content to connect with people.</p>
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
                <h3>BrandCarer<br /><span>{service.name}</span></h3>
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
        <a className="button button-primary" href="mailto:hello@brandcarer.com?subject=Let%27s%20talk%20about%20a%20project">Start a conversation <span>↗</span></a>
      </section>

      <footer className="footer shell">
        <a className="brand" href="#"><span className="brand-mark">B<span>·</span></span><span>brandcarer</span></a>
        <span>We Care. You Grow.</span>
        <span>© {new Date().getFullYear()} BrandCarer</span>
      </footer>
    </main>
  );
}

export default App;
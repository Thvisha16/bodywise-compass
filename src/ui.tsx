import { ArrowUpRight, Check, ChevronRight, Compass, HeartPulse, Info, Play, ShieldCheck, Waves } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { guidanceTitles } from './compass';
import type { Guidance } from './compass';
import { products, safetySource } from './products';

export function Brand() {
  return <Link className="brand" to="/" aria-label="BodyWise Compass home">
    <span className="brand-icon"><Compass size={23} strokeWidth={1.75} /></span>
    <span>BodyWise <strong>Compass</strong></span>
  </Link>;
}

export function Footer() {
  return <footer className="site-footer">
    <Brand />
    <p>Independent educational prototype inspired by Be Bodywise. For product concerns, check the label or consult a qualified professional.</p>
  </footer>;
}

export function Home({ startTo }: { startTo: string }) {
  return <>
    <div className="home-shell">
      <header className="home-header">
        <Brand />
        <nav aria-label="Main navigation">
          <button className="text-button" onClick={() => document.getElementById('concerns')?.scrollIntoView({ behavior: 'instant' })}>Explore concerns</button>
          <Link to="/progress">My progress</Link>
          <Link className="button button-outline compact" to="/demo/progress"><Play size={14} /> Try the demo</Link>
        </nav>
      </header>
      <main id="main">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><span></span> YOUR PERSONAL CARE COMPANION</p>
            <h1>Every body is<br className="desktop-break" /> different.<br /> <em>Understand yours.</em></h1>
            <p className="hero-subtitle">Your personal companion for smarter skin, hair and body care.</p>
            <div className="hero-actions">
              <Link className="button primary" to={startTo}>Start my routine</Link>
              <Link className="button button-outline" to="/demo/progress"><Play size={16} /> Explore live demo</Link>
            </div>
            <p className="privacy-line"><ShieldCheck size={16} /> No account needed. Your check-ins stay on this device.</p>
          </div>
          <div className="hero-image">
            <img src="/images/hero.webp" alt="A woman resting a hand on her shoulder in soft daylight" fetchPriority="high" />
          </div>
        </section>
        <section className="concerns" id="concerns" aria-labelledby="concerns-heading">
          <div className="section-heading">
            <p className="eyebrow"><span></span> FIND YOUR STARTING POINT</p>
            <h2 id="concerns-heading">What are you caring for?</h2>
            <p>Choose a concern to find a routine and know what to look for over time.</p>
          </div>
          <div className="concern-grid">
            {products.map((product) => <Link className="concern-card" to={`/setup?product=${product.id}`} key={product.id}>
              <div className={`concern-image ${product.tone}`}><img src={product.image} alt="" loading="lazy" /></div>
              <div className="concern-copy">
                <div><h3>{product.concern}</h3><p>{product.summary}</p></div>
                <ChevronRight size={18} aria-hidden="true" />
              </div>
            </Link>)}
          </div>
        </section>
        <section className="home-explainer">
          <div className="section-heading">
            <p className="eyebrow"><span></span> HOW IT WORKS</p>
            <h2>Get to know your routine.</h2>
          </div>
          <div className="explainer-grid">
            <div><Check /><h3>Choose your product</h3><p>Pick a concern, a product and the day you started.</p></div>
            <div><Waves /><h3>Check in daily</h3><p>Record use, comfort and any change in about 30 seconds.</p></div>
            <div><Compass /><h3>Find your next step</h3><p>See when to keep monitoring, take a pause or seek advice.</p></div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  </>;
}

export function PageHeading({ label, title, children }: { label: string; title: string; children?: ReactNode }) {
  return <header className="page-heading">
    <p className="eyebrow"><span></span> {label}</p>
    <h1>{title}</h1>
    {children && <p>{children}</p>}
  </header>;
}

export function GuidanceCard({ guidance, observation, compact = false }: { guidance: Guidance; observation?: string; compact?: boolean }) {
  const Icon = guidance.kind === 'seek' ? HeartPulse : guidance.kind === 'review' ? Info : Compass;
  return <section className={`guidance ${guidance.kind} ${compact ? 'guidance-compact' : ''}`} aria-label="Smart Routine Compass">
    <span className="guidance-icon"><Icon size={23} strokeWidth={1.75} /></span>
    <div aria-live={compact ? 'polite' : undefined}>
      <p className="eyebrow">SMART ROUTINE COMPASS</p>
      <h2>{guidanceTitles[guidance.kind]}</h2>
      <p>{guidance.reason}</p>
      <p>{guidance.action}</p>
      {guidance.kind !== 'seek' && observation && <p className="guidance-observation"><strong>What to watch</strong>{observation}</p>}
      {guidance.kind !== 'monitor' && <a href={safetySource} target="_blank" rel="noreferrer">Read NHS guidance <ArrowUpRight size={14} /></a>}
      {guidance.kind === 'seek' && <p className="urgent">For trouble breathing or throat or tongue swelling, contact emergency services immediately. <a href="https://www.nhs.uk/conditions/anaphylaxis/" target="_blank" rel="noreferrer">NHS emergency symptoms <ArrowUpRight size={14} /></a></p>}
    </div>
  </section>;
}

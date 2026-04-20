/* Andrea Chang Marketing — Components */
/* global React */

const { useState, useEffect, useRef, useMemo } = React;

// -------- Helpers --------
const cls = (...xs) => xs.filter(Boolean).join(' ');

function RevealWords({ parts, delayStep = 0.05, baseDelay = 0 }) {
  // parts: array of {text, kind}
  // Splits into words, animates each word sliding up
  let wordIdx = 0;
  return (
    <>
      {parts.map((p, i) => {
        const words = p.text.split(/\s+/);
        return (
          <React.Fragment key={i}>
            {words.map((w, j) => {
              const delay = baseDelay + wordIdx * delayStep;
              wordIdx++;
              return (
                <React.Fragment key={j}>
                  <span className="reveal-word">
                    <span
                      className={p.kind === 'italic' ? 'italic' : ''}
                      style={{ '--d': `${delay}s` }}
                    >
                      {w}
                    </span>
                  </span>
                  {j < words.length - 1 && ' '}
                </React.Fragment>
              );
            })}
            {i < parts.length - 1 && ' '}
          </React.Fragment>
        );
      })}
    </>
  );
}

function renderTitleParts(parts) {
  return parts.map((p, i) => (
    <React.Fragment key={i}>
      {p.kind === 'italic' ? <span className="italic">{p.text}</span> : p.text}
      {i < parts.length - 1 && ' '}
    </React.Fragment>
  ));
}

function useScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.scroll-reveal');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -10% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  });
}

// -------- Cursor --------
function Cursor() {
  const blobRef = useRef(null);
  const dotRef = useRef(null);
  useEffect(() => {
    let tx = window.innerWidth / 2, ty = window.innerHeight / 2;
    let bx = tx, by = ty, dx = tx, dy = ty;
    let raf = 0;
    const loop = () => {
      bx += (tx - bx) * 0.18;
      by += (ty - by) * 0.18;
      dx += (tx - dx) * 0.5;
      dy += (ty - dy) * 0.5;
      if (blobRef.current) blobRef.current.style.transform = `translate(${bx}px, ${by}px) translate(-50%, -50%)`;
      if (dotRef.current) dotRef.current.style.transform = `translate(${dx}px, ${dy}px) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };
    const onMove = (e) => { tx = e.clientX; ty = e.clientY; };
    const onOver = (e) => {
      const t = e.target.closest('a, button, .project, .service-row, .service-card, .service-stack-item, .testimonial, .faq-q, .blog-item, .swatch, .chip-btn');
      if (!blobRef.current) return;
      if (t) blobRef.current.classList.add('hovering');
      else blobRef.current.classList.remove('hovering');
      const textNode = e.target.closest('input, textarea');
      if (textNode) blobRef.current.classList.add('text-mode');
      else blobRef.current.classList.remove('text-mode');
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseover', onOver);
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseover', onOver);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <>
      <div ref={blobRef} className="cursor-blob" />
      <div ref={dotRef} className="cursor-dot" />
    </>
  );
}

// -------- Nav --------
function Nav({ content, lang, setLang }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <nav className={cls('nav', scrolled && 'scrolled')}>
      <a href="#top" className="nav-logo" aria-label="Andrea Chang Marketing">
        <span className="dot" />
        <span>Andrea Chang <em>marketing</em></span>
      </a>
      <div className="nav-links">
        {content.nav.links.map((l, i) => (
          <a key={i} href={l.href}>{l.label}</a>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div className="lang-toggle" role="group" aria-label="language">
          <button className={lang === 'es' ? 'active' : ''} onClick={() => setLang('es')}>ES</button>
          <button className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>EN</button>
        </div>
        <a href="#contacto" className="nav-cta">
          {content.nav.cta}
          <span className="arrow">↗</span>
        </a>
      </div>
    </nav>
  );
}

// -------- Hero --------
function Hero({ content, heroCopy }) {
  const headline = useMemo(() => {
    if (!heroCopy) return content.hero.headline;
    // Parse user-edited hero copy: words wrapped in *asterisks* are italic
    const tokens = heroCopy.split(/(\*[^*]+\*)/g).filter(Boolean);
    return tokens.map((t) => t.startsWith('*') && t.endsWith('*')
      ? { text: t.slice(1, -1), kind: 'italic' }
      : { text: t.trim(), kind: 'normal' }).filter(p => p.text);
  }, [heroCopy, content]);

  return (
    <section className="hero" id="top">
      <div className="container">
        <div className="hero-tag">
          <span className="live-dot" />
          {content.hero.tag}
        </div>
        <h1 className="hero-headline">
          <RevealWords parts={headline} delayStep={0.06} baseDelay={0.15} />
        </h1>
        <div className="hero-sub">
          <p className="scroll-reveal">{content.hero.sub}</p>
          <div className="hero-meta">
            {content.hero.meta.map((m, i) => <div key={i}>{m}</div>)}
          </div>
        </div>
      </div>
      <HeroSticker text={content.hero.sticker} />
    </section>
  );
}

function HeroSticker({ text }) {
  // Circular text sticker
  const chars = text.split('');
  const radius = 52;
  return (
    <div className="hero-chip" aria-hidden>
      <div className="sticker">
        <svg width="120" height="120" viewBox="0 0 120 120" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <path id="circle" d={`M 60 60 m -${radius} 0 a ${radius} ${radius} 0 1 1 ${radius * 2} 0 a ${radius} ${radius} 0 1 1 -${radius * 2} 0`} />
          </defs>
          <text fill="currentColor" style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase' }}>
            <textPath xlinkHref="#circle" href="#circle">{text}</textPath>
          </text>
        </svg>
        <span style={{ fontSize: 28, fontFamily: 'Instrument Serif', fontStyle: 'italic' }}>✺</span>
      </div>
    </div>
  );
}

// -------- Marquee --------
function Marquee({ items }) {
  const row = (
    <>
      {items.map((w, i) => (
        <React.Fragment key={i}>
          <span>{w}</span>
          <span className="star">✦</span>
        </React.Fragment>
      ))}
    </>
  );
  return (
    <div className="marquee" aria-hidden>
      <div className="marquee-track">
        {row}{row}
      </div>
    </div>
  );
}

// -------- Services --------
function Services({ content, layout }) {
  const s = content.services;
  return (
    <section className="section" id="servicios">
      <div className="container">
        <div className="section-eyebrow scroll-reveal">{s.eyebrow}</div>
        <h2 className="section-title scroll-reveal">{renderTitleParts(s.title)}</h2>
        <div className="services-head" style={{ marginTop: 48 }}>
          <div />
          <p className="scroll-reveal">{s.copy}</p>
        </div>
        {layout === 'list' && (
          <div className="services-list scroll-reveal">
            {s.items.map((it, i) => (
              <div key={i} className="service-row">
                <div className="service-num">({it.num})</div>
                <div className="service-name">{it.name}</div>
                <div className="service-desc">{it.desc}</div>
                <div className="service-cta"><span>{it.cta} →</span></div>
              </div>
            ))}
          </div>
        )}
        {layout === 'grid' && (
          <div className="services-grid scroll-reveal">
            {s.items.map((it, i) => (
              <div key={i} className="service-card">
                <div className="service-card-head">
                  <span className="service-num-g">{it.num}</span>
                  <span className="card-arrow">↗</span>
                </div>
                <div>
                  <h3>{it.name}</h3>
                  <p>{it.desc}</p>
                </div>
              </div>
            ))}
          </div>
        )}
        {layout === 'stack' && (
          <div className="services-stack scroll-reveal">
            {s.items.map((it, i) => (
              <div key={i} className="service-stack-item">
                <span className="chip">{it.num}</span>
                <div>
                  <h3>{it.name}</h3>
                  <p>{it.desc}</p>
                </div>
                <span className="arrow">↗</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// -------- Portfolio --------
function Portfolio({ content }) {
  const p = content.portfolio;
  return (
    <section className="section" id="trabajos" style={{ background: 'var(--bg)' }}>
      <div className="container">
        <div className="portfolio-head">
          <div>
            <div className="section-eyebrow scroll-reveal">{p.eyebrow}</div>
            <h2 className="section-title scroll-reveal">{renderTitleParts(p.title)}</h2>
          </div>
          <a href="#" className="scroll-reveal" style={{ fontSize: 15, fontWeight: 500, borderBottom: '1px solid var(--line)', paddingBottom: 4 }}>{p.link}</a>
        </div>
        <div className="portfolio-grid">
          {p.items.map((it) => (
            <div key={it.id} className={cls('project', it.size, 'scroll-reveal')}>
              <div className="project-thumb">
                <div className="placeholder">
                  <div className="ph-inner">{it.caption}</div>
                </div>
              </div>
              <div className="project-meta">
                <div>
                  <h3>{it.name}</h3>
                  <div className="tags" style={{ marginTop: 8 }}>
                    {it.tags.map((t, i) => <span key={i} className="tag">{t}</span>)}
                  </div>
                </div>
                <span className="year">{it.year}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// -------- About --------
function About({ content }) {
  const a = content.about;
  return (
    <section className="section" id="about">
      <div className="container">
        <div className="section-eyebrow scroll-reveal">{a.eyebrow}</div>
        <h2 className="section-title scroll-reveal" style={{ marginBottom: 80 }}>{renderTitleParts(a.title)}</h2>
        <div className="about">
          <div className="about-photo scroll-reveal">
            <div className="placeholder"><span>{a.photoLabel}</span></div>
          </div>
          <div className="about-text scroll-reveal">
            <p>{a.intro}</p>
            {a.body.map((t, i) => <p key={i}>{t}</p>)}
            <div className="about-stats">
              {a.stats.map((s, i) => (
                <div className="about-stat" key={i}>
                  <div className="num">{s.num}</div>
                  <div className="label">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// -------- Process --------
function Process({ content }) {
  const p = content.process;
  return (
    <section className="section has-stars" id="proceso">
      <SectionStars />
      <div className="container">
        <div className="section-eyebrow scroll-reveal">{p.eyebrow}</div>
        <h2 className="section-title scroll-reveal">{renderTitleParts(p.title)}</h2>
        <div className="process-steps scroll-reveal">
          {p.steps.map((s, i) => (
            <div key={i} className="process-step">
              <div className="step-num">{s.num}</div>
              <h4>{s.name}</h4>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// -------- Testimonials --------
function Testimonials({ content }) {
  const t = content.testimonials;
  return (
    <section className="section has-stars" id="testimonios">
      <SectionStars />
      <div className="container">
        <div className="section-eyebrow scroll-reveal">{t.eyebrow}</div>
        <h2 className="section-title scroll-reveal">{renderTitleParts(t.title)}</h2>
        <div className="testimonials">
          {t.items.map((it, i) => (
            <div key={i} className="testimonial scroll-reveal">
              <div className="quote">“</div>
              <p>{it.quote}</p>
              <div className="who">
                <div className="avatar">{it.initials}</div>
                <div className="who-meta">
                  <div className="name">{it.name}</div>
                  <div className="role">{it.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// -------- Blog --------
function Blog({ content }) {
  const b = content.blog;
  return (
    <section className="section" id="blog">
      <div className="container">
        <div className="portfolio-head">
          <div>
            <div className="section-eyebrow scroll-reveal">{b.eyebrow}</div>
            <h2 className="section-title scroll-reveal">{renderTitleParts(b.title)}</h2>
          </div>
          <a href="#" className="scroll-reveal" style={{ fontSize: 15, fontWeight: 500, borderBottom: '1px solid var(--line)', paddingBottom: 4 }}>{b.link}</a>
        </div>
        <div className="blog-grid">
          {b.items.map((it, i) => (
            <a key={i} href="#" className="blog-item scroll-reveal">
              <div className="blog-thumb"><div className="placeholder" /></div>
              <div className="meta"><span>{it.date}</span><span>·</span><span>{it.read}</span></div>
              <h4>{it.name}</h4>
              <p>{it.desc}</p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

// -------- FAQ --------
function FAQ({ content }) {
  const f = content.faq;
  const [open, setOpen] = useState(0);
  return (
    <section className="section" id="faq">
      <div className="container">
        <div className="section-eyebrow scroll-reveal">{f.eyebrow}</div>
        <h2 className="section-title scroll-reveal">{renderTitleParts(f.title)}</h2>
        <div className="faq-list">
          {f.items.map((it, i) => (
            <div key={i} className={cls('faq-item', open === i && 'open')}>
              <button className="faq-q" onClick={() => setOpen(open === i ? -1 : i)}>
                <span>{it.q}</span>
                <span className="faq-plus">+</span>
              </button>
              <div className="faq-a"><div className="faq-a-inner">{it.a}</div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// -------- Contact --------
function Contact({ content }) {
  const c = content.contact;
  const [sent, setSent] = useState(false);
  return (
    <section className="contact" id="contacto">
      <div className="container">
        <div className="section-eyebrow scroll-reveal" style={{ justifyContent: 'center', display: 'inline-flex' }}>{c.eyebrow}</div>
        <h2 className="scroll-reveal">{renderTitleParts(c.title)}</h2>
        <a href={`mailto:${c.link}`} className="contact-link scroll-reveal">{c.link}</a>
        <form className={cls('contact-form scroll-reveal', sent && 'sent')} onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
          <div className="row">
            <label>{c.form.name}<input type="text" required /></label>
            <label>{c.form.email}<input type="email" required /></label>
          </div>
          <div className="row">
            <label>{c.form.company}<input type="text" /></label>
            <label>{c.form.budget}
              <select>
                {c.form.budgets.map((b, i) => <option key={i}>{b}</option>)}
              </select>
            </label>
          </div>
          <label>{c.form.message}<textarea rows={3} /></label>
          <button type="submit">{c.form.submit} <span>↗</span></button>
          <div className="thanks">✦ {c.form.thanks}</div>
        </form>
      </div>
    </section>
  );
}

// -------- Footer --------
function Footer({ content }) {
  return (
    <footer className="footer">
      <div>{content.footer.copy}</div>
      <div className="footer-socials">
        {content.footer.socials.map((s, i) => <a key={i} href="#">{s}</a>)}
      </div>
    </footer>
  );
}

// -------- Tweaks panel --------
function TweaksPanel({ state, setState, open, onClose }) {
  if (!open) return null;
  const schemes = [
    { key: 'a', label: 'Crema / Coral', colors: ['#F5F1EA', '#0F0E0C', '#FF4D2E'] },
    { key: 'b', label: 'Crema / Dorado', colors: ['#F5F1EA', '#1A1A1A', '#C9A876'] },
    { key: 'c', label: 'Noche', colors: ['#0F0E0C', '#F5F1EA', '#FF4D2E'] },
    { key: 'd', label: 'Arcilla', colors: ['#FEF3E8', '#2A1B0F', '#E85D4A'] },
    { key: 'e', label: 'Pastel dream', colors: ['#FBF2E9', '#E8527A', '#7C83D6'] },
  ];
  const bgs = [
    { key: 'off', label: 'Off' },
    { key: 'blobs', label: 'Blobs' },
    { key: 'aurora', label: 'Aurora' },
    { key: 'grain', label: 'Grain' },
    { key: 'grid-bg', label: 'Grid' },
  ];
  const types = [
    { key: 'classic', label: 'Poppins + Montserrat' },
    { key: 'editorial', label: 'Poppins + Serif italic' },
    { key: 'mono', label: 'Poppins + Mono' },
  ];
  const cursors = [
    { key: 'blob', label: 'Blob' },
    { key: 'ring', label: 'Ring' },
    { key: 'off', label: 'Off' },
  ];
  const layouts = [
    { key: 'list', label: 'Lista' },
    { key: 'grid', label: 'Grid' },
    { key: 'stack', label: 'Stack' },
  ];

  return (
    <div className="tweaks-panel open">
      <div className="tweak-header">
        <div className="tweak-title"><span className="dot"/> Tweaks</div>
        <button className="tweaks-close" onClick={onClose} aria-label="close">×</button>
      </div>

      <div className="tweak-group">
        <h4>Paleta</h4>
        <div className="swatches">
          {schemes.map(s => (
            <button
              key={s.key}
              className={cls('swatch', state.scheme === s.key && 'active')}
              onClick={() => setState({ ...state, scheme: s.key })}
              title={s.label}
              style={{ background: `linear-gradient(135deg, ${s.colors[0]} 0 33%, ${s.colors[1]} 33% 66%, ${s.colors[2]} 66% 100%)` }}
            />
          ))}
        </div>
      </div>

      <div className="tweak-group">
        <h4>Fondo animado</h4>
        <div className="options">
          {bgs.map(b => (
            <button key={b.key} className={cls('chip-btn', state.bgFx === b.key && 'active')} onClick={() => setState({ ...state, bgFx: b.key })}>{b.label}</button>
          ))}
        </div>
      </div>

      <div className="tweak-group">
        <h4>Tipografía</h4>
        <div className="options">
          {types.map(t => (
            <button key={t.key} className={cls('chip-btn', state.type === t.key && 'active')} onClick={() => setState({ ...state, type: t.key })}>{t.label}</button>
          ))}
        </div>
      </div>

      <div className="tweak-group">
        <h4>Movimiento</h4>
        <div className="slider-row">
          <span>Menos</span>
          <input type="range" min="0" max="2" step="1" value={state.motion} onChange={(e) => setState({ ...state, motion: parseInt(e.target.value) })} />
          <span>Más</span>
        </div>
      </div>

      <div className="tweak-group">
        <h4>Cursor</h4>
        <div className="options">
          {cursors.map(c => (
            <button key={c.key} className={cls('chip-btn', state.cursor === c.key && 'active')} onClick={() => setState({ ...state, cursor: c.key })}>{c.label}</button>
          ))}
        </div>
      </div>

      <div className="tweak-group">
        <h4>Layout servicios</h4>
        <div className="options">
          {layouts.map(l => (
            <button key={l.key} className={cls('chip-btn', state.serviceLayout === l.key && 'active')} onClick={() => setState({ ...state, serviceLayout: l.key })}>{l.label}</button>
          ))}
        </div>
      </div>

      <div className="tweak-group">
        <h4>Hero copy ({state.lang === 'es' ? 'ES' : 'EN'})</h4>
        <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 6 }}>Usa *asteriscos* para itálicas</div>
        <input
          type="text"
          value={state.lang === 'es' ? state.heroCopyEs : state.heroCopyEn}
          onChange={(e) => setState({
            ...state,
            [state.lang === 'es' ? 'heroCopyEs' : 'heroCopyEn']: e.target.value
          })}
        />
      </div>
    </div>
  );
}

// -------- Animated Background --------
function BgFx({ variant }) {
  if (variant === 'off' || variant === 'brand') return null;
  return (
    <div className={cls('bg-fx', variant)} aria-hidden>
      {(variant === 'blobs' || variant === 'aurora') && (
        <>
          <div className="blob b1" />
          <div className="blob b2" />
          <div className="blob b3" />
          <div className="blob b4" />
        </>
      )}
    </div>
  );
}

// -------- Section-scoped starfield (for Testimonials + Process) --------
function SectionStars() {
  const stars = [];
  for (let i = 0; i < 7; i++) {
    stars.push({
      top: `${(i * 14 + 8) % 85}%`,
      left: `${(i * 23 + 5) % 80}%`,
      size: 12 + (i * 3) % 14,
      delay: (i * 1.3) % 10,
      dur: 8 + (i % 3) * 1.4,
      alt: i % 3 === 0,
    });
  }
  return (
    <div className="section-stars" aria-hidden>
      {stars.map((s, i) => (
        <div key={i} className={cls('shooting-star', s.alt && 'alt')} style={{
          top: s.top, left: s.left,
          animationDuration: `${s.dur}s`, animationDelay: `${s.delay}s`
        }}>
          <ShootingStarSVG size={s.size} />
        </div>
      ))}
    </div>
  );
}
function BrandBg() {
  const stars = [];
  for (let i = 0; i < 18; i++) {
    stars.push({
      top: `${(i * 11 + 5) % 95}%`,
      left: `${(i * 23 + 10) % 85}%`,
      size: 12 + (i * 3) % 16,
      delay: (i * 1.1) % 12,
      dur: 8 + (i % 4) * 1.4,
      alt: i % 3 === 0,
    });
  }

  return (
    <div className="bg-fx brand-bg" aria-hidden>
      {stars.map((s, i) => (
        <div key={`s${i}`} className={cls('shooting-star', s.alt && 'alt')} style={{
          top: s.top, left: s.left,
          animationDuration: `${s.dur}s`, animationDelay: `${s.delay}s`
        }}>
          <ShootingStarSVG size={s.size} />
        </div>
      ))}
    </div>
  );
}

function ShootingStarSVG({ size = 18 }) {
  // Line + star — mimics the logo's shooting-star motif
  const w = size * 6;
  const h = size * 1.2;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" style={{ overflow: 'visible' }}>
      <line x1="0" y1={h/2} x2={w - size} y2={h/2} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
      <path
        d={(() => {
          // 5-point star centered at (w - size/2, h/2) with radius size/2
          const cx = w - size/2, cy = h/2, r = size/2, r2 = r * 0.42;
          let d = '';
          for (let i = 0; i < 10; i++) {
            const ang = -Math.PI/2 + i * Math.PI/5;
            const rad = i % 2 === 0 ? r : r2;
            const x = cx + Math.cos(ang) * rad;
            const y = cy + Math.sin(ang) * rad;
            d += (i === 0 ? 'M' : 'L') + x.toFixed(2) + ',' + y.toFixed(2);
          }
          return d + 'Z';
        })()}
        fill="currentColor"
      />
    </svg>
  );
}

function BalloonSVG() {
  return (
    <svg viewBox="0 0 100 140" fill="none" width="100%" height="100%" style={{ overflow: 'visible' }}>
      {/* Balloon envelope */}
      <path d="M50 4 C22 4 8 28 8 52 C8 72 22 88 34 94 L34 98 L66 98 L66 94 C78 88 92 72 92 52 C92 28 78 4 50 4 Z"
        stroke="currentColor" strokeWidth="1.5" fill="none" />
      {/* Segment lines */}
      <path d="M50 4 L50 98" stroke="currentColor" strokeWidth="1" opacity="0.55" />
      <path d="M28 8 C22 30 22 72 32 94" stroke="currentColor" strokeWidth="1" opacity="0.55" fill="none" />
      <path d="M72 8 C78 30 78 72 68 94" stroke="currentColor" strokeWidth="1" opacity="0.55" fill="none" />
      {/* Horizontal band */}
      <path d="M10 50 Q50 58 90 50" stroke="currentColor" strokeWidth="1" opacity="0.55" fill="none" />
      {/* Star accent on balloon */}
      <g transform="translate(50 46)">
        <path d="M0,-6 L1.8,-1.8 L6,-1.8 L2.4,1.4 L3.8,6 L0,3.2 L-3.8,6 L-2.4,1.4 L-6,-1.8 L-1.8,-1.8 Z" fill="currentColor" />
      </g>
      {/* Ropes */}
      <line x1="36" y1="98" x2="40" y2="118" stroke="currentColor" strokeWidth="1" />
      <line x1="64" y1="98" x2="60" y2="118" stroke="currentColor" strokeWidth="1" />
      <line x1="50" y1="98" x2="50" y2="118" stroke="currentColor" strokeWidth="1" />
      {/* Basket */}
      <rect x="38" y="118" width="24" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <line x1="38" y1="122" x2="62" y2="122" stroke="currentColor" strokeWidth="0.8" opacity="0.6" />
    </svg>
  );
}

// -------- Ornaments (balloons + stars) --------
function Balloon({ size = 60, color = 'var(--accent)', stripe = 'var(--bg)' }) {
  // Hot air balloon: colored envelope with vertical stripes + basket
  const w = size, h = size * 1.45;
  return (
    <svg width={w} height={h} viewBox="0 0 60 87" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* envelope */}
      <path d="M30 2 C14 2 4 14 4 30 C4 44 14 54 22 62 L22 62 L38 62 C46 54 56 44 56 30 C56 14 46 2 30 2 Z" fill={color}/>
      {/* stripes */}
      <path d="M20 3 C13 7 8 16 7 30 C7 42 14 52 21 60" stroke={stripe} strokeWidth="2.5" fill="none" opacity="0.55"/>
      <path d="M40 3 C47 7 52 16 53 30 C53 42 46 52 39 60" stroke={stripe} strokeWidth="2.5" fill="none" opacity="0.55"/>
      <circle cx="30" cy="30" r="4" fill={stripe} opacity="0.5"/>
      {/* rim */}
      <rect x="20" y="61" width="20" height="4" rx="1" fill={color}/>
      {/* ropes */}
      <line x1="22" y1="65" x2="26" y2="78" className="basket-lines" strokeWidth="1"/>
      <line x1="38" y1="65" x2="34" y2="78" className="basket-lines" strokeWidth="1"/>
      <line x1="30" y1="65" x2="30" y2="78" className="basket-lines" strokeWidth="1"/>
      {/* basket */}
      <rect x="24" y="78" width="12" height="8" rx="1.5" fill={color} opacity="0.85"/>
      <line x1="24" y1="81" x2="36" y2="81" stroke={stripe} strokeWidth="0.8" opacity="0.5"/>
    </svg>
  );
}

function Star({ size = 24, variant = 'four' }) {
  // 4-point sparkle star (like ✦)
  if (variant === 'four') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 0 C12 7 13 11 24 12 C13 13 12 17 12 24 C12 17 11 13 0 12 C11 11 12 7 12 0 Z"/>
      </svg>
    );
  }
  if (variant === 'five') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 1 L14.8 8.8 L23 9.3 L16.6 14.4 L18.8 22.4 L12 17.9 L5.2 22.4 L7.4 14.4 L1 9.3 L9.2 8.8 Z"/>
      </svg>
    );
  }
  // sparkle dot
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="3"/>
      <path d="M12 0 L13 10 L12 12 L11 10 Z" opacity="0.7"/>
      <path d="M12 24 L13 14 L12 12 L11 14 Z" opacity="0.7"/>
      <path d="M0 12 L10 13 L12 12 L10 11 Z" opacity="0.7"/>
      <path d="M24 12 L14 13 L12 12 L14 11 Z" opacity="0.7"/>
    </svg>
  );
}

// Ornament layouts per section — deterministic so it doesn't flicker
const ORNAMENT_SETS = {
  hero: [
    { type: 'balloon', size: 72, color: 'var(--accent)', top: '18%', left: '4%', delay: 0 },
    { type: 'balloon', size: 54, color: 'var(--accent-2)', top: '62%', left: '48%', delay: 1.5 },
    { type: 'star', variant: 'four', size: 28, top: '30%', left: '85%', delay: 0.2 },
    { type: 'star', variant: 'four', size: 18, top: '72%', left: '12%', delay: 1 },
    { type: 'sparkle', size: 14, top: '20%', left: '62%', delay: 0.5 },
    { type: 'sparkle', size: 10, top: '48%', left: '92%', delay: 2 },
  ],
  services: [
    { type: 'balloon', size: 56, color: 'var(--accent-2)', top: '8%', left: '88%', delay: 0.3 },
    { type: 'star', variant: 'four', size: 20, top: '45%', left: '3%', delay: 0.8 },
    { type: 'sparkle', size: 12, top: '78%', left: '90%', delay: 1.2 },
  ],
  portfolio: [
    { type: 'balloon', size: 48, color: 'var(--accent)', top: '4%', left: '8%', delay: 0.5 },
    { type: 'star', variant: 'four', size: 22, top: '38%', left: '94%', delay: 0 },
    { type: 'sparkle', size: 10, top: '8%', left: '70%', delay: 1.5 },
  ],
  about: [
    { type: 'star', variant: 'four', size: 24, top: '12%', left: '92%', delay: 0.4 },
    { type: 'balloon', size: 52, color: 'var(--accent)', top: '72%', left: '94%', delay: 1.1 },
    { type: 'sparkle', size: 12, top: '32%', left: '4%', delay: 0.7 },
  ],
  process: [
    { type: 'balloon', size: 44, color: 'var(--accent-2)', top: '6%', left: '5%', delay: 0 },
    { type: 'star', variant: 'four', size: 18, top: '72%', left: '88%', delay: 1.2 },
  ],
  testimonials: [
    { type: 'sparkle', size: 14, top: '10%', left: '10%', delay: 0.3 },
    { type: 'star', variant: 'four', size: 26, top: '78%', left: '92%', delay: 0.9 },
    { type: 'balloon', size: 42, color: 'var(--accent)', top: '30%', left: '96%', delay: 1.6 },
  ],
  blog: [
    { type: 'star', variant: 'four', size: 20, top: '18%', left: '3%', delay: 0.5 },
    { type: 'sparkle', size: 10, top: '84%', left: '50%', delay: 1 },
  ],
  faq: [
    { type: 'balloon', size: 40, color: 'var(--accent-2)', top: '20%', left: '6%', delay: 0.2 },
    { type: 'star', variant: 'four', size: 16, top: '82%', left: '92%', delay: 1.3 },
  ],
  contact: [
    { type: 'balloon', size: 64, color: 'var(--accent)', top: '14%', left: '10%', delay: 0 },
    { type: 'balloon', size: 48, color: 'var(--accent-2)', top: '42%', left: '86%', delay: 1 },
    { type: 'star', variant: 'four', size: 28, top: '72%', left: '18%', delay: 0.6 },
    { type: 'sparkle', size: 14, top: '22%', left: '88%', delay: 1.8 },
  ],
};

function Ornaments({ section }) {
  const items = ORNAMENT_SETS[section] || [];
  return (
    <div className="ornaments" aria-hidden>
      {items.map((it, i) => {
        const style = { top: it.top, left: it.left, '--delay': `${it.delay}s` };
        if (it.type === 'balloon') {
          return (
            <div key={i} className="ornament balloon" style={style}>
              <Balloon size={it.size} color={it.color} />
            </div>
          );
        }
        return (
          <div key={i} className={`ornament ${it.type}`} style={style}>
            <Star size={it.size} variant={it.variant} />
          </div>
        );
      })}
    </div>
  );
}

Object.assign(window, {
  Cursor, Nav, Hero, Marquee, Services, Portfolio, About, Process, Testimonials, Blog, FAQ, Contact, Footer, TweaksPanel, BgFx, SectionStars, AboutBalloons,
  useScrollReveal,
});

"use client";

import { useState, useEffect, useRef, useId, type CSSProperties, type ReactNode } from "react";

interface MockSiteConfig {
  components: string[];
  colors: Record<string, string>;
  content: Record<string, any>;
  page_title: string;
}

export function MockSiteRenderer({ config }: { config: MockSiteConfig }) {
  const { components, content: c } = config;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cssVars = {
    "--color-primary": config.colors.primary,
    "--color-primary-light": config.colors.primary_light,
    "--color-accent": config.colors.accent,
    "--color-bg": config.colors.bg,
    "--color-surface": config.colors.surface,
    "--color-text": config.colors.text,
    "--color-text-muted": config.colors.text_muted,
    "--color-border": config.colors.border,
    "--space-xs": "8px",
    "--space-sm": "16px",
    "--space-md": "32px",
    "--space-lg": "clamp(48px, 6vw, 80px)",
    "--radius-sm": "8px",
    "--radius-md": "16px",
    "--radius-lg": "24px",
    "--shadow-sm": "0 1px 3px rgba(0,0,0,0.08)",
    "--shadow-md": "0 4px 12px rgba(0,0,0,0.1)",
    "--shadow-lg": "0 8px 30px rgba(0,0,0,0.12)",
    "--shadow-hover": "0 12px 40px rgba(0,0,0,0.15)",
    "--transition": "0.3s ease",
    "--max-width": "1200px",
  } as CSSProperties;

  return (
    <div style={{ ...cssVars, fontFamily: "'Noto Sans JP', sans-serif", background: "var(--color-bg)", color: "var(--color-text)", minHeight: "100vh" }}>
      {components.map((id: string, i: number) => (
        <Section key={id + i} id={id} content={c} onMenuOpen={() => setMobileMenuOpen(true)} />
      ))}
      {mobileMenuOpen && <MobileOverlay nav={c.nav || []} ctaText={c.cta_text} onClose={() => setMobileMenuOpen(false)} />}
    </div>
  );
}

function Section({ id, content: c, onMenuOpen }: { id: string; content: any; onMenuOpen: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); obs.unobserve(el); } }, { threshold: 0.1 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const fadeStyle: CSSProperties = {
    opacity: visible ? 1 : 0,
    transform: visible ? "translateY(0)" : "translateY(20px)",
    transition: "opacity 0.6s ease, transform 0.6s ease",
  };

  const type = id.split("-")[0];

  // セクションタイプに応じたレンダリング
  // 実際のレンダリングはconfigのcontentデータから構築
  return (
    <div ref={ref} style={type === "header" ? {} : fadeStyle}>
      <SectionContent id={id} type={type} content={c} onMenuOpen={onMenuOpen} />
    </div>
  );
}

function SectionContent({ id, type, content: c, onMenuOpen }: { id: string; type: string; content: any; onMenuOpen: () => void }) {
  // 注意: これはプレースホルダーです。
  // 実際のデプロイではportalのコンポーネントソースをコピーするか、
  // SSRでHTMLを生成してstaticに配信する方式を検討してください。
  switch (type) {
    case "header":
      return <SimpleHeader logo={c.logo} nav={c.nav} ctaText={c.cta_text} onMenuOpen={onMenuOpen} />;
    case "hero":
      return <SimpleHero title={c.hero_title} subtitle={c.hero_subtitle} image={c.hero_image} ctaText={c.hero_cta_text} />;
    case "footer":
      return <SimpleFooter logo={c.logo} copyright={c.footer_copyright} />;
    default:
      return <GenericSection title={c[type + "_title"] || c.features_title || type} content={c} type={type} />;
  }
}

function SimpleHeader({ logo, nav, ctaText, onMenuOpen }: any) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", h, { passive: true }); h();
    return () => window.removeEventListener("scroll", h);
  }, []);
  return (
    <header style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, height: 72, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 clamp(16px,4vw,40px)", background: scrolled ? "rgba(255,255,255,0.95)" : "transparent", backdropFilter: scrolled ? "blur(12px)" : "none", transition: "background 0.3s" }}>
      <div style={{ fontSize: "1.25rem", fontWeight: 700 }}>{logo}</div>
      <nav style={{ display: "flex", gap: 24 }}>
        {(nav || []).map((item: string) => <a key={item} href={"#" + item} style={{ fontSize: "0.9rem", fontWeight: 500, opacity: 0.8 }}>{item}</a>)}
      </nav>
      {ctaText && <a href="#contact" style={{ padding: "10px 24px", background: "var(--color-primary)", color: "#fff", borderRadius: 8, fontWeight: 600, fontSize: "0.9rem" }}>{ctaText}</a>}
    </header>
  );
}

function SimpleHero({ title, subtitle, image, ctaText }: any) {
  return (
    <section style={{ position: "relative", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: "url(" + (image || "https://picsum.photos/1920/1080?random=1") + ")", backgroundSize: "cover", backgroundPosition: "center" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(0,0,0,0.45),rgba(0,0,0,0.65))" }} />
      <div style={{ position: "relative", zIndex: 1, textAlign: "center", color: "#fff", padding: 24, maxWidth: 800 }}>
        <h1 style={{ fontSize: "clamp(2rem,5vw,3.5rem)", fontWeight: 900, lineHeight: 1.2, marginBottom: 16 }}>{title}</h1>
        <p style={{ fontSize: "clamp(1rem,2vw,1.25rem)", opacity: 0.9, marginBottom: 32 }}>{subtitle}</p>
        {ctaText && <a href="#contact" style={{ display: "inline-block", padding: "16px 40px", background: "var(--color-primary)", color: "#fff", borderRadius: 8, fontWeight: 700 }}>{ctaText}</a>}
      </div>
    </section>
  );
}

function SimpleFooter({ logo, copyright }: any) {
  return (
    <footer style={{ background: "var(--color-text)", color: "#fff", padding: "48px 24px 24px", textAlign: "center" }}>
      <div style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: 16 }}>{logo}</div>
      <p style={{ fontSize: "0.85rem", opacity: 0.5 }}>{copyright}</p>
    </footer>
  );
}

function GenericSection({ title, content, type }: { title: string; content: any; type: string }) {
  const items = content.features || content.testimonials || content.products || content.staff || content.news_articles || content.gallery_items || [];
  const isAlt = ["testimonials", "pricing", "concept"].includes(type);
  return (
    <section style={{ padding: "var(--space-lg) 0", background: isAlt ? "var(--color-surface)" : "var(--color-bg)" }}>
      <div style={{ maxWidth: "var(--max-width)", margin: "0 auto", padding: "0 clamp(16px,4vw,40px)" }}>
        <h2 style={{ fontSize: "clamp(1.75rem,4vw,2.5rem)", fontWeight: 900, textAlign: "center", marginBottom: 32 }}>{title}</h2>
        {items.length > 0 && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 24 }}>
            {items.map((item: any, i: number) => (
              <div key={i} style={{ background: isAlt ? "var(--color-bg)" : "var(--color-surface)", borderRadius: 16, padding: "clamp(24px,3vw,36px)", boxShadow: "var(--shadow-sm)" }}>
                {item.image && <img src={item.image} alt={item.title || item.name || ""} style={{ borderRadius: 12, marginBottom: 16, aspectRatio: "4/3", objectFit: "cover", width: "100%" }} />}
                {(item.title || item.name) && <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: 8 }}>{item.title || item.name}</h3>}
                {(item.text || item.description || item.excerpt || item.role) && <p style={{ color: "var(--color-text-muted)", fontSize: "0.95rem", lineHeight: 1.7 }}>{item.text || item.description || item.excerpt || item.role}</p>}
                {item.price && <p style={{ fontWeight: 700, color: "var(--color-primary)", marginTop: 8 }}>{item.price}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function MobileOverlay({ nav, ctaText, onClose }: { nav: string[]; ctaText?: string; onClose: () => void }) {
  useEffect(() => { document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = ""; }; }, []);
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "var(--color-primary)", color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'Noto Sans JP', sans-serif" }}>
      <button onClick={onClose} style={{ position: "absolute", top: 20, right: 20, background: "none", border: "none", color: "#fff", fontSize: 28, cursor: "pointer" }}>✕</button>
      <ul style={{ listStyle: "none", padding: 0, textAlign: "center" }}>
        {nav.map((item: string) => <li key={item} style={{ margin: "12px 0" }}><a href={"#" + item} onClick={onClose} style={{ fontSize: "clamp(1.2rem,4vw,1.8rem)", fontWeight: 700, color: "#fff", opacity: 0.85 }}>{item}</a></li>)}
      </ul>
      {ctaText && <a href="#contact" onClick={onClose} style={{ marginTop: 32, padding: "14px 40px", border: "1px solid rgba(255,255,255,0.3)", borderRadius: 999, color: "#fff", fontWeight: 700 }}>{ctaText}</a>}
    </div>
  );
}

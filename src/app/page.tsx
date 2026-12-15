// Approved Particles design (2026-12-16) lives as a self-contained HTML file
// in public/portfolio.html (GSAP + ScrollTrigger + Motion + Lenis inlined).
// It is embedded fullscreen here because a beforeFiles rewrite to the static
// file 404s on Netlify's Next runtime. /dashboard and /api/* stay Next routes.
export default function Home() {
  return (
    <iframe
      src="/portfolio.html"
      title="Revo Alrasyid — Bioengineering × Software"
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100dvh",
        border: 0,
        display: "block",
      }}
    />
  );
}

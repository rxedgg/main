type HeroOrbProps = {
  label: string;
};

export function HeroOrb({ label }: HeroOrbProps) {
  return (
    <div className="hero-orb" aria-hidden="true">
      <div className="hero-orb-grid" />
      <div className="hero-orb-aura hero-orb-aura-primary" />
      <div className="hero-orb-aura hero-orb-aura-secondary" />
      <div className="hero-orb-shell">
        <div className="hero-orb-shell-glow" />
        <div className="hero-orb-core">
          <div className="hero-orb-rings hero-orb-rings-outer" />
          <div className="hero-orb-rings hero-orb-rings-inner" />
          <div className="hero-orb-prism-stack">
            <div className="hero-orb-prism hero-orb-prism-outer" />
            <div className="hero-orb-prism hero-orb-prism-middle" />
            <div className="hero-orb-prism hero-orb-prism-inner" />
            <div className="hero-orb-prism-face" />
          </div>
        </div>
      </div>
      <div className="hero-orb-label">{label}</div>
    </div>
  );
}

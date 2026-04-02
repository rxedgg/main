type LoadingSceneProps = {
  className?: string;
  announce?: boolean;
};

export function LoadingScene({
  className,
  announce = false
}: LoadingSceneProps) {
  return (
    <div
      className={["loading-screen", className].filter(Boolean).join(" ")}
      aria-live={announce ? "polite" : undefined}
      aria-busy={announce || undefined}
    >
      <div className="loading-chamber">
        <div className="loading-ring loading-ring-outer" />
        <div className="loading-ring loading-ring-middle" />
        <div className="loading-ring loading-ring-inner" />
        <div className="loading-scan" />
        <div className="loading-core">
          <div className="loading-dot loading-dot-a" />
          <div className="loading-dot loading-dot-b" />
          <div className="loading-dot loading-dot-c" />
        </div>
      </div>
      <p className="eyebrow">Loading Synth Era</p>
      <h2 className="loading-title">Staging the next scene</h2>
      <p className="loading-copy">
        Syncing collection, cart, and order state into a cleaner frame.
      </p>
      <div className="loading-bar" aria-hidden="true">
        <span />
      </div>
    </div>
  );
}

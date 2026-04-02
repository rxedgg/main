export function ProductStage() {
  return (
    <div className="product-stage" aria-hidden="true">
      <div className="stage-grid" />
      <div className="stage-halo" />
      <div className="stage-ambient" />
      <div className="stage-frame" />
      <div className="stage-ring stage-ring-large" />
      <div className="stage-ring stage-ring-small" />
      <div className="stage-beam stage-beam-left" />
      <div className="stage-beam stage-beam-right" />
      <div className="stage-trace trace-left" />
      <div className="stage-trace trace-right" />

      <div className="signal-card signal-left">
        <span>Profile</span>
        <strong>Architected shell</strong>
      </div>

      <div className="signal-card signal-center">
        <span>Edition</span>
        <strong>Drop 03 / studio sample</strong>
      </div>

      <div className="signal-card signal-right">
        <span>Finish</span>
        <strong>Silent hardware</strong>
      </div>

      <div className="jacket">
        <div className="jacket-collar" />
        <div className="jacket-sleeve sleeve-left" />
        <div className="jacket-sleeve sleeve-right" />
        <div className="jacket-body" />
        <div className="jacket-zipper" />
        <div className="jacket-hem" />
      </div>

      <div className="stage-plinth" />
      <div className="stage-caption">Built like a studio object, worn like a daily layer.</div>
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";

export function CursorAura() {
  const shellRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const shell = shellRef.current;
    const glow = glowRef.current;
    const core = coreRef.current;

    if (!shell || !glow || !core) {
      return;
    }

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointerQuery = window.matchMedia("(pointer: fine)");

    if (motionQuery.matches || !pointerQuery.matches) {
      return;
    }

    let frameId = 0;
    let visible = false;
    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const glowPos = { ...target };
    const corePos = { ...target };

    const animate = () => {
      glowPos.x += (target.x - glowPos.x) * 0.12;
      glowPos.y += (target.y - glowPos.y) * 0.12;
      corePos.x += (target.x - corePos.x) * 0.22;
      corePos.y += (target.y - corePos.y) * 0.22;

      glow.style.transform = `translate3d(${glowPos.x}px, ${glowPos.y}px, 0)`;
      core.style.transform = `translate3d(${corePos.x}px, ${corePos.y}px, 0)`;

      frameId = window.requestAnimationFrame(animate);
    };

    const setVisible = (nextVisible: boolean) => {
      if (visible === nextVisible) {
        return;
      }

      visible = nextVisible;
      shell.dataset.visible = nextVisible ? "true" : "false";
    };

    const handlePointerMove = (event: PointerEvent) => {
      target.x = event.clientX;
      target.y = event.clientY;
      setVisible(true);
    };

    const handlePointerLeave = () => {
      setVisible(false);
    };

    const handlePointerDown = () => {
      shell.dataset.pressed = "true";
    };

    const handlePointerUp = () => {
      shell.dataset.pressed = "false";
    };

    shell.dataset.visible = "false";
    shell.dataset.pressed = "false";
    frameId = window.requestAnimationFrame(animate);

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("blur", handlePointerLeave);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("blur", handlePointerLeave);
    };
  }, []);

  return (
    <div className="cursor-aura" ref={shellRef} aria-hidden="true">
      <div className="cursor-aura-glow" ref={glowRef} />
      <div className="cursor-aura-core" ref={coreRef} />
    </div>
  );
}

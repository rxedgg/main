"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LoadingScene } from "@/components/loading-scene";

const MIN_LOADER_MS = 850;

export function RouteLoader() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    setVisible(true);

    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = window.setTimeout(() => {
      setVisible(false);
      timeoutRef.current = null;
    }, MIN_LOADER_MS);

    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [pathname]);

  return (
    <div className={`route-loader ${visible ? "is-visible" : ""}`.trim()} aria-hidden={!visible}>
      <LoadingScene className="loading-screen-overlay" />
    </div>
  );
}

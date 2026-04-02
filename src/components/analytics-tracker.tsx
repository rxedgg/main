"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function track(eventName: string, path: string) {
  const payload = JSON.stringify({ eventName, path });

  if (typeof navigator !== "undefined" && "sendBeacon" in navigator) {
    const blob = new Blob([payload], { type: "application/json" });
    navigator.sendBeacon("/api/analytics", blob);
    return;
  }

  void fetch("/api/analytics", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: payload,
    keepalive: true
  });
}

export function AnalyticsTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const query = searchParams.toString();
    const path = query ? `${pathname}?${query}` : pathname;
    track("page_view", path);
  }, [pathname, searchParams]);

  return null;
}

"use client";

import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type TrackedLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  eventName: string;
  href: ComponentProps<typeof Link>["href"];
  children: ReactNode;
  payload?: Record<string, unknown>;
};

function track(eventName: string, path: string, payload?: Record<string, unknown>) {
  const body = JSON.stringify({
    eventName,
    path,
    payload
  });

  if (typeof navigator !== "undefined" && "sendBeacon" in navigator) {
    const blob = new Blob([body], { type: "application/json" });
    navigator.sendBeacon("/api/analytics", blob);
    return;
  }

  void fetch("/api/analytics", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body,
    keepalive: true
  });
}

export function TrackedLink({
  children,
  className,
  eventName,
  payload,
  href,
  ...rest
}: TrackedLinkProps) {
  function handleClick() {
    track(eventName, typeof href === "string" ? href : href.toString(), payload);
  }

  return (
    <Link {...rest} href={href} className={className} onClick={handleClick}>
      {children}
    </Link>
  );
}

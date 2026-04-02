import type { ReactNode } from "react";

export default function RootTemplate({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return <div className="route-shell route-enter">{children}</div>;
}

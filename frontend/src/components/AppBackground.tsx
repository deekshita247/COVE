import type { ReactNode } from "react";

export default function AppBackground({ children }: { children: ReactNode }) {
  return (
    <div className="app-bg relative min-h-screen">
      <div className="relative z-10">{children}</div>
    </div>
  );
}

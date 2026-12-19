"use client";

import { Theme } from "@astryxdesign/core/theme";
import { arthSutraTheme } from "../arth-sutra";

export function Providers({ children }: { children: React.ReactNode }) {
  return <Theme theme={arthSutraTheme}>{children}</Theme>;
}

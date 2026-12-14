import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AppShell } from "@/components/AppShell";
import { StoreProvider } from "@/state/store";
import "@/styles/tokens.css";
import "./globals.css";

export const metadata: Metadata = { title: "Cache", description: "A product concept. Illustrative data." };

// The Alliance files are not in the repository (licence unconfirmed). Use them only when present; otherwise Inter or the system font.
const fonts = [
  ["Alliance No.1", "AllianceNo1-Medium.otf", 500],
  ["Alliance No.2", "AllianceNo2-Regular.otf", 400],
] as const;
const fontFaces = fonts
  .filter(([, file]) => existsSync(join(process.cwd(), "public/fonts", file)))
  .map(([family, file, weight]) => `@font-face{font-family:"${family}";src:url("/fonts/${file}") format("opentype");font-weight:${weight};font-display:swap}`)
  .join("");

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {fontFaces && <style dangerouslySetInnerHTML={{ __html: fontFaces }} />}
        <StoreProvider>
          <AppShell>{children}</AppShell>
        </StoreProvider>
      </body>
    </html>
  );
}

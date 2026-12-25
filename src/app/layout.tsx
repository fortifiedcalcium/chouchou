import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "next-themes";
import "@fontsource/dela-gothic-one/latin-400.css";
import "@fontsource-variable/figtree";
import "./globals.css";
import { Footer } from "@/components/footer";
import { BottomMenu, Header, Problem, Sky } from "@/components/site";
import { ScallopCutout } from "@/components/photo";

export const metadata: Metadata = {
  title: { default: "Chouchou", template: "%s | Chouchou" },
  description: "Meet every member and collect your favorites.",
};
export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="data-theme">
          <div className="page">
            <Sky />
            <ScallopCutout />
            <Header />
            {children}
            <Footer />
            <Problem />
            <BottomMenu />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}

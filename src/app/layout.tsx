import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import "@fontsource/dela-gothic-one/latin-400.css";
import "@fontsource-variable/figtree";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chouchou",
  description: "Meet every member and collect your favorites.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="data-theme">{children}</ThemeProvider>
      </body>
    </html>
  );
}

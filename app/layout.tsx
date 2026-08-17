import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Artmart OS",
  description: "Art school operations, courses, students and payments in one place.",
  other: { "codex-preview": "development" },
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="hy"><body>{children}</body></html>;
}

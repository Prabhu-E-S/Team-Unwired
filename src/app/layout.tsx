import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Team Unwired | NIT Calicut",
  description: "Team Unwired, the motorsport team of NIT Calicut.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

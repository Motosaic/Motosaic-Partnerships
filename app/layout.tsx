import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Motosaic Partnerships",
  description: "Become a Motosaic dealer partner.",
  icons: { icon: "/logos/bug.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

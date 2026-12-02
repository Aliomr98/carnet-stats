import type { Metadata } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import "./globals.css";

// Polices du design system (docs/design-system.md), auto-hébergées par next/font.
// Ce ne sont pas des polices variables : il faut lister les graisses utilisées.

// Barlow : texte courant (400), labels et boutons (500)
const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500"],
});

// Barlow Condensed : titres (600) et gros chiffres des stats (700)
const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "Carnet de stats",
  description: "Les stats de ton équipe de basket, match par match.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${barlow.variable} ${barlowCondensed.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

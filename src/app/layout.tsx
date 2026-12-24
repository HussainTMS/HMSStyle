import type { Metadata } from "next";
import Link from "next/link";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";

const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-display" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://hmsstyle.com"),
  title: { default: "HMSstyle — Original Art", template: "%s · HMSstyle" },
  description: "Original paintings and art pieces by HMSstyle. Browse the collection and request to buy.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <header className="site-header">
          <div className="container">
            <Link href="/" className="brand">HMS<span>style</span></Link>
            <nav className="nav">
              <Link href="/">Gallery</Link>
            </nav>
          </div>
        </header>
        <main className="container">{children}</main>
        <footer className="site-footer">
          <div className="container">© {new Date().getFullYear()} HMSstyle. All artworks are original and protected by copyright.</div>
        </footer>
      </body>
    </html>
  );
}

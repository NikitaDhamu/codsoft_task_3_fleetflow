import "./globals.css";
import Link from "next/link";

export const metadata = {
  title: "FleetFlow — Every delivery, right on track",
  description: "A clear view of shipments, drivers and deliveries. Keep your delivery operation moving together with FleetFlow.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <nav className="nav-inner" aria-label="Main navigation">
            <Link href="/" className="brand"><span className="brand-mark" aria-hidden="true">F</span> FleetFlow</Link>
            <div className="nav-links">
              <Link href="/dashboard">Dashboard</Link>
              <Link href="/track">Track</Link>
              <a href="/api/auth/signin?callbackUrl=/dashboard">Log in</a>
              <Link href="/register" className="nav-cta">Get started <span aria-hidden="true">↗</span></Link>
            </div>
          </nav>
        </header>
        <main className="site-main">{children}</main>
        <footer className="site-footer">
          <Link href="/" className="footer-brand">FleetFlow</Link>
          <span>Delivery operations, in sync.</span>
          <span>© {new Date().getFullYear()} FleetFlow</span>
        </footer>
      </body>
    </html>
  );
}

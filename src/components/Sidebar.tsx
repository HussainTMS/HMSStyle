"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const links = [
  { href: "/about", label: "About" },
  { href: "/", label: "Art Gallery" },
  { href: "/contact", label: "Contact" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" || pathname.startsWith("/art/") : pathname.startsWith(href);

  return (
    <aside className={`sidebar${open ? " open" : ""}`}>
      <div className="sidebar-top">
        <Link href="/" className="brand">
          HMS<span>style</span>
          <small>Original Art</small>
        </Link>
        <button className="menu-btn" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span /><span /><span />
        </button>
      </div>
      <nav className="side-nav">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className={isActive(l.href) ? "active" : undefined}>
            {l.label}
          </Link>
        ))}
      </nav>
      <div className="sidebar-foot">© {new Date().getFullYear()} HMSstyle</div>
    </aside>
  );
}

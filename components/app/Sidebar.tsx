"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";

type NavItem = {
  label: string;
  href: string;
  icon: string;
};

const items: NavItem[] = [
  { label: "Studio",      href: "/studio",      icon: "auto_awesome" },
  { label: "Calendar",    href: "/calendar",    icon: "calendar_today" },
  { label: "Library",     href: "/library",     icon: "folder_copy" },
  { label: "Brand Voice", href: "/voice",       icon: "record_voice_over" },
  { label: "Podcasts",    href: "/podcast",     icon: "mic" },
  { label: "Connections", href: "/connections", icon: "link" },
  { label: "Analytics",   href: "/analytics",   icon: "insights" },
];

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close drawer whenever the route changes.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Lock body scroll while drawer is open.
  useEffect(() => {
    if (open) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [open]);

  return (
    <>
      {/* Desktop rail */}
      <nav
        aria-label="Primary"
        className="hidden md:flex flex-col items-center py-6 gap-6 h-screen w-[72px] bg-surface border-r border-border-subtle flex-shrink-0 sticky top-0"
      >
        <Link href="/" aria-label="Home" className="mb-4 block">
          <div className="w-10 h-10 rounded-xl overflow-hidden bg-surface-container-low flex items-center justify-center shadow-[0_0_15px_rgba(208,188,255,0.3)]">
            <Image
              src="/stitch-mockups/02-brandwave-logo.svg"
              alt="Brandwave"
              width={28}
              height={28}
            />
          </div>
        </Link>

        <ul className="flex flex-col gap-2 w-full px-2">
          {items.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <li key={item.label}>
                <Link
                  href={item.href}
                  aria-label={item.label}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center justify-center p-2 rounded-xl transition-all duration-200 ease-in-out ${
                    active
                      ? "text-brand-tiktok bg-surface-container-high"
                      : "text-text-secondary hover:text-text-primary hover:bg-surface-container"
                  }`}
                >
                  <Icon name={item.icon} filled={active} />
                </Link>
              </li>
            );
          })}

          <li className="mt-auto pt-4 border-t border-border-subtle">
            <Link
              href="/settings"
              aria-label="Settings"
              aria-current={isActive(pathname, "/settings") ? "page" : undefined}
              className={`flex items-center justify-center p-2 rounded-xl transition-all duration-200 ${
                isActive(pathname, "/settings")
                  ? "text-brand-tiktok bg-surface-container-high"
                  : "text-text-secondary hover:text-text-primary hover:bg-surface-container"
              }`}
            >
              <Icon
                name="settings"
                filled={isActive(pathname, "/settings")}
              />
            </Link>
          </li>
        </ul>

        <div className="mt-auto">
          <div className="w-8 h-8 rounded-full bg-surface-container-high border border-border-subtle overflow-hidden flex items-center justify-center text-xs font-mono text-text-secondary">
            NW
          </div>
        </div>
      </nav>

      {/* Mobile trigger (hamburger) */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open navigation"
        aria-expanded={open}
        className="md:hidden fixed top-3 left-3 z-40 w-10 h-10 rounded-xl bg-surface-card/80 backdrop-blur-md border border-border-subtle flex items-center justify-center text-text-primary active:scale-95 transition-transform"
      >
        <Icon name="menu" />
      </button>

      {/* Mobile drawer */}
      <div
        aria-hidden={!open}
        className={`md:hidden fixed inset-0 z-50 transition-opacity duration-200 ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />
        <nav
          aria-label="Primary"
          className={`absolute top-0 left-0 h-full w-[280px] max-w-[80vw] bg-surface border-r border-border-subtle flex flex-col p-4 gap-2 transition-transform duration-200 ease-out ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between mb-4 px-2">
            <Link
              href="/"
              aria-label="Home"
              className="flex items-center gap-3"
              onClick={() => setOpen(false)}
            >
              <div className="w-10 h-10 rounded-xl overflow-hidden bg-surface-container-low flex items-center justify-center shadow-[0_0_15px_rgba(208,188,255,0.3)]">
                <Image
                  src="/stitch-mockups/02-brandwave-logo.svg"
                  alt="Brandwave"
                  width={28}
                  height={28}
                />
              </div>
              <span className="text-base font-semibold tracking-tight">
                Brandwave
              </span>
            </Link>
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setOpen(false)}
              className="w-8 h-8 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-container transition-colors flex items-center justify-center"
            >
              <Icon name="close" />
            </button>
          </div>

          <ul className="flex flex-col gap-1">
            {items.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                      active
                        ? "text-brand-tiktok bg-surface-container-high"
                        : "text-text-secondary hover:text-text-primary hover:bg-surface-container"
                    }`}
                  >
                    <Icon name={item.icon} filled={active} />
                    <span className="text-sm">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-auto pt-4 border-t border-border-subtle">
            <Link
              href="/settings"
              aria-current={isActive(pathname, "/settings") ? "page" : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                isActive(pathname, "/settings")
                  ? "text-brand-tiktok bg-surface-container-high"
                  : "text-text-secondary hover:text-text-primary hover:bg-surface-container"
              }`}
            >
              <Icon
                name="settings"
                filled={isActive(pathname, "/settings")}
              />
              <span className="text-sm">Settings</span>
            </Link>
          </div>
        </nav>
      </div>
    </>
  );
}

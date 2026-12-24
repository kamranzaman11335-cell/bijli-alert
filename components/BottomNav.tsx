"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BoltIcon, ClockIcon, MapPinIcon } from "./icons";

const ITEMS = [
  { href: "/", label: "Home", Icon: BoltIcon },
  { href: "/map", label: "Map", Icon: MapPinIcon },
  { href: "/schedule", label: "Schedule", Icon: ClockIcon },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-navy-950/90 backdrop-blur"
    >
      <div className="mx-auto flex w-full max-w-md items-stretch gap-2 px-4 py-2.5">
        {ITEMS.map(({ href, label, Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-1 flex-col items-center gap-1 rounded-xl py-1 text-xs font-semibold transition ${
                active ? "text-volt-400" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Icon className="h-5 w-5" />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/dashboard", label: "Home", soon: false, d: "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10" },
  {
    href: "/dashboard/tasks",
    label: "Tasks",
    soon: false,
    d: "M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11",
  },
  { href: "/dashboard/workflows", label: "Workflows", soon: false, d: "M13 2L3 14h9l-1 8 10-12h-9l1-8z" },
  { href: "/dashboard/briefs", label: "Briefs", soon: false, d: "M4 6h16M4 12h16M4 18h10" },
  {
    href: "/dashboard/team",
    label: "Team",
    soon: false,
    d: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M9 7a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M23 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75",
  },
  {
    href: "/dashboard/calendar",
    label: "Calendar",
    soon: false,
    d: "M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
  },
];

const founderItem = {
  href: "/founder",
  label: "Founder",
  soon: false,
  d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
};

export default function NavLinks({ isFounder = false }: { isFounder?: boolean }) {
  const pathname = usePathname();
  const list = isFounder ? [...items, founderItem] : items;
  return (
    <>
      {list.map((it) => {
        const active =
          it.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname.startsWith(it.href);
        return (
          <Link
            key={it.href}
            href={it.href}
            className={active ? "dx-link active" : "dx-link"}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={it.d} />
            </svg>
            <span>{it.label}</span>
            {it.soon && <span className="dx-soon">Soon</span>}
          </Link>
        );
      })}
    </>
  );
}

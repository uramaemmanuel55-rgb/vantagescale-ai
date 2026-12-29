"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const OVERVIEW = "M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z";
const USERS =
  "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M9 7a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M23 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75";
const HOME = "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10";
const DOT = "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z";

const soon = [
  "Organizations",
  "Subscriptions",
  "Revenue",
  "AI usage",
  "Analytics",
  "System health",
  "Audit logs",
  "Settings",
];

function Svg({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

export default function FounderNav() {
  const pathname = usePathname();
  return (
    <>
      <Link
        href="/founder"
        className={pathname === "/founder" ? "dx-link active" : "dx-link"}
      >
        <Svg d={OVERVIEW} />
        <span>Overview</span>
      </Link>
      <Link
        href="/founder/users"
        className={pathname.startsWith("/founder/users") ? "dx-link active" : "dx-link"}
      >
        <Svg d={USERS} />
        <span>Users</span>
      </Link>
      {soon.map((s) => (
        <span key={s} className="dx-link fx-soon fx-hide-m">
          <Svg d={DOT} />
          <span>{s}</span>
          <span className="dx-soon">Soon</span>
        </span>
      ))}
      <Link href="/dashboard" className="dx-link">
        <Svg d={HOME} />
        <span>My app</span>
      </Link>
    </>
  );
}

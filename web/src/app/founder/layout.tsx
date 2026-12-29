import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import FounderNav from "./FounderNav";

async function Shell({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: ok } = await supabase.rpc("is_founder");
  if (ok !== true) redirect("/dashboard");

  const dateText = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date());
  const initial = (user.email ?? "F").charAt(0).toUpperCase();

  return (
    <div className="dx">
      <aside className="dx-side">
        <div className="dx-logo">
          <span className="dx-mark">V</span>
          <div>
            <div className="dx-name">VantageScale AI</div>
            <div className="dx-tag">Automate · Optimize · Scale</div>
          </div>
        </div>
        <FounderNav />
      </aside>

      <div className="dx-main">
        <header className="dx-top">
          <span className="dx-mbrand">Founder</span>
          <span className="fx-date">{dateText}</span>
          <div className="dx-who">
            <span className="dx-avatar">{initial}</span>
            <span className="dx-email">{user.email}</span>
            <span className="fx-role">Founder</span>
          </div>
        </header>
        <div className="dx-content">{children}</div>
      </div>
    </div>
  );
}

export default function FounderLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p style={{ padding: 24 }}>Loading...</p>}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}

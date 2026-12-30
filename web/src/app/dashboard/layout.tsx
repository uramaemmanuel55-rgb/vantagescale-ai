import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import NavLinks from "./NavLinks";
import AssistantWidget from "@/components/AssistantWidget";

async function Shell({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  async function signOut() {
    "use server";
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect("/login");
  }

  const initial = (user.email ?? "?").charAt(0).toUpperCase();
  const { data: founderFlag } = await supabase.rpc("is_founder");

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
        <NavLinks isFounder={founderFlag === true} />
      </aside>

      <div className="dx-main">
        <header className="dx-top">
          <span className="dx-mbrand">VantageScale AI</span>
          <div className="dx-who">
            <span className="dx-avatar">{initial}</span>
            <span className="dx-email">{user.email}</span>
          </div>
          <form action={signOut}>
            <button type="submit" className="dx-out">
              Log out
            </button>
          </form>
        </header>
        <div className="dx-content">{children}</div>
      </div>
      <AssistantWidget loggedIn />
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<p style={{ padding: 24 }}>Loading...</p>}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}

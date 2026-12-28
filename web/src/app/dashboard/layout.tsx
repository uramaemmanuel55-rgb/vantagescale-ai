import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import NavLinks from "./NavLinks";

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

  return (
    <div className="dash">
      <aside className="dash-side">
        <div className="dash-brand">VantageScale AI</div>
        <NavLinks />
      </aside>

      <div className="dash-main">
        <div className="dash-top">
          <div className="dash-who">
            <span className="dash-avatar">{initial}</span>
            <span className="dash-user">{user.email}</span>
          </div>
          <form action={signOut}>
            <button type="submit" className="dash-signout">
              Log out
            </button>
          </form>
        </div>
        <div className="dash-content">{children}</div>
      </div>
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

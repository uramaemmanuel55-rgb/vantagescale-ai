import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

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

  return (
    <div className="dash">
      <aside className="dash-side">
        <div className="dash-brand">VantageScale AI</div>
        <Link className="dash-link" href="/dashboard">
          Home
        </Link>
        <Link className="dash-link" href="/dashboard/tasks">
          Tasks
        </Link>
        <Link className="dash-link" href="/dashboard/documents">
          Documents
        </Link>
        <Link className="dash-link" href="/dashboard/briefs">
          Briefs
        </Link>
        <Link className="dash-link" href="/dashboard/team">
          Team
        </Link>
      </aside>

      <div className="dash-main">
        <div className="dash-top">
          <span className="dash-user">{user.email}</span>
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

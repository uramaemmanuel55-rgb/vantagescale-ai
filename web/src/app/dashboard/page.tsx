import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function DashboardContent() {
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
    <>
      <header>
        <div className="logo">VantageScale AI</div>
        <form action={signOut}>
          <button
            type="submit"
            className="button"
            style={{ border: "none", cursor: "pointer", marginTop: 0 }}
          >
            Log out
          </button>
        </form>
      </header>

      <section className="section">
        <h2>Welcome to your dashboard</h2>
        <p>
          You are logged in as {user.email}. Your business dashboard is being
          built.
        </p>
      </section>
    </>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<p style={{ padding: 24 }}>Loading...</p>}>
      <DashboardContent />
    </Suspense>
  );
}

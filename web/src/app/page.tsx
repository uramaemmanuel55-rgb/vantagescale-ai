import AssistantWidget from "@/components/AssistantWidget";

import Link from "next/link";

export default function Home() {
  return (
    <>
      <header>
        <div className="logo">VantageScale AI</div>
        <nav>
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <Link href="/login">Log in</Link>
          <Link href="/signup" className="button" style={{ marginTop: 0, marginLeft: 25, padding: "10px 18px" }}>
            Sign up
          </Link>
        </nav>
      </header>

      <section className="hero">
        <h1>
          The Intelligence Behind <span>Every Operation.</span>
        </h1>

        <p>
          Transform the way your business operates. VantageScale AI brings
          intelligent automation, operational management and business insights
          together in one powerful platform.
        </p>

        <a href="#features" className="button">
          Explore VantageScale AI
        </a>
      </section>

      <section className="section" id="about">
        <h2>Business Operations, Reimagined.</h2>

        <p>
          VantageScale AI is an intelligent business operations platform
          designed to help organizations simplify repetitive work, coordinate
          activities and make smarter operational decisions.
        </p>
      </section>

      <section className="section" id="features">
        <h2>One Platform. Smarter Operations.</h2>

        <div className="cards">
          <div className="card">
            <h3>AI Operations Assistant</h3>
            <p>
              Turn business requests and instructions into organized
              operational tasks.
            </p>
          </div>

          <div className="card">
            <h3>Workflow Automation</h3>
            <p>
              Design and manage repetitive business processes more efficiently.
            </p>
          </div>

          <div className="card">
            <h3>Task Management</h3>
            <p>
              Organize assignments, monitor progress and coordinate teams.
            </p>
          </div>

          <div className="card">
            <h3>Business Intelligence</h3>
            <p>
              Understand business activity through clear reports and
              operational insights.
            </p>
          </div>
        </div>
      </section>

      <section className="cta">
        <h2>Build a Smarter Way to Operate.</h2>
        <p>The future of business operations starts here.</p>
        <a href="#about" className="button">
          Discover Our Vision
        </a>
      </section>

      <footer>
        <div>VantageScale AI</div>
        The Intelligence Behind Every Operation.
        <br />
        © 2026 VantageScale AI. All rights reserved.
      </footer>
      <AssistantWidget />
    </>
  );
}

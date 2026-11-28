export default function DashboardHome() {
  return (
    <>
      <h1>Welcome to VantageScale AI</h1>
      <p className="dash-sub">
        Your business operations hub. Tasks, documents and AI briefs will
        appear here.
      </p>

      <div className="dash-cards">
        <div className="dash-card">
          <div className="label">Open tasks</div>
          <div className="value">0</div>
        </div>
        <div className="dash-card">
          <div className="label">Documents</div>
          <div className="value">0</div>
        </div>
        <div className="dash-card">
          <div className="label">AI briefs</div>
          <div className="value">0</div>
        </div>
      </div>
    </>
  );
}

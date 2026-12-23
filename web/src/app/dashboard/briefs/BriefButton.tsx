"use client";

import { useFormStatus } from "react-dom";

export default function BriefButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="brief-btn">
      {pending ? "Writing your brief..." : "Write today's brief"}
    </button>
  );
}

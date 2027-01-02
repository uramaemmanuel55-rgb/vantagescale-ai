"use client";

import { useFormStatus } from "react-dom";

export default function RunButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="wf-run">
      {pending ? "Running..." : "Run now"}
    </button>
  );
}

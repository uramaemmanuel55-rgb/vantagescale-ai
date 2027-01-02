"use client";

import { useState } from "react";

type Props = {
  progress: number;
  editable?: boolean;
  onChange?: (value: number) => Promise<void> | void;
};

export default function TaskProgress({
  progress,
  editable = false,
  onChange,
}: Props) {
  const [loading, setLoading] = useState(false);

  const value = Math.max(0, Math.min(100, progress));

  async function update(value: number) {
    if (!onChange) return;

    setLoading(true);

    try {
      await onChange(value);
    } finally {
      setLoading(false);
    }
  }

  const status =
    value === 100
      ? "Completed"
      : value === 0
      ? "Not started"
      : "In progress";

  return (
    <div className="w-full space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4">
      <div className="flex justify-between">
        <span className="text-sm font-semibold text-white">
          Task progress
        </span>

        <span className="font-bold text-sky-400">
          {value}%
        </span>
      </div>

      <div className="h-3 overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-sky-500 transition-all duration-500"
          style={{ width: `${value}%` }}
        />
      </div>

      <div className="flex justify-between text-xs text-slate-400">
        <span>{status}</span>
        <span>{value}/100</span>
      </div>

      {editable && (
        <div className="space-y-2">
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={value}
            disabled={loading}
            onChange={(event) =>
              update(Number(event.target.value))
            }
            className="w-full accent-sky-500"
          />

          <div className="flex flex-wrap gap-2">
            {[0, 25, 50, 75, 100].map((amount) => (
              <button
                key={amount}
                disabled={loading || amount === value}
                onClick={() => update(amount)}
                className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-white hover:bg-slate-800 disabled:opacity-40"
              >
                {amount}%
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

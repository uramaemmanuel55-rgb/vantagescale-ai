"use client";

type Props = {
  progress: number;
  editable?: boolean;
  onChange?: (value: number) => void;
};

export default function TaskProgress({
  progress,
  editable = false,
  onChange,
}: Props) {
  const value = Math.max(0, Math.min(100, progress));

  return (
    <div className="w-full space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-slate-300">Task Progress</span>
        <strong className="text-sky-400">{value}%</strong>
      </div>

      <div className="h-3 overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-sky-500 transition-all"
          style={{ width: `${value}%` }}
        />
      </div>

      {editable && (
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value={value}
          onChange={(e) => onChange?.(Number(e.target.value))}
          className="w-full accent-sky-500"
        />
      )}
    </div>
  );
}

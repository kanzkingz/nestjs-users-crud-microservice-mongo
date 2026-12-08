/** Tiny dependency-free SVG charts. Colors come from the theme CSS variables, so they follow light/dark. */

export function LineChart({ values, labels }: { values: number[]; labels: string[] }) {
  const w = 300, h = 110, pad = 8;
  const max = Math.max(1, ...values), min = Math.min(0, ...values);
  const x = (i: number) => (values.length < 2 ? w / 2 : (i / (values.length - 1)) * w);
  const y = (v: number) => pad + (1 - (v - min) / (max - min || 1)) * (h - pad * 2);
  const pts = values.map((v, i) => [x(i), y(v)] as const);
  // Smooth curve through the points (cardinal spline → cubic béziers).
  const d = pts
    .map(([px, py], i) => {
      if (i === 0) return `M${px},${py}`;
      const [x0, y0] = pts[i - 2] ?? pts[i - 1]!;
      const [x1, y1] = pts[i - 1]!;
      const [x3, y3] = pts[i + 1] ?? [px, py];
      return `C${x1 + (px - x0) / 6},${y1 + (py - y0) / 6} ${px - (x3 - x1) / 6},${py - (y3 - y1) / 6} ${px},${py}`;
    })
    .join("");
  const last = pts.at(-1);
  const peak = values.indexOf(max);

  return (
    <div>
      <svg viewBox={`-6 0 ${w + 12} ${h}`} className="h-28 w-full overflow-visible">
        <path d={`M0,${h / 2 + 18} C${w * 0.3},${h} ${w * 0.6},${h * 0.2} ${w},${h / 2 + 10}`} fill="none" stroke="var(--track)" strokeWidth={2} strokeDasharray="2 5" strokeLinecap="round" />
        <path d={d} fill="none" stroke="var(--accent)" strokeWidth={2.5} strokeLinecap="round" />
        {peak >= 0 && pts[peak] && (
          <circle cx={pts[peak][0]} cy={pts[peak][1]} r={9} fill="var(--accent)" fillOpacity={0.12}>
            <title>{`${labels[peak]}: ${values[peak]}`}</title>
          </circle>
        )}
        {last && <circle cx={last[0]} cy={last[1]} r={4.5} fill="var(--card)" stroke="var(--accent)" strokeWidth={2.5} />}
      </svg>
      <Axis labels={labels.filter((_, i) => i % 3 === 0 || i === labels.length - 1)} />
    </div>
  );
}

export function BarChart({ values, labels, highlightFrom }: { values: number[]; labels: string[]; highlightFrom: number }) {
  const max = Math.max(4, ...values);
  const ticks = [max, Math.round(max / 2), 0];
  return (
    <div className="flex gap-4">
      <div className="flex-1">
        <div className="relative flex h-40 items-end justify-between gap-2">
          <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-line" />
          {values.map((v, i) => (
            <div key={i} className="group relative flex h-full flex-1 items-end justify-center">
              <div
                title={`${labels[i]}: ${v}`}
                className={`w-1.5 rounded-full transition-all group-hover:w-2.5 ${i >= highlightFrom ? "bg-brand" : "bg-track"}`}
                style={{ height: `${Math.max(3, (v / max) * 100)}%` }}
              />
            </div>
          ))}
        </div>
        <div className="mt-3 flex justify-between gap-2 text-xs">
          {labels.map((l, i) => (
            <span key={i} className={`flex-1 text-center ${i >= highlightFrom ? "text-brand" : "text-muted"}`}>
              {l}
            </span>
          ))}
        </div>
      </div>
      <div className="flex h-40 flex-col justify-between text-right text-xs text-muted tabular-nums">
        {ticks.map((t, i) => (
          <span key={i} className="-my-1.5">{t}</span>
        ))}
      </div>
    </div>
  );
}

/** 240° gauge, like a speedometer. `value` is 0–1. */
export function Gauge({ value, children }: { value: number; children?: React.ReactNode }) {
  const r = 80, c = 2 * Math.PI * r, arc = (240 / 360) * c;
  const v = Math.min(1, Math.max(0, value));
  const angle = ((150 + 240 * v) * Math.PI) / 180;
  return (
    <div className="relative mx-auto aspect-square w-48">
      <svg viewBox="0 0 200 200" className="size-full -rotate-[0deg]">
        <circle cx={100} cy={100} r={r} fill="none" stroke="var(--track)" strokeWidth={6} strokeLinecap="round" strokeDasharray={`${arc} ${c}`} transform="rotate(150 100 100)" />
        <circle cx={100} cy={100} r={r} fill="none" stroke="var(--brand)" strokeWidth={6} strokeLinecap="round" strokeDasharray={`${arc * v} ${c}`} transform="rotate(150 100 100)" className="transition-all duration-700" />
        <circle cx={100 + r * Math.cos(angle)} cy={100 + r * Math.sin(angle)} r={6} fill="var(--card)" stroke="var(--brand)" strokeWidth={3} />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

/** Full ring with a centered label. `value` is 0–1. */
export function Ring({ value, color = "var(--accent)", children }: { value: number; color?: string; children?: React.ReactNode }) {
  const r = 86, c = 2 * Math.PI * r;
  const v = Math.min(1, Math.max(0, value));
  return (
    <div className="relative mx-auto aspect-square w-44">
      <svg viewBox="0 0 200 200" className="size-full -rotate-90">
        <circle cx={100} cy={100} r={r} fill="none" stroke="var(--track)" strokeWidth={6} />
        <circle cx={100} cy={100} r={r} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeDasharray={`${c * v} ${c}`} className="transition-all duration-700" />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}

function Axis({ labels }: { labels: string[] }) {
  return (
    <div className="mt-2 flex justify-between text-xs text-muted">
      {labels.map((l, i) => (
        <span key={i}>{l}</span>
      ))}
    </div>
  );
}

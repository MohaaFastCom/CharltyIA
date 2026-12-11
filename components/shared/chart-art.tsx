export type Layer = "structure" | "liquidity" | "orderblock" | "plan";

const closes = [62, 58, 60, 54, 50, 52, 46, 43, 47, 44, 40, 38, 42, 38, 36, 33, 28, 38, 47, 56, 60, 55, 49, 43, 37, 35, 41, 47, 45, 52, 57, 55, 62, 66, 64, 70];
const wicks = [2.2, 1.2, 3, 1.6, 2.6, 1, 2];

const W = 640;
const H = 360;
const STEP = 15.4;
const X = (i: number) => 18 + i * STEP;
const Y = (price: number) => 18 + ((76 - price) / 58) * (H - 36);

const candles = closes.map((close, i) => {
  const open = i === 0 ? 59 : closes[i - 1];
  const high = Math.max(open, close) + wicks[i % wicks.length];
  const low = i === 16 ? 24 : Math.min(open, close) - wicks[(i + 3) % wicks.length];
  return { open, close, high, low };
});

function Tag({ x, y, text, fill = "#e5c99b" }: { x: number; y: number; text: string; fill?: string }) {
  const width = text.length * 6.6 + 14;
  return (
    <g>
      <rect x={x} y={y - 10} width={width} height={20} rx={6} fill={fill} />
      <text x={x + width / 2} y={y + 3.8} textAnchor="middle" fontSize={11} fontWeight={650} fill="#0d0c0b">
        {text}
      </text>
    </g>
  );
}

export function ChartArt({ layers, className }: { layers: Layer[]; className?: string }) {
  const show = (layer: Layer) => ({ opacity: layers.includes(layer) ? 1 : 0, transition: "opacity .35s ease" });

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label="Graphique en chandeliers annoté (exemple)">
      {[66, 54, 42, 30].map((price) => (
        <line key={price} x1={0} x2={W} y1={Y(price)} y2={Y(price)} stroke="rgb(243 226 198 / .08)" />
      ))}

      <g style={show("orderblock")}>
        <rect x={X(16) - 7} y={Y(36)} width={W - X(16) - 4} height={Y(24) - Y(36)} rx={4} fill="rgb(229 201 155 / .16)" stroke="rgb(229 201 155 / .55)" strokeDasharray="4 4" />
        <Tag x={W - 118} y={Y(24) + 14} text="Order block" />
      </g>

      <g style={show("plan")}>
        <rect x={X(25)} y={Y(70)} width={W - X(25) - 8} height={Y(35) - Y(70)} fill="rgb(74 222 128 / .11)" />
        <rect x={X(25)} y={Y(35)} width={W - X(25) - 8} height={Y(22) - Y(35)} fill="rgb(248 113 113 / .16)" />
        {[
          { price: 70, label: "TP", color: "#4ade80" },
          { price: 35, label: "Entry", color: "#f3e2c6" },
          { price: 22, label: "SL", color: "#f87171" },
        ].map((line) => (
          <g key={line.label}>
            <line x1={X(25)} x2={W - 8} y1={Y(line.price)} y2={Y(line.price)} stroke={line.color} strokeWidth={1.4} />
            <Tag x={X(25) - (line.label.length * 6.6 + 20)} y={Y(line.price)} text={line.label} fill={line.color} />
          </g>
        ))}
      </g>

      {candles.map((c, i) => {
        const up = c.close >= c.open;
        return (
          <g key={i} stroke={up ? "#e5c99b" : "#8a7355"} fill={up ? "#e5c99b" : "#0e0d0b"}>
            <line x1={X(i)} x2={X(i)} y1={Y(c.high)} y2={Y(c.low)} />
            <rect x={X(i) - 4.6} y={Y(Math.max(c.open, c.close))} width={9.2} height={Math.max(2, Math.abs(Y(c.open) - Y(c.close)))} rx={1.2} />
          </g>
        );
      })}

      <g style={show("structure")}>
        <line x1={X(8)} x2={X(19)} y1={Y(48)} y2={Y(48)} stroke="#f3e2c6" strokeDasharray="5 4" />
        <Tag x={X(11)} y={Y(48) - 14} text="BOS" />
        <polyline points={`${X(0)},${Y(65)} ${X(8)},${Y(48)} ${X(16)},${Y(24)} ${X(20)},${Y(62)} ${X(25)},${Y(33)} ${X(35)},${Y(72)}`} fill="none" stroke="#f3e2c6" strokeOpacity={0.55} strokeWidth={1.4} />
      </g>

      <g style={show("liquidity")}>
        <line x1={X(11)} x2={X(18)} y1={Y(31.5)} y2={Y(31.5)} stroke="#f3e2c6" strokeWidth={1.4} strokeDasharray="2 4" />
        <circle cx={X(16)} cy={Y(24)} r={11} fill="none" stroke="#f3e2c6" strokeWidth={1.4} />
        <Tag x={X(5)} y={Y(25)} text="Liquidité balayée" />
      </g>
    </svg>
  );
}

import React, { useId, useState, useRef } from "react";
import {
  Box,
  Scan,
  RotateCw,
  Minus,
  Plus,
  Maximize2,
  Minimize2,
  Layers3,
} from "lucide-react";
import { fmt } from "./model.js";

export function HeaderDrawing({ cell }) {
  // End view of each can is projected as an ellipse along the long axis.
  const can = (x, y, angle, key) => (
    <g
      key={key}
      transform={`translate(${x} ${y}) rotate(${angle})`}
      stroke="#77796c"
      strokeWidth="1.12"
      fill="#f4f4ed"
    >
      <path d="M0 -13 L83 -13 C93 -13 93 13 83 13 L0 13 C-11 13 -11 -13 0 -13Z" />
      <path
        d="M0 -12.7 C11 -12.7 11 12.7 0 12.7 M4 -12.7 C15 -12.7 15 12.7 4 12.7 M79 -13 C89 -13 89 13 79 13"
        fill="none"
      />
      <ellipse cx="83" rx="8" ry="13" />
      <ellipse cx="83.5" rx="6.2" ry="10.8" />
      <ellipse cx="85.2" rx="3.8" ry="6.6" fill="#e7e6db" />
      <path d="M11 9.7h62m-66-2h39m-27-18h55" fill="none" strokeWidth=".55" />
      <g strokeWidth=".55">
        {Array.from({ length: 17 }, (_, i) => (
          <path key={i} d={`M${10 + i * 3.7} 12 l4 -4`} />
        ))}
      </g>
    </g>
  );
  return (
    <svg className="hero-drawing" viewBox="0 0 292 125" aria-hidden="true">
      <defs>
        <pattern
          id="hero-dots"
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="1" cy="1" r=".6" fill="#c5c4b9" />
        </pattern>
      </defs>
      <path d="M9 26h274v85H9z" fill="url(#hero-dots)" />
      <g stroke="#aead9f" strokeWidth=".75" fill="none">
        <path d="M36 81l92 30m-91-34-4 9m96 20-3 9 M206 19l24 8m-2-11 15 5 M220 24l10-6" />
        <path d="M42 14h10m-5-5v10m215 82h10m-5-5v10" />
      </g>
      {can(105, 28, 19, 1)}
      {can(87, 40, 19, 2)}
      {can(68, 53, 19, 3)}
      {can(123, 15, 19, 4)}
      <g fontFamily="'IBM Plex Mono',monospace" fontSize="7" fill="#797d71">
        <text x="77" y="100" transform="rotate(18 77 100)">
          {fmt(cell.height)} мм
        </text>
        <text x="232" y="18">
          Ø {fmt(cell.diameter)}
        </text>
      </g>
      <path
        d="m177 75 11 12h34"
        stroke="#c67641"
        fill="none"
        strokeWidth=".9"
      />
      <circle cx="177" cy="75" r="1.8" fill="#da783a" />
      <text
        x="225"
        y="89"
        fill="#ab5932"
        fontFamily="'IBM Plex Mono',monospace"
        fontSize="8.5"
      >
        {cell.format}
      </text>
    </svg>
  );
}
function Axis({ mode }) {
  return (
    <svg
      className="axis"
      width="50"
      height="46"
      viewBox="0 0 50 46"
      aria-hidden="true"
    >
      <g fill="none" strokeWidth="1.4">
        <path d="M19 28l22-6" stroke="#b77a56" />
        <path d="M19 28 6 35" stroke="#6d8379" />
        {mode === "3D" && <path d="M19 28V8" stroke="#7b8493" />}
      </g>
      <g fontSize="7" fontFamily="monospace" fill="#797e75">
        <text x="42" y="23">
          X
        </text>
        <text x="1" y="38">
          Y
        </text>
        {mode === "3D" && (
          <text x="17" y="7">
            Z
          </text>
        )}
      </g>
    </svg>
  );
}
function Dimension({ a, b, label, dy = 0 }) {
  const dx = b[0] - a[0],
    dyLine = b[1] - a[1],
    angle = (Math.atan2(dyLine, dx) * 180) / Math.PI;
  return (
    <g stroke="#81887e" strokeWidth=".62" fill="none">
      <path d={`M${a}L${b}`} />
      {[a, b].map(([x, y], i) => (
        <path key={i} d={`M${x - 1.4},${y + 3}l2.8,-6`} />
      ))}
      <text
        transform={`translate(${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + dy}) rotate(${angle})`}
        textAnchor="middle"
        dy="-3"
        fill="#6e756d"
        stroke="none"
        fontFamily="'IBM Plex Mono',monospace"
        fontSize="6.8"
      >
        {label}
      </text>
    </g>
  );
}
export function PackGraphic({
  result,
  mode,
  rotation,
  zoom,
  pan,
  id,
  onInspect,
}) {
  const { cell, s, p } = result,
    flat = mode === "2D",
    pitch = cell.diameter + 1.3,
    r = cell.diameter / 2;
  const t = rotation % 2 === 0 ? 0.47 : 0.9,
    cs = Math.cos(t),
    sn = Math.sin(t),
    elev = 0.54;
  const project = (x, y, z) =>
    flat
      ? [x * pitch, y * pitch]
      : [
          (cs * x + sn * y) * pitch,
          (-sn * x + cs * y) * pitch * elev - z * Math.sqrt(1 - elev * elev),
        ];
  const top = flat ? 0 : cell.height;
  const corners = [
    [-0.56, -0.56],
    [s - 0.44, -0.56],
    [s - 0.44, p - 0.44],
    [-0.56, p - 0.44],
  ];
  const all = corners.flatMap(([x, y]) => [
    project(x, y, -4),
    project(x, y, top),
  ]);
  const minX = Math.min(...all.map((pt) => pt[0])) - 12,
    maxX = Math.max(...all.map((pt) => pt[0])) + 12;
  const minY = Math.min(...all.map((pt) => pt[1])) - 12,
    maxY = Math.max(...all.map((pt) => pt[1])) + (flat ? 15 : 20);
  const w = (maxX - minX) / zoom,
    h = (maxY - minY) / zoom;
  const view = `${(minX + maxX - w) / 2 + pan.x} ${(minY + maxY - h) / 2 + pan.y} ${w} ${h}`;
  const plate = (z) => corners.map(([x, y]) => project(x, y, z));
  const bottom = plate(-4),
    face = plate(0);
  const items = [];
  for (let i = 0; i < s; i++)
    for (let j = 0; j < p; j++)
      items.push({ i, j, pt: project(i, j, top), end: project(i, j, 0) });
  items.sort((a, b) => a.end[1] - b.end[1]);
  return (
    <svg
      className="pack-svg"
      viewBox={view}
      role="img"
      aria-label={`${mode === "3D" ? "Изометрия" : "Вид сверху"} батареи ${s}S${p}P, ячеек: ${s * p}`}
    >
      <defs>
        {["#f78a4b", "#df7643"].map((color, i) => (
          <linearGradient id={`${id}-body${i}`} key={i}>
            <stop stopColor="#a14d2b" />
            <stop offset=".14" stopColor={color} />
            <stop offset=".39" stopColor={i ? "#f69b5d" : "#ffac6b"} />
            <stop offset=".72" stopColor={color} />
            <stop offset="1" stopColor="#b65730" />
          </linearGradient>
        ))}
        <linearGradient id={`${id}-metal`} x2="20%" y2="100%">
          <stop stopColor="#fff7e7" />
          <stop offset=".55" stopColor="#dddccf" />
          <stop offset="1" stopColor="#b8bbae" />
        </linearGradient>
      </defs>
      {!flat && (
        <polygon
          points={bottom.map(([x, y]) => [x + 2, y + 4].join(",")).join(" ")}
          fill="#68705c"
          opacity=".15"
        />
      )}
      <polygon points={bottom.join(" ")} fill="#4a4e44" />
      {[1, 2, 3, 0].map((i) => (
        <polygon
          key={i}
          points={[
            face[i],
            face[(i + 1) % 4],
            bottom[(i + 1) % 4],
            bottom[i],
          ].join(" ")}
          fill={i === 2 ? "#515447" : "#777969"}
        />
      ))}
      <polygon points={face.join(" ")} fill="#737467" />
      {items.map(({ i, j, pt: [x, y], end: [, base] }) => {
        const ry = flat ? r : r * elev;
        return (
          <g
            key={`${i}-${j}`}
            onPointerEnter={() =>
              onInspect?.(`${i + 1}S · ячейка ${j + 1} из ${p}`)
            }
          >
            {!flat && (
              <>
                <path
                  d={`M${x - r} ${y}H${x + r}V${base}a${r} ${ry} 0 0 1 ${-2 * r} 0Z`}
                  fill={`url(#${id}-body${i % 2})`}
                  stroke="#a45b38"
                  strokeWidth=".34"
                />
                <path
                  d={`M${x - r + 0.3} ${base - 2.5}a${r - 0.3} ${ry} 0 0 0 ${2 * r - 0.6} 0`}
                  stroke="#b0603b"
                  strokeWidth=".6"
                  fill="none"
                />
                <path
                  d={`M${x - r + 0.3} ${y + 2.2}a${r - 0.3} ${ry} 0 0 0 ${2 * r - 0.6} 0`}
                  stroke="#f5ae79"
                  strokeWidth=".8"
                  fill="none"
                />
              </>
            )}
            <ellipse
              cx={x}
              cy={y}
              rx={r}
              ry={ry}
              fill="#f8a56a"
              stroke="#9d5d3a"
              strokeWidth=".55"
            />
            <ellipse
              cx={x}
              cy={y}
              rx={r * 0.82}
              ry={ry * 0.82}
              fill="#e8e6d8"
              stroke="#a37954"
              strokeWidth=".6"
            />
            <ellipse
              cx={x}
              cy={y}
              rx={r * 0.58}
              ry={ry * 0.58}
              fill="#bfc2b6"
              stroke="#7e8579"
              strokeWidth=".42"
            />
            <ellipse
              cx={x}
              cy={y - 0.48}
              rx={r * 0.48}
              ry={ry * 0.48}
              fill={`url(#${id}-metal)`}
              stroke="#93988c"
              strokeWidth=".38"
            />
          </g>
        );
      })}
      <Dimension
        a={project(-0.49, p + 0.15, -8)}
        b={project(s - 0.51, p + 0.15, -8)}
        label={`${s}S`}
        dy={flat ? 0 : 6}
      />
    </svg>
  );
}
export function BatteryView({ result, expanded = false, onExpand }) {
  const [mode, setMode] = useState("3D"),
    [rotation, rotate] = useState(0),
    [zoom, setZoom] = useState(1),
    [inspect, setInspect] = useState(""),
    [pan, setPan] = useState({ x: 0, y: 0 });
  const id = useId().replace(/[^a-z0-9_-]/gi, ""),
    drag = useRef(null);
  const changeMode = (m) => {
    setMode(m);
    setPan({ x: 0, y: 0 });
    setZoom(1);
  };
  return (
    <section className={`panel visual-panel ${expanded ? "expanded" : ""}`}>
      <div className="panel-head">
        <div className="section-label">
          <Box />
          <h2>Модель сборки</h2>
        </div>
        <div className="mode-switch">
          {["3D", "2D"].map((m) => (
            <button
              key={m}
              aria-pressed={mode === m}
              onClick={() => changeMode(m)}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
      <div className="drafting" onPointerLeave={() => setInspect("")}>
        <div className="drawing-heading">
          <span className="status-dot" />
          {mode === "3D" ? "ИЗОМЕТРИЯ" : "ВИД СВЕРХУ"}
        </div>
        <button
          className="expand-icon"
          title={expanded ? "Закрыть модель" : "Развернуть модель"}
          onClick={onExpand}
        >
          {expanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
        </button>
        <div
          className="svg-holder"
          onPointerDown={(e) => {
            drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onPointerMove={(e) => {
            if (drag.current) {
              const svg = e.currentTarget.querySelector("svg"),
                ratio = 1 / (svg.getScreenCTM()?.a || 1);
              setPan({
                x: drag.current.px - (e.clientX - drag.current.x) * ratio,
                y: drag.current.py - (e.clientY - drag.current.y) * ratio,
              });
            }
          }}
        >
          <PackGraphic
            {...{ result, mode, rotation, zoom, pan, id }}
            onInspect={setInspect}
          />
        </div>
        <Axis mode={mode} />
        <div className="drawing-tools">
          {mode === "3D" && (
            <button title="Сменить ракурс" onClick={() => rotate(rotation + 1)}>
              <RotateCw />
            </button>
          )}
          <button
            disabled={zoom <= 0.65}
            title="Уменьшить модель"
            onClick={() => setZoom(Math.max(0.65, zoom - 0.2))}
          >
            <Minus />
          </button>
          <button
            title="Вписать в область"
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
              rotate(0);
            }}
          >
            <Scan />
          </button>
          <button
            disabled={zoom >= 2}
            title="Увеличить модель"
            onClick={() => setZoom(Math.min(2, zoom + 0.2))}
          >
            <Plus />
          </button>
        </div>
      </div>
      <div className="figure-caption">
        <span>
          <i className="cell-swatch" />{" "}
          {inspect || `Li-ion · ${result.cell.format}`}
        </span>
        <span>
          <Layers3 size={14} /> {result.s}S × {result.p}P
        </span>
      </div>
    </section>
  );
}
export function LayoutGraphic({ layout, config, result }) {
  const { width: w, depth: d, r, points } = layout;
  const pad = Math.max(18, Math.max(w, d) * 0.1);
  const stroke = Math.max(w, d) * 0.005;
  return (
    <svg
      className="layout-svg"
      role="img"
      aria-label={`Раскладка в корпусе: ${points.length} мест`}
      viewBox={`${-pad} ${-pad} ${w + pad * 2} ${d + pad * 2}`}
    >
      <g stroke="#51594d" strokeWidth={stroke} fill="#ecebe2">
        {config.shape === "circle" ? (
          <circle cx={w / 2} cy={d / 2} r={w / 2} />
        ) : config.shape === "triangle" ? (
          <path d={`M0 0H${w}L0 ${d}Z`} />
        ) : (
          <rect width={w} height={d} />
        )}
      </g>
      {points.map(({ x, y }, i) => (
        <g
          key={i}
          fill={i < result.count ? "#ec935a" : "#dae0d5"}
          stroke={i < result.count ? "#a96136" : "#9ca796"}
          strokeWidth={stroke * 0.65}
        >
          <circle cx={x} cy={y} r={r} />
          <circle
            cx={x}
            cy={y}
            r={r * 0.65}
            fill={i < result.count ? "#f8d7ad" : "#eff2e8"}
          />
          <circle
            cx={x}
            cy={y}
            r={r * 0.36}
            fill={i < result.count ? "#e3b17a" : "#c8cfbf"}
          />
        </g>
      ))}
      <g
        fontFamily="'IBM Plex Mono',monospace"
        fontSize={pad * 0.41}
        fill="#636d60"
        textAnchor="middle"
      >
        <text x={w / 2} y={-pad * 0.35}>
          {fmt(w)} мм
        </text>
        <text transform={`translate(${-pad * 0.35},${d / 2}) rotate(-90)`}>
          {fmt(d)} мм
        </text>
      </g>
    </svg>
  );
}

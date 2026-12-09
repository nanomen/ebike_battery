const sheetRoot = "https://www.molicel.com/wp-content/uploads/";
const molicel = [
  {
    id: "M35A",
    format: "18650",
    ah: 3.45,
    min: 3.35,
    amps: 10,
    charge: 1.7,
    diameter: 18.6,
    height: 65.2,
    grams: 48,
    weightType: "макс.",
    temperature: "0…60",
    currentNote: "длительный",
    sheet: "INR18650M35A_1.4_Product-Data-Sheet-of-INR-18650-M35A-80096.pdf",
  },
  {
    id: "P28A",
    format: "18650",
    ah: 2.8,
    min: 2.7,
    amps: 35,
    charge: 2.8,
    diameter: 18.6,
    height: 65.2,
    grams: 46,
    weightType: "тип.",
    temperature: "0…60",
    currentNote: "максимальный по паспорту",
    sheet: "INR18650P28A_1.3_Product-Data-Sheet-of-INR-18650-P28A-80093.pdf",
  },
  {
    id: "P42A",
    format: "21700",
    ah: 4.2,
    min: 4,
    amps: 45,
    charge: 4.2,
    diameter: 21.55,
    height: 70.15,
    grams: 70,
    weightType: "макс.",
    temperature: "0…45",
    currentNote: "длительный",
    sheet: "INR21700P42A_1.7_Product-Data-Sheet-of-INR-21700-P42A-80092.pdf",
  },
  {
    id: "P45B",
    format: "21700",
    ah: 4.5,
    min: 4.3,
    amps: 45,
    charge: 4.5,
    diameter: 21.55,
    height: 70.15,
    grams: 70,
    weightType: "макс.",
    temperature: "0…60",
    currentNote: "длительный с отсечкой при 80 °C",
    sheet: "INR21700P45B_1.4_Product-Data-Sheet-of-INR-21700-P45B-80109.pdf",
  },
].map((cell) => ({
  ...cell,
  name: `Molicel ${cell.id}`,
  maker: "Molicel",
  nominal: 3.6,
  maxVoltage: 4.2,
  url: sheetRoot + cell.sheet,
}));

const licModels = [
  { id: "ЛИЦ-1.5", ah: 1.5, nominal: 3.6, amps: 30 },
  { id: "ЛИЦ-2.2", ah: 2.2, nominal: 3.7, amps: 11 },
  { id: "ЛИЦ-2.6", ah: 2.6, nominal: 3.6, amps: 7.8 },
  { id: "ЛИЦ-3.0", ah: 3.0, nominal: 3.7, amps: 6 },
].map((cell) => ({
  ...cell,
  name: cell.id,
  maker: "АО «Энергия»",
  format: "18650",
  maxVoltage: 4.2,
  diameter: 19,
  height: 66,
  sizeEstimate: true,
  chargeMax: cell.ah,
  currentNote: "максимальный по таблице обзора",
  temperature: "0…50",
  url: "https://18650pro.ru/blog/test/eletskiy-litiy-18650/",
}));
export const cells = [...licModels, ...molicel];
export const seriesByVoltage = {
  24: 7,
  36: 10,
  48: 13,
  52: 14,
  60: 16,
  72: 20,
};
export const initial = {
  cellId: "ЛИЦ-3.0",
  voltage: 48,
  target: 12,
  shape: "rectangle",
  width: 270,
  depth: 95,
  height: 80,
  margin: 3,
  gap: 1,
  lattice: "grid",
};
export const shapes = {
  rectangle: "Прямоугольник",
  square: "Квадрат",
  triangle: "Треугольник",
  circle: "Круг",
};
export const fmt = (n, digits = 2) =>
  new Intl.NumberFormat("ru-RU", { maximumFractionDigits: digits }).format(n);
export function sanitize(raw = {}) {
  const config = { ...initial };
  if (!raw || typeof raw !== "object") return config;
  if (cells.some((c) => c.id === raw.cellId)) config.cellId = raw.cellId;
  if (Object.hasOwn(seriesByVoltage, raw.voltage))
    config.voltage = Number(raw.voltage);
  if (Object.hasOwn(shapes, raw.shape)) config.shape = raw.shape;
  if (raw.lattice === "hex") config.lattice = "hex";
  for (const [key, min, max] of [
    ["target", 1, 60],
    ["width", 10, 700],
    ["depth", 10, 700],
    ["height", 10, 250],
    ["margin", 0, 50],
    ["gap", 0, 20],
  ]) {
    if (Number.isFinite(raw[key]))
      config[key] = Math.min(max, Math.max(min, raw[key]));
  }
  return config;
}
export function calculate(config) {
  const cell = cells.find((c) => c.id === config.cellId);
  const s = seriesByVoltage[config.voltage];
  const p = Math.ceil((config.target - 1e-10) / cell.ah);
  const nominal = s * cell.nominal,
    capacity = p * cell.ah,
    count = s * p;
  return {
    cell,
    s,
    p,
    count,
    nominal,
    capacity,
    energy: nominal * capacity,
    full: s * cell.maxVoltage,
    mass: cell.grams ? (count * cell.grams) / 1000 : null,
  };
}
export function pack(config, cell) {
  const { shape, width, height, gap, margin, lattice } = config;
  const depth = shape === "square" || shape === "circle" ? width : config.depth;
  const r = cell.diameter / 2,
    inset = r + margin,
    pitch = cell.diameter + gap;
  const heightFits = height + 1e-8 >= cell.height + margin * 2;
  function inside(x, y) {
    if (
      x < inset - 1e-8 ||
      y < inset - 1e-8 ||
      x > width - inset + 1e-8 ||
      y > depth - inset + 1e-8
    )
      return false;
    if (shape === "circle")
      return (
        Math.hypot(x - width / 2, y - depth / 2) <= width / 2 - inset + 1e-8
      );
    if (shape === "triangle")
      return (
        (width * depth - depth * x - width * y) / Math.hypot(width, depth) >=
        inset - 1e-8
      );
    return true;
  }
  let best = [];
  if (heightFits)
    for (const transpose of [false, true]) {
      const w = transpose ? depth : width,
        d = transpose ? width : depth;
      const dy = lattice === "hex" ? (pitch * Math.sqrt(3)) / 2 : pitch;
      const slackX = Math.max(0, w - 2 * inset) % pitch,
        slackY = Math.max(0, d - 2 * inset) % dy;
      const offsetsX = [0, slackX / 2, slackX, pitch / 2];
      const offsetsY = [0, slackY / 2, slackY];
      for (const ox of offsetsX)
        for (const oy of offsetsY) {
          const points = [];
          for (let row = 0; inset + oy + row * dy <= d - inset + 1e-8; row++) {
            const y = inset + oy + row * dy;
            const stagger = lattice === "hex" && row % 2 ? pitch / 2 : 0;
            for (
              let col = -1;
              inset + ox + stagger + col * pitch <= w - inset + 1e-8;
              col++
            ) {
              const x = inset + ox + stagger + col * pitch;
              const pt = transpose ? { x: y, y: x } : { x, y };
              if (inside(pt.x, pt.y)) points.push(pt);
            }
          }
          if (points.length > best.length) best = points;
        }
    }
  return { width, depth, points: best, r, heightFits };
}

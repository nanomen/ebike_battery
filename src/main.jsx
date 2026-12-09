import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Battery,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Circle,
  Database,
  Folder,
  FolderOpen,
  Frame,
  Github,
  Info,
  Layers3,
  MapPin,
  NotebookText,
  Menu,
  Minus,
  Network,
  PanelLeft,
  Plus,
  RectangleHorizontal,
  Save,
  Settings2,
  SlidersHorizontal,
  Square,
  Triangle,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import {
  calculate,
  cells,
  fmt,
  initial,
  pack,
  sanitize,
  seriesByVoltage,
  shapes,
} from "./model.js";
import { BatteryView, HeaderDrawing, LayoutGraphic } from "./Drawings.jsx";
import { Recycling } from "./Recycling.jsx";
import { Manual } from "./Manual.jsx";
import { Guide, articles } from "./Guide.jsx";
import "@fontsource/inter/cyrillic-400.css";
import "@fontsource/inter/cyrillic-500.css";
import "@fontsource/inter/cyrillic-600.css";
import "@fontsource/inter/cyrillic-700.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "@fontsource/ibm-plex-mono/cyrillic-400.css";
import "./style.css";
const repo = "https://github.com/nanomen/ebike_battery";
const pages = {
  builder: {
    name: "Конструктор",
    title: "Конструктор батареи",
    desc: "Подберите ячейки и рассчитайте параметры аккумулятора для электровелосипеда.",
    icon: SlidersHorizontal,
  },
  layout: {
    name: "Компоновка",
    title: "Компоновка корпуса",
    desc: "Задайте внутренние размеры корпуса и проверьте, сколько ячеек поместится внутри.",
    icon: Frame,
  },
  projects: {
    name: "Мои проекты",
    title: "Мои проекты",
    desc: "Сохранённые варианты батарей и корпусов на этом устройстве.",
    icon: FolderOpen,
  },
  recycling: {
    name: "Карта приёма",
    title: "Куда сдать аккумуляторы",
    desc: "Московские пункты приёма отработанных ячеек и батарей электровелосипедов.",
    icon: MapPin,
  },
  manual: {
    name: "Документация",
    title: "Документация",
    desc: "Как рассчитать батарею, проверить корпус и сохранить свой вариант.",
    icon: NotebookText,
  },
  guide: {
    name: "Справочник",
    title: "Инженерный справочник",
    desc: "Схемы, расчёты и материалы для проектирования аккумулятора.",
    icon: BookOpen,
  },
  library: {
    name: "Библиотека ячеек",
    title: "Библиотека ячеек",
    desc: "Цилиндрические Li-ion ячейки АО «Энергия» и Molicel. Характеристики и источники для расчёта.",
    icon: Database,
  },
};
const getRoute = () => {
  const [page, article] = location.hash.slice(1).split("/");
  return { page: Object.hasOwn(pages, page) ? page : "builder", article };
};
function getStored(key, fallback) {
  try {
    const content = localStorage.getItem(key);
    return content ? JSON.parse(content) : fallback;
  } catch {
    return fallback;
  }
}
function loadProjects() {
  const list = getStored("vb-projects-v1", []);
  return Array.isArray(list)
    ? list
        .filter(
          (v) =>
            v &&
            typeof v.id === "string" &&
            typeof v.name === "string" &&
            v.config,
        )
        .map((v) => ({ ...v, config: sanitize(v.config) }))
    : [];
}
const shapeIcons = {
  rectangle: RectangleHorizontal,
  square: Square,
  triangle: Triangle,
  circle: Circle,
};
function Dialog({ children, onClose, label, wide = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current,
      previous = document.activeElement;
    d.showModal();
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      d.close();
      document.body.style.overflow = before;
      previous?.focus?.();
    };
  }, []);
  return (
    <dialog
      aria-label={label}
      className={wide ? "dialog wide" : "dialog"}
      ref={ref}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="dialog-content">{children}</div>
    </dialog>
  );
}
function Numeric({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  unit,
  steppers = false,
}) {
  const [draft, setDraft] = useState(String(value)),
    [editing, setEditing] = useState(false);
  useEffect(() => {
    if (!editing) setDraft(String(value));
  }, [value, editing]);
  function commit(text) {
    const n = Number(text.replace(",", "."));
    if (text.trim() && Number.isFinite(n) && n >= min && n <= max) onChange(n);
  }
  const increment = (sign) => {
    const val =
      Math.round(Math.max(min, Math.min(max, value + sign * step)) * 100) / 100;
    setDraft(String(val));
    onChange(val);
  };
  return (
    <div className="num-field">
      <label>
        <span className="field-label">{label}</span>
        <span className={`num-input ${steppers ? "stepped" : ""}`}>
          {steppers && (
            <button
              type="button"
              aria-label={`Уменьшить: ${label}`}
              disabled={value <= min}
              onClick={(e) => {
                e.preventDefault();
                increment(-1);
              }}
            >
              <Minus size={15} />
            </button>
          )}
          <input
            aria-label={label}
            type="text"
            inputMode="decimal"
            value={draft}
            onFocus={() => setEditing(true)}
            onChange={(e) => {
              setDraft(e.target.value);
              commit(e.target.value);
            }}
            onBlur={() => {
              setEditing(false);
              const n = Number(draft.replace(",", "."));
              if (draft.trim() && Number.isFinite(n))
                onChange(Math.max(min, Math.min(max, n)));
              setDraft(String(value));
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
            }}
          />
          <span className="input-unit">{unit}</span>
          {steppers && (
            <button
              type="button"
              aria-label={`Увеличить: ${label}`}
              disabled={value >= max}
              onClick={(e) => {
                e.preventDefault();
                increment(1);
              }}
            >
              <Plus size={15} />
            </button>
          )}
        </span>
      </label>
    </div>
  );
}
function Select({ label, value, onChange, children }) {
  return (
    <label className="select-label">
      <span className="field-label">{label}</span>
      <span className="select-wrap">
        <select
          aria-label={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {children}
        </select>
        <ChevronDown size={15} />
      </span>
    </label>
  );
}
function Sidebar({ route, count, opened, onClose }) {
  const nav = (key) => {
    const item = pages[key];
    return (
      <a
        key={key}
        className={`nav-item ${route === key ? "current" : ""}`}
        aria-current={route === key ? "page" : undefined}
        href={`#${key}`}
        onClick={onClose}
      >
        <item.icon size={18} />
        <span>{item.name}</span>
        {key === "projects" && count > 0 && <small>{count}</small>}
      </a>
    );
  };
  return (
    <>
      {opened && (
        <button
          aria-label="Закрыть меню"
          className="nav-scrim"
          onClick={onClose}
        />
      )}
      <aside className={`sidebar ${opened ? "opened" : ""}`}>
        <div className="brand-row">
          <a className="brand" href="#builder" onClick={onClose}>
            <img src="./mark.svg" alt="" />
            <span>
              <b>Вольтбюро</b>
              <small>BATTERY WORKSHOP</small>
            </span>
          </a>
          <button
            className="nav-close"
            aria-label="Закрыть меню"
            onClick={onClose}
          >
            <X />
          </button>
        </div>
        <nav aria-label="Главное меню">
          <div className="nav-label">Мастерская</div>
          {["builder", "layout", "projects"].map(nav)}
          <div className="nav-label second">Материалы</div>
          {["guide", "library", "recycling", "manual"].map(nav)}
        </nav>
        <div className="sidebar-base">
          <a href={repo} target="_blank" rel="noreferrer">
            <Github size={17} />
            GitHub
            <ArrowUpRight size={14} />
          </a>
          <div className="version">
            <span className="version-dot" />
            Вольтбюро <span>v1.0</span>
          </div>
        </div>
      </aside>
    </>
  );
}
function Stats({ result: r }) {
  const stats = [
    {
      label: "Ячеек в сборке",
      val: r.count,
      unit: "шт.",
      icon: Layers3,
      accent: true,
    },
    { label: "Напряжение", val: fmt(r.nominal), unit: "В", icon: Zap },
    { label: "Ёмкость", val: fmt(r.capacity), unit: "А·ч", icon: Battery },
    { label: "Энергия", val: fmt(r.energy, 0), unit: "Вт·ч", icon: Activity },
  ];
  return (
    <div className="stats">
      {stats.map(({ label, val, unit, icon: Icon, accent }) => (
        <div className={`stat ${accent ? "accent" : ""}`} key={label}>
          <div className="stat-label">
            <Icon size={16} />
            <span>{label}</span>
          </div>
          <div className="stat-value">
            {val}
            <small>{unit}</small>
          </div>
        </div>
      ))}
    </div>
  );
}
function Controls({ config: c, result: r, update }) {
  return (
    <section className="panel config-panel">
      <div className="panel-head">
        <div className="section-label">
          <Settings2 />
          <h2>Параметры</h2>
        </div>
      </div>
      <div className="control-body">
        <div className="field">
          <div className="field-label">Формат ячейки</div>
          <div className="format-tabs">
            {["18650", "21700"].map((f) => (
              <button
                key={f}
                aria-pressed={r.cell.format === f}
                onClick={() =>
                  update({ cellId: cells.find((x) => x.format === f).id })
                }
              >
                <span className={`tiny-cell ${f === "21700" ? "large" : ""}`} />
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <Select
            label="Модель ячейки"
            value={c.cellId}
            onChange={(cellId) => update({ cellId })}
          >
            {cells
              .filter((x) => x.format === r.cell.format)
              .map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
          </Select>
          <div className="cell-details">
            {fmt(r.cell.ah * 1000, 0)} мА·ч <i /> {fmt(r.cell.nominal)} В <i />{" "}
            {fmt(r.cell.amps)} А
          </div>
        </div>
        <div className="form-divider" />
        <div className="field">
          <Select
            label="Напряжение системы"
            value={c.voltage}
            onChange={(v) => update({ voltage: Number(v) })}
          >
            {Object.entries(seriesByVoltage).map(([v, s]) => (
              <option key={v} value={v}>
                {v} В · {s}S
              </option>
            ))}
          </Select>
        </div>
        <Numeric
          label="Целевая ёмкость"
          value={c.target}
          min={1}
          max={60}
          step={1}
          unit="А·ч"
          steppers
          onChange={(target) => update({ target })}
        />
      </div>
    </section>
  );
}
function Builder({ config, result, update, expand }) {
  return (
    <>
      <Stats result={result} />
      <div className="builder-grid">
        <Controls {...{ config, result, update }} />
        <div className="preview-column">
          <BatteryView result={result} onExpand={expand} />
          <a className="layout-shortcut" href="#layout">
            <span className="shortcut-icon">
              <Frame size={18} />
            </span>
            <span>Проверить размещение в корпусе</span>
            <ArrowRight size={17} />
          </a>
        </div>
      </div>
      <section className="summary-panel panel">
        <div className="panel-head">
          <div className="section-label">
            <Network />
            <h2>Расчёт сборки</h2>
          </div>
          <span className="config-tag">
            {result.s}S{result.p}P
          </span>
        </div>
        <div className="summary-values">
          <div>
            <small>Последовательно</small>
            <b>
              {result.s} <em>групп</em>
            </b>
          </div>
          <div>
            <small>Параллельно</small>
            <b>
              {result.p} <em>в группе</em>
            </b>
          </div>
          <div>
            <small>Полный заряд</small>
            <b>
              {fmt(result.full)} <em>В</em>
            </b>
          </div>
          <div>
            <small>
              {result.mass === null ? "Ёмкость ячейки" : "Масса ячеек¹"}
            </small>
            <b>
              {result.mass === null ? (
                <>
                  {fmt(result.cell.ah)} <em>А·ч</em>
                </>
              ) : (
                <>
                  {fmt(result.mass)} <em>кг</em>
                </>
              )}
            </b>
          </div>
        </div>
        <details className="explain">
          <summary>
            <Info size={15} />
            Как получен результат
            <ChevronDown size={15} />
          </summary>
          <div>
            <p>
              Класс {config.voltage} В соответствует {result.s}S. Чтобы получить
              не менее {fmt(config.target)} А·ч по ёмкости выбранной модели,
              нужно округлить {fmt(config.target)} / {fmt(result.cell.ah)} вверх
              до {result.p}. Итого {result.s} × {result.p} = {result.count}{" "}
              ячеек.
            </p>
            <p>
              Номинальная энергия равна {fmt(result.nominal)} В ×{" "}
              {fmt(result.capacity)} А·ч = {fmt(result.energy)} Вт·ч.{" "}
              {result.cell.min != null &&
                `По минимальной паспортной ёмкости те же группы дают ${fmt(result.cell.min * result.p)} А·ч.`}{" "}
              Рабочий ток проверяют отдельно по контроллеру, ячейкам, BMS и
              нагреву соединений.
            </p>
            {result.mass !== null && (
              <p>
                ¹ Оценка по массе одной ячейки ({result.cell.grams} г,{" "}
                {result.cell.weightType}). Корпус, проводники и электроника
                добавят массу.
              </p>
            )}
            <a
              className="text-link"
              href={result.cell.url}
              target="_blank"
              rel="noreferrer"
            >
              {result.cell.sheet
                ? `Паспорт ${result.cell.name}`
                : `Характеристики ${result.cell.name} в обзоре 18650pro`}
              <ArrowUpRight size={14} />
            </a>
          </div>
        </details>
      </section>
      <div className="related-title">
        <h2>По теме</h2>
        <a href="#guide">
          Весь справочник <ArrowRight size={14} />
        </a>
      </div>
      <div className="related-grid">
        {articles.slice(0, 3).map((a) => (
          <a className="related" key={a.id} href={`#guide/${a.id}`}>
            <a.icon size={19} />
            <span>{a.title}</span>
            <ChevronRight size={15} />
          </a>
        ))}
      </div>
    </>
  );
}
function Layout({ config: c, result: r, update }) {
  const layout = useMemo(() => pack(c, r.cell), [c, r.cell]);
  const places = layout.points.length,
    missing = r.count - places;
  const field = (key, label, min, max) => (
    <Numeric
      key={key}
      label={label}
      value={c[key]}
      min={min}
      max={max}
      unit="мм"
      onChange={(v) => update({ [key]: v })}
    />
  );
  return (
    <>
      <div className="layout-context">
        <span className="config-tag">
          {r.s}S{r.p}P
        </span>
        <span>
          {r.cell.name} · {r.count} яч.
        </span>
        <a href="#builder">
          Изменить сборку <ArrowRight size={14} />
        </a>
      </div>
      <div className="builder-grid">
        <section className="panel">
          <div className="panel-head">
            <div className="section-label">
              <Settings2 />
              <h2>Параметры корпуса</h2>
            </div>
          </div>
          <div className="control-body">
            <div>
              <div className="field-label">Форма сечения</div>
              <div className="shapes">
                {Object.entries(shapes).map(([key, label]) => {
                  const I = shapeIcons[key];
                  return (
                    <button
                      aria-pressed={c.shape === key}
                      key={key}
                      onClick={() => update({ shape: key })}
                    >
                      <I size={17} />
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="paired">
              {field(
                "width",
                c.shape === "circle"
                  ? "Диаметр"
                  : c.shape === "square"
                    ? "Сторона"
                    : "Ширина",
                10,
                700,
              )}
              {(c.shape === "rectangle" || c.shape === "triangle") &&
                field("depth", "Глубина", 10, 700)}
              {field("height", "Высота отсека", 10, 250)}
            </div>
            <div className="paired">
              {field("margin", "Отступ от стен", 0, 50)}
              {field("gap", "Между ячейками", 0, 20)}
            </div>
            <Select
              label="Укладка"
              value={c.lattice}
              onChange={(lattice) => update({ lattice })}
            >
              <option value="grid">Рядная</option>
              <option value="hex">Сотовая</option>
            </Select>
          </div>
        </section>
        <section className="panel layout-visual">
          <div className="panel-head">
            <div className="section-label">
              <Frame />
              <h2>Раскладка ячеек</h2>
            </div>
            <span className="config-tag">2D</span>
          </div>
          <div className="drafting">
            <span className="drawing-heading">
              <span className="status-dot" />
              ВИД СВЕРХУ
            </span>
            <LayoutGraphic {...{ layout, config: c, result: r }} />
          </div>
          <div className="figure-caption">
            <span>
              <i className="cell-swatch" /> Для сборки
            </span>
            <span>
              <i className="cell-swatch spare" /> Свободные места
            </span>
          </div>
          <div className={`fit-result ${missing > 0 ? "insufficient" : ""}`}>
            <div className="fit-icon">{missing > 0 ? <Info /> : <Check />}</div>
            <div>
              <b>
                {!layout.heightFits
                  ? "Недостаточно высоты"
                  : missing > 0
                    ? `Не хватает ${missing} мест`
                    : "Сборка помещается"}
              </b>
              <p>
                {!layout.heightFits
                  ? `Для ячейки с отступами нужно ${fmt(r.cell.height + 2 * c.margin)} мм.`
                  : `В этой раскладке ${places} мест, для сборки нужно ${r.count}.`}
              </p>
            </div>
          </div>
        </section>
      </div>
      <section className="layout-notes panel">
        <h2>Как читать чертёж</h2>
        {r.cell.sizeEstimate && (
          <p>
            <strong>Габарит для ЛИЦ — Ø 19 × 66 мм.</strong> Для предварительной
            раскладки принят габарит по обозначению 19/66. Перед подбором
            готового корпуса измерьте ячейку в оболочке и держатель.
          </p>
        )}
        <p>
          Расчёт для одного слоя. Все размеры внутренние. Задайте свободный
          отсек после вычета места под BMS, кабели и крепления. Отступ
          применяется ко всем стенкам, включая торцевые.
        </p>
        <p>
          Проверяются две ориентации решётки и несколько смещений. Результат
          показывает найденную вместимость. Более сложная укладка может вместить
          больше ячеек.
        </p>
        <a className="text-link" href="#guide/enclosure">
          Подробнее о геометрии <ArrowRight size={14} />
        </a>
      </section>
    </>
  );
}
function Library({ select }) {
  const [filter, setFilter] = useState("Все");
  return (
    <>
      <div className="filter-tabs">
        {["Все", "ЛИЦ", "18650", "21700"].map((f) => (
          <button
            key={f}
            aria-pressed={f === filter}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>
      <div className="library-grid">
        {cells
          .filter(
            (c) =>
              filter === "Все" ||
              filter === c.format ||
              (filter === "ЛИЦ" && c.sizeEstimate),
          )
          .map((c) => (
            <section key={c.id} className="panel library-card">
              <div className="library-top">
                <span className="small-cell-art">
                  <i />
                  <i />
                </span>
                <div>
                  <small className="article-type">
                    {c.maker} · {c.format}
                  </small>
                  <h2>{c.name}</h2>
                </div>
              </div>
              <dl>
                {[
                  c.min != null
                    ? [
                        "Ёмкость, тип. / мин.",
                        `${fmt(c.ah)} / ${fmt(c.min)} А·ч`,
                      ]
                    : ["Номинальная ёмкость", `${fmt(c.ah * 1000)} мА·ч`],
                  [
                    "Номинал / полный заряд",
                    `${fmt(c.nominal)} / ${fmt(c.maxVoltage)} В`,
                  ],
                  ["Ток разряда", `${c.amps} А`],
                  c.chargeMax != null
                    ? ["Макс. ток заряда", `${fmt(c.chargeMax)} А`]
                    : ["Стандартный ток заряда", `${fmt(c.charge)} А`],
                  ["Температура заряда", `${c.temperature} °C`],
                  [
                    c.sizeEstimate ? "Габарит для раскладки" : "Размер, макс.",
                    `Ø ${fmt(c.diameter)} × ${fmt(c.height)} мм`,
                  ],
                  [
                    "Масса",
                    c.grams ? `${c.grams} г (${c.weightType})` : "Нет данных",
                  ],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="lib-note">
                Ток разряда — {c.currentNote}.{" "}
                {c.sizeEstimate
                  ? "Параметры относятся к версии из обзора 18650pro. Для раскладки принят габарит по обозначению 19/66. Сверьте маркировку своей партии."
                  : "Условия испытаний указаны в паспорте."}
              </p>
              <div className="library-actions">
                <a
                  className="text-link"
                  href={c.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {c.sheet ? "Паспорт PDF" : "Обзор 18650pro"}{" "}
                  <ArrowUpRight size={14} />
                </a>
                <button className="secondary" onClick={() => select(c.id)}>
                  В расчёт <ArrowRight size={14} />
                </button>
              </div>
            </section>
          ))}
      </div>
    </>
  );
}
function App() {
  const [route, setRoute] = useState(getRoute),
    [config, setConfig] = useState(() =>
      sanitize(getStored("vb-draft-v1", initial)),
    ),
    [projects, setProjects] = useState(loadProjects),
    [nav, setNav] = useState(false),
    [modal, setModal] = useState(null),
    [name, setName] = useState(""),
    [notice, setNotice] = useState(""),
    [error, setError] = useState("");
  const result = useMemo(() => calculate(config), [config]);
  const meta = pages[route.page];
  const update = useCallback(
    (patch) => setConfig((c) => sanitize({ ...c, ...patch })),
    [],
  );
  useEffect(() => {
    const handler = () => {
      setRoute(getRoute());
      setNav(false);
      setModal(null);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);
  useEffect(() => {
    document.title = `${meta.title} — Вольтбюро`;
  }, [meta]);
  useEffect(() => {
    try {
      localStorage.setItem("vb-draft-v1", JSON.stringify(config));
    } catch {
      /* Saving a named project reports storage errors. */
    }
  }, [config]);
  useEffect(() => {
    const fn = (e) => {
      if (e.key === "vb-projects-v1" || e.key === null)
        setProjects(loadProjects());
    };
    window.addEventListener("storage", fn);
    return () => window.removeEventListener("storage", fn);
  }, []);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 3200);
    return () => clearTimeout(t);
  }, [notice]);
  useEffect(() => {
    const close = (e) => {
      if (e.key === "Escape") setNav(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  const openSave = () => {
    setName(`Сборка ${result.s}S${result.p}P`);
    setError("");
    setModal({ type: "save" });
  };
  function persist(list) {
    try {
      localStorage.setItem("vb-projects-v1", JSON.stringify(list));
      setProjects(list);
      return true;
    } catch {
      setError(
        "Браузеру не удалось записать проект. Проверьте доступ к локальному хранилищу.",
      );
      return false;
    }
  }
  function save(e) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Введите название проекта.");
      return;
    }
    const entry = {
      id: crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`,
      name: name.trim(),
      date: new Date().toISOString(),
      config,
    };
    if (persist([entry, ...loadProjects()])) {
      setModal(null);
      setNotice("Проект сохранён");
    }
  }
  return (
    <div className="app">
      <a
        href="#main"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main").focus();
        }}
      >
        К содержимому
      </a>
      <Sidebar
        route={route.page}
        count={projects.length}
        opened={nav}
        onClose={() => setNav(false)}
      />
      <div className="workspace">
        <header className="topbar">
          <button
            className="menu-button"
            aria-label="Открыть меню"
            onClick={() => setNav(true)}
          >
            <Menu />
          </button>
          <div className="breadcrumb">
            <PanelLeft size={16} />
            <span>Мастерская</span>
            <span className="slash">/</span>
            <strong>{meta.name}</strong>
          </div>
          <div className="top-actions">
            <span className="local-status">
              <i />
              Локально
            </span>
            <button className="primary" onClick={openSave}>
              <Save size={15} />
              <span>Сохранить проект</span>
            </button>
          </div>
        </header>
        <main id="main" tabIndex="-1">
          <div
            className={`hero ${route.page === "builder" ? "builder-hero" : ""}`}
          >
            <div>
              <h1>{meta.title}</h1>
              <p>{meta.desc}</p>
            </div>
            {route.page === "builder" && <HeaderDrawing cell={result.cell} />}
          </div>
          {route.page === "builder" && (
            <Builder
              {...{ config, result, update }}
              expand={() => setModal({ type: "view" })}
            />
          )}
          {route.page === "layout" && (
            <Layout {...{ config, result, update }} />
          )}
          {route.page === "recycling" && <Recycling />}
          {route.page === "manual" && <Manual chapterId={route.article} />}
          {route.page === "guide" && <Guide articleId={route.article} />}
          {route.page === "library" && (
            <Library
              select={(cellId) => {
                update({ cellId });
                location.hash = "builder";
              }}
            />
          )}
          {route.page === "projects" &&
            (projects.length ? (
              <div className="projects-list">
                {projects.map((p) => {
                  const r = calculate(p.config);
                  return (
                    <section className="project-row panel" key={p.id}>
                      <span className="project-icon">
                        <Folder />
                      </span>
                      <div>
                        <h2>{p.name}</h2>
                        <p>
                          {r.s}S{r.p}P · {r.cell.name} · {fmt(r.capacity)} А·ч
                        </p>
                        <small>
                          {new Date(p.date).toLocaleDateString("ru-RU")}
                        </small>
                      </div>
                      <button
                        className="secondary"
                        onClick={() => {
                          setConfig(p.config);
                          location.hash = "builder";
                          setNotice("Проект открыт");
                        }}
                      >
                        Открыть
                      </button>
                      <button
                        className="icon-button"
                        aria-label={`Удалить проект ${p.name}`}
                        onClick={() => {
                          setError("");
                          setModal({ type: "delete", project: p });
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </section>
                  );
                })}
              </div>
            ) : (
              <div className="panel empty-state">
                <FolderOpen size={34} />
                <h2>Пока нет сохранённых проектов</h2>
                <p>
                  Сохраните текущую сборку, чтобы позже вернуться к её
                  параметрам и корпусу.
                </p>
                <button className="primary" onClick={openSave}>
                  <Save size={15} />
                  Сохранить проект
                </button>
              </div>
            ))}
        </main>
      </div>
      {notice && (
        <div className="toast" role="status">
          <Check size={16} />
          {notice}
        </div>
      )}
      {modal && (
        <Dialog
          label={
            modal.type === "view"
              ? "Увеличенная модель"
              : modal.type === "save"
                ? "Сохранение проекта"
                : "Удаление проекта"
          }
          wide={modal.type === "view"}
          onClose={() => setModal(null)}
        >
          {modal.type === "view" ? (
            <BatteryView
              result={result}
              expanded
              onExpand={() => setModal(null)}
            />
          ) : (
            <>
              <div className="modal-head">
                <h2>
                  {modal.type === "save"
                    ? "Сохранить проект"
                    : "Удалить проект?"}
                </h2>
                <button
                  className="icon-button"
                  aria-label="Закрыть окно"
                  onClick={() => setModal(null)}
                >
                  <X size={18} />
                </button>
              </div>
              {modal.type === "save" ? (
                <form onSubmit={save}>
                  <p className="muted">
                    Параметры батареи и корпуса сохранятся в этом браузере.
                  </p>
                  <label className="field-label">
                    Название проекта
                    <input
                      autoFocus
                      maxLength="80"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="text-input"
                    />
                  </label>
                  {error && <p role="alert">{error}</p>}
                  <div className="modal-actions">
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => setModal(null)}
                    >
                      Отмена
                    </button>
                    <button className="primary">
                      <Save size={15} />
                      Сохранить
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <p className="muted">
                    Сохранённая копия «{modal.project.name}» будет удалена с
                    этого устройства.
                  </p>
                  {error && <p role="alert">{error}</p>}
                  <div className="modal-actions">
                    <button
                      className="secondary"
                      autoFocus
                      onClick={() => setModal(null)}
                    >
                      Отмена
                    </button>
                    <button
                      className="primary"
                      onClick={() => {
                        if (
                          persist(
                            loadProjects().filter(
                              (p) => p.id !== modal.project.id,
                            ),
                          )
                        ) {
                          setModal(null);
                          setNotice("Проект удалён");
                        }
                      }}
                    >
                      Удалить
                    </button>
                  </div>
                </>
              )}
            </>
          )}
        </Dialog>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);

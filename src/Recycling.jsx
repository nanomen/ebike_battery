import React, { useState, useRef, useEffect } from "react";
import {
  MapPin,
  Map,
  Search,
  ArrowUpRight,
  LocateFixed,
  Clock3,
  Phone,
  Route,
  Info,
  ChevronRight,
} from "lucide-react";
import { points, checkedOn, mapQuery } from "./collectionPoints.js";
const filters = [
  ["all", "Все пункты"],
  ["pack", "Батарея от 1 кг"],
  ["piece", "Поштучно"],
  ["bulk", "Партия от 45 кг"],
];
function Details({ place }) {
  const [lon, lat] = place.point;
  return (
    <section className="point-detail" aria-label="Условия выбранного пункта">
      <div className="point-heading">
        <div>
          <span className="subtle-label">{place.area}</span>
          <h2>{place.operator}</h2>
        </div>
        <a
          className="secondary"
          href={`https://yandex.ru/maps/?rtext=~${lat},${lon}&rtt=auto`}
          target="_blank"
          rel="noreferrer"
        >
          <Route size={15} />
          Маршрут
        </a>
      </div>
      <p className="point-address">
        <MapPin size={16} /> {place.address}
      </p>
      <p className="point-conditions">{place.conditions}</p>
      <div className="contact-lines">
        <span>
          <Clock3 />
          {place.hours}
        </span>
        <a href={"tel:" + place.phone.replace(/[^+\d]/g, "")}>
          <Phone />
          {place.phone}
        </a>
      </div>
      <div className="point-sources">
        <a href={place.source} target="_blank" rel="noreferrer">
          Правила приёма <ArrowUpRight />
        </a>
        <a href={place.addressSource} target="_blank" rel="noreferrer">
          Адрес у оператора <ArrowUpRight />
        </a>
      </div>
    </section>
  );
}
export function Recycling() {
  const [kind, setKind] = useState("all"),
    [search, setSearch] = useState(""),
    [selected, setSelected] = useState(null);
  const panel = useRef(null),
    stage = useRef(null),
    [size, setSize] = useState([580, 360]);
  const visible = points.filter(
    (p) =>
      (kind === "all" || p.kind === kind) &&
      `${p.operator} ${p.area} ${p.address}`
        .toLocaleLowerCase("ru")
        .includes(search.trim().toLocaleLowerCase("ru")),
  );
  const current = visible.find((p) => p.id === selected);
  useEffect(() => {
    if (!stage.current) return;
    const observer = new ResizeObserver(([entry]) =>
      setSize([entry.contentRect.width, entry.contentRect.height]),
    );
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, [visible.length > 0]);
  const query = visible.length
    ? mapQuery(current ? [current] : visible, ...size)
    : "";
  function pick(id) {
    setSelected(id);
    if (panel.current && window.innerWidth <= 760)
      panel.current.scrollIntoView({ block: "start" });
  }
  return (
    <>
      <div className="collection-filters" aria-label="Вид сдачи">
        {filters.map(([id, label]) => (
          <button
            key={id}
            aria-pressed={kind === id}
            onClick={() => {
              setKind(id);
              setSelected(null);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="collection-grid">
        <div ref={panel} className="panel map-panel">
          <div className="panel-head">
            <div className="section-label">
              <Map />
              <h2>{current ? current.area : "Карта Москвы"}</h2>
            </div>
            {current ? (
              <button className="map-back" onClick={() => setSelected(null)}>
                <LocateFixed size={14} />К обзору
              </button>
            ) : (
              <span className="map-count" aria-live="polite">
                Пунктов: {visible.length}
              </span>
            )}
          </div>
          {visible.length > 0 ? (
            <>
              <div className="map-stage" ref={stage}>
                <iframe
                  title={
                    current
                      ? `Яндекс Карта — ${current.operator}, ${current.area}`
                      : "Яндекс Карта пунктов приёма в Москве"
                  }
                  src={`https://yandex.ru/map-widget/v1/?${query}`}
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
              <div className="map-caption">
                <span>Яндекс Карты</span>
                <a
                  href={`https://yandex.ru/maps/213/moscow/?${query}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Открыть отдельно <ArrowUpRight size={13} />
                </a>
              </div>
              {current ? (
                <Details place={current} />
              ) : (
                <div className="map-explanation">
                  <h2>Что можно сдать</h2>
                  <p>
                    Для целой батареи электровелосипеда у «ПАК» указан порог от
                    1 кг. Отдельные ячейки принимает «Сборка», крупные партии —
                    «ВторБаза» по записи.
                  </p>
                  <p>
                    Выберите адрес в списке, чтобы увидеть метку крупнее,
                    условия, телефон и маршрут. Если корпус повреждён или
                    вздулся, порядок передачи согласуйте с оператором до
                    перевозки.
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="map-empty">
              <MapPin />
              <p>Адресов по запросу не найдено.</p>
              <button
                className="secondary"
                onClick={() => {
                  setSearch("");
                  setKind("all");
                  setSelected(null);
                }}
              >
                Показать все пункты
              </button>
            </div>
          )}
        </div>
        <section className="panel directory">
          <div className="panel-head">
            <div className="section-label">
              <MapPin />
              <h2>Пункты приёма</h2>
            </div>
          </div>
          <label className="directory-search">
            <Search size={15} />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setSelected(null);
              }}
              placeholder="Район, улица, организация"
              aria-label="Поиск пункта приёма"
            />
          </label>
          <div className="directory-list">
            {visible.map((p) => (
              <button
                aria-pressed={current?.id === p.id}
                key={p.id}
                onClick={() => pick(p.id)}
              >
                <div>
                  <span className="directory-area">{p.area}</span>
                  <strong>{p.operator}</strong>
                  <span>{p.address}</span>
                  <small>{p.label}</small>
                </div>
                <ChevronRight size={16} />
              </button>
            ))}
          </div>
        </section>
      </div>
      <p className="checked-note">
        <Info size={14} /> Адреса и условия сверены с сайтами операторов{" "}
        {checkedOn} года.
      </p>
    </>
  );
}

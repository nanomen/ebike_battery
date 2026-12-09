const pak = {
  operator: "ПАК",
  kind: "pack",
  label: "Li-ion от 1 кг",
  phone: "+7 (499) 112-01-82",
  hours: "Ежедневно 09:00–20:00",
  conditions:
    "Принимают у частных лиц литий-ионные аккумуляторы от 1 кг, в том числе от электровелосипедов и самокатов. На странице приёма указан целый корпус. Условия и оценку конкретной батареи можно уточнить по телефону.",
  source: "https://priem-akkumulyatora.ru/utilizaciya-li-ion-akkumulyatorov/",
  addressSource: "https://priem-akkumulyatora.ru/kontakty/",
};
const sborka = {
  operator: "Экоцентр «Сборка»",
  kind: "piece",
  label: "Поштучный приём",
  phone: "+7 (499) 490-42-58",
};
const baza = {
  operator: "ВторБаза",
  kind: "bulk",
  label: "Партии от 45 кг",
  phone: "+7 (499) 112-01-23",
  hours: "Ежедневно 09:00–20:00",
  conditions:
    "Скупка отработанных Li-ion и Li-polymer. В таблице скупки указан вес партии от 45 кг. Оператор просит предварительно записаться и согласовать состав партии.",
  source:
    "https://vtorbaza.com/priem-cvetmet-moskva-i-oblast/skupka-akkumulyatorov-sdat-bu/utilizaciya-litievyh-akb/",
  addressSource: "https://vtorbaza.com/punkt-priema-loma-msk/",
};
// The operators’ location pages link the map pins for these addresses. Coordinates are longitude, latitude.
export const points = [
  {
    ...pak,
    id: "koptevo",
    area: "Коптево",
    address: "Коптевская ул., вл. 75",
    point: [37.518794, 55.833511],
  },
  {
    ...pak,
    id: "kolomenskaya",
    area: "Коломенская",
    address: "Коломенская ул., 1",
    point: [37.708167, 55.684681],
  },
  {
    ...pak,
    id: "ochakovo",
    area: "Очаково-Матвеевское",
    address: "ул. Генерала Дорохова, 16",
    point: [37.448932, 55.696818],
  },
  {
    ...pak,
    id: "golyanovo",
    area: "Гольяново",
    address: "Иркутская ул., 7",
    point: [37.784452, 55.818442],
  },
  {
    ...sborka,
    id: "chistye",
    area: "Чистые пруды",
    address: "Потаповский пер., 5, стр. 2",
    point: [37.640198, 55.7618],
    hours: "Пн–пт 11:00–21:00, сб–вс 11:00–20:00",
    conditions:
      "В списке приёма указаны батарейки и аккумуляторы, в том числе от техники. Лимит — до 10 штук за визит. Вход с левого торца здания. Для крупной тяговой батареи уточните габариты у администратора.",
    source:
      "https://docs.google.com/spreadsheets/d/19ChAHF68Y2DQ-nbVuAG8z5M1U6PG4n8k-t7XWd4Jrkg/edit",
    addressSource:
      "https://ecosborka.ru/contact/ekotsentr-na-chistykh-prudakh/",
  },
  {
    ...sborka,
    id: "vetkina",
    area: "Марьина Роща",
    address: "ул. Веткина, 2Г, стр. 1",
    point: [37.620986, 55.803211],
    hours: "Пт–пн 12:00–20:00",
    conditions:
      "На складе отдельно собирают батарейки и аккумуляторы, в том числе от техники. Вт–чт — дни отгрузки. Для батареи в сборе согласуйте размер и состояние до поездки.",
    source:
      "https://docs.google.com/spreadsheets/d/1fZA6ftnF3yDaN5u2LGVWL4GrwE-9ALhlCXQd76fI6F8/edit",
    addressSource: "https://ecosborka.ru/contact/sklad/",
  },
  {
    ...baza,
    id: "altufyevo",
    area: "Алтуфьевский",
    address: "Алтуфьевское ш., 55",
    point: [37.5850562, 55.8718579],
  },
  {
    ...baza,
    id: "rechnikov",
    area: "Нагатинский Затон",
    address: "ул. Речников, 7",
    point: [37.695877, 55.685222],
  },
  {
    ...baza,
    id: "silikatny",
    area: "Хорошёво",
    address: "2-й Силикатный пр., 7А",
    point: [37.5042299, 55.768795],
  },
];
export const checkedOn = "9 декабря 2026";
export function mapQuery(visible, width, height) {
  const xs = visible.map((v) => v.point[0]);
  // Use Web Mercator to fit both axes, including tall north–south subsets on a phone.
  const ys = visible.map((v) =>
    Math.log(Math.tan(Math.PI / 4 + (v.point[1] * Math.PI) / 360)),
  );
  const west = Math.min(...xs),
    east = Math.max(...xs),
    north = Math.max(...ys),
    south = Math.min(...ys);
  const lon = (west + east) / 2,
    lat =
      ((Math.atan(Math.exp((north + south) / 2)) - Math.PI / 4) * 360) /
      Math.PI;
  const worldX = (east - west) / 360,
    worldY = (north - south) / (2 * Math.PI);
  const fit = Math.min(
    (width - 64) / (256 * worldX),
    (height - 100) / (256 * worldY),
  );
  const zoom =
    visible.length === 1
      ? 16
      : Math.max(7, Math.min(15, Math.floor(Math.log2(Math.max(1, fit)))));
  return new URLSearchParams({
    ll: `${lon.toFixed(6)},${lat.toFixed(6)}`,
    z: String(zoom),
    l: "map",
    pt: visible.map((v) => v.point.join(",")).join("~"),
  }).toString();
}

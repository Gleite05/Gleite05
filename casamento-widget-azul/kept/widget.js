// Contagem para o casamento: 9 de outubro de 2027. Vidro fosco sobre azul-marinho, alianças, folha de calendário.
const M = Modifier, P = ColorProvider, { Normal, SemiBold, Bold } = FontWeight, middle = Alignment.CenterVertically;
const fade = (color, alpha) => (typeof color === "string" ? Color(color) : color).copy({ alpha });
const K = {
  top: P("#1F3B70", "#16294F"), bottom: P("#0B1733", "#060C1C"),
  ink: P("#FFFFFF", "#F2F6FF"), soft: P("#D3DEF5", "#C3D0EA"),
  glass: P(fade("#FFFFFF", 0.12), fade("#FFFFFF", 0.08)), rim: P(fade("#FFFFFF", 0.34), fade("#FFFFFF", 0.22)),
  blobA: P("#2A4F8E", "#1E3C72"), blobB: P("#162E62", "#0F2148"),
  accent: P("#9CC2FF", "#8DB6FF"), onAccent: P("#0B1733", "#0B1733"), track: P(fade("#FFFFFF", 0.18), fade("#FFFFFF", 0.16)),
  gold: P("#D9AE55", "#E3B95F"), gold2: P("#F2CF7C", "#F5D688"), gem: P("#FFFFFF", "#FFFFFF"),
};
const WED = { y: 2027, m: 10, d: 9 }, START = [2026, 12, 18], LOC = "pt-PT";

// DATES, from start.js, as they are
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const nextOccurrence = (month, n, now, zone) => { const today = dayOf(now, zone), year = partsOf(today).year; for (let y = year; y <= year + 8; y++) { const day = dayAt(y, +month, +n); if (day >= today && partsOf(day).n === +n) return day; } return undefined; };
const daysInMonth = (year, month) => partsOf(dayAt(year, month + 1, 0)).n;
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
// Whole months and days from day a to day b (a <= b).
const span = (a, b) => { const p = partsOf(a), q = partsOf(b), add = k => { const y = p.year + Math.floor((p.month - 1 + k) / 12), mo = (p.month - 1 + k) % 12 + 1; return dayAt(y, mo, Math.min(p.n, daysInMonth(y, mo))); };
  let m = (q.year - p.year) * 12 + q.month - p.month; if (add(m) > b) m--; return [m, b - add(m)]; };
const plural = (n, one, many) => n + " " + (n === 1 ? one : many);
const spanWords = (m, d) => { const y = Math.floor(m / 12), mm = m % 12, parts = [y ? plural(y, "ano", "anos") : null, mm ? plural(mm, "mês", "meses") : null, d || (!y && !mm) ? plural(d, "dia", "dias") : null].filter(Boolean);
  return parts.length > 1 ? parts.slice(0, -1).join(", ") + " e " + parts[parts.length - 1] : parts[0]; };

// SYSTEM
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const big = (text, most, m = M) => Text(String(text), m, { fontSize: most, fontWeight: Bold, color: K.ink, letterSpacing: 0, maxLines: 1, autoSize: TextAutoSize.StepBased({ minFontSize: 28, maxFontSize: most }) });
const pair = (title, meta, m = M) => Column(m, { verticalArrangement: Arrangement.spacedBy(4) }, say(title, 17, SemiBold, K.ink), say(meta, 13, Normal, K.soft, M, { maxLines: 2 }));
const RINGS = [[0, "M5 31a12 12 0 1 0 24 0a12 12 0 1 0-24 0M9 31a8 8 0 1 1 16 0a8 8 0 1 1-16 0"], [1, "M19 31a12 12 0 1 0 24 0a12 12 0 1 0-24 0M23 31a8 8 0 1 1 16 0a8 8 0 1 1-16 0"], [2, "M17 5l5 6-5 6-5-6z"]];
const rings = s => Canvas(M.size(s), { viewport: [48, 48] }, d => RINGS.forEach(([t, p]) => d.drawPath({ path: Path(p), color: [K.gold, K.gold2, K.gem][t] })));

widget = {
  initialState: {}, refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, tight = W < 150 || H < 130, O = tight ? 6 : 8, I = tight ? 10 : 12;
    const today = dayOf(ctx.now, ctx.timeZone), wed = dayAt(WED.y, WED.m, WED.d), left = wed - today, phase = left > 0 ? "before" : left === 0 ? "today" : "after";
    // Before: one dot per day since the widget began, the days left lit. After: the year to the next anniversary.
    let total, gone, nextAnn;
    if (phase === "after") { nextAnn = nextOccurrence(WED.m, WED.d, ctx.now, ctx.timeZone); const prev = nextAnn === today ? today : dayAt(partsOf(nextAnn).year - 1, WED.m, WED.d); if (nextAnn === today) nextAnn = dayAt(partsOf(today).year + 1, WED.m, WED.d); total = nextAnn - prev; gone = today - prev; }
    else { const s = Math.min(dayAt(...START), today); total = Math.max(1, wed - s); gone = today - s; }
    const n = Math.abs(left), num = n.toLocaleString(LOC), [sm, sd] = phase === "after" ? span(wed, today) : span(today, wed);
    const label = phase === "after" ? "Casados há" : "Casamento", count = phase === "today" ? "Hoje" : num + (n === 1 ? " dia" : " dias");
    const sub = phase === "before" ? (n === 1 ? "dia para o casamento" : "dias para o casamento") : phase === "today" ? "é o casamento" : n === 1 ? "dia de casados" : "dias de casados";
    const breakdown = phase === "today" ? sayDay(wed, LOC, { weekday: "long" }) : sm ? spanWords(sm, sd) : sayDay(wed, LOC, { weekday: "long" });
    const shortDate = WED.d + " " + sayDay(wed, LOC, { month: "short" }).replace(".", "") + " " + WED.y;

    const leaf = w => Column(M.width(w).background(K.accent, RoundedCornerShape(16)).padding({ vertical: 10 }).semantics({ contentDescription: sayDay(wed, LOC, { day: "numeric", month: "long", year: "numeric" }) }), { horizontalAlignment: Alignment.CenterHorizontally },
      say(sayDay(wed, LOC, { month: "short" }).replace(".", "").toUpperCase(), 13, SemiBold, K.onAccent), say(WED.d, 28, Bold, K.onAccent), say(WED.y, 13, Normal, K.onAccent));
    const title = (s, m = M) => Row(m.fillMaxWidth(), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(8) }, rings(s), say(label, 15, Normal, K.soft, M.weight(1)));
    const field = (rw, rh, m) => { let c = 4, p = 0; for (let k = 4; k <= total; k++) { const q = Math.min(rw / k, rh / Math.ceil(total / k), 22); if (q >= p) [c, p] = [k, q]; }
      return Box(m, { contentAlignment: Alignment.BottomStart }, Dots(M.fillMaxSize().semantics({ contentDescription: phase === "after" ? (nextAnn - today) + " dias para o aniversário" : n + " de " + total + " dias por passar" }),
        { data: Array.from({ length: total }, (_, i) => (i < gone ? 0 : 1)), columns: c, gap: 0.3, shape: "circle", color: K.accent, empty: K.track })); };
    const caption = phase === "after" ? plural(nextAnn - today, "dia", "dias") + " para o aniversário" : "um ponto por cada dia";

    // Layers: the navy ground, two soft blobs for the glass to sit on, then one frosted pane that holds the words.
    const blobs = Canvas(M.matchParentSize(), { viewport: [100, 100], contentScale: ContentScale.FillBounds }, d => { d.drawCircle({ color: K.blobA, radius: 34, center: Offset(88, 16) }); d.drawCircle({ color: K.blobB, radius: 28, center: Offset(10, 92) }); });
    const pane = content => Box(M.fillMaxSize().padding(O).clip(WidgetCornerShape).background(K.glass).border(1.5, K.rim, WidgetCornerShape).padding(I), content);
    const root = content => Surface({ color: Brush.verticalGradient([K.top, K.bottom]), contentColor: K.ink }, Box(M.fillMaxSize(), blobs, pane(content)));
    const cw = W - 2 * (O + I), ch = H - 2 * (O + I);

    if (H < 160 && f !== "small" && f !== "tall") return root(Row(M.fillMaxSize(), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(12) },
      rings(40), Column(M.weight(1), { verticalArrangement: Arrangement.spacedBy(2) }, say(phase === "after" ? label : label + " · " + shortDate, 13, Normal, K.soft), big(count, 34))));
    if (f === "small") return root(Column(M.fillMaxSize(), rings(36), Spacer(M.weight(1)), big(phase === "today" ? count : num, 48, M.weight(1, false)), say(sub, 13, Normal, K.soft, M, { maxLines: 2 })));
    if (f === "wide") return root(Row(M.fillMaxSize(), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(12) },
      Column(M.weight(1).fillMaxHeight(), title(32), Spacer(M.weight(1)), big(count, 48, M.weight(1, false)), say(breakdown, 13, Normal, K.soft, M, { maxLines: 2 })), leaf(68)));
    if (f === "tall") return root(Column(M.fillMaxSize(), rings(36), Spacer(M.height(8)), big(phase === "today" ? count : num, 48, M.weight(1, false)), say(sub, 13, Normal, K.soft, M, { maxLines: 2 }),
      field(cw, ch - 230, M.weight(1).fillMaxWidth().padding({ vertical: 12 })), say(phase === "after" ? caption : shortDate, 13, SemiBold, K.ink, M, { maxLines: 2 })));
    const xl = H >= 480, headH = 140, factsH = xl ? 84 : 0, wk = Math.ceil(n / 7), we = Math.floor((n + partsOf(today).weekday) / 7);
    const facts = phase === "before" ? Row(M.fillMaxWidth().padding({ top: 12 }), pair(wk, wk === 1 ? "semana" : "semanas", M.weight(1)), pair(we, we === 1 ? "fim de semana" : "fins de semana", M.weight(1)))
      : Row(M.fillMaxWidth().padding({ top: 12 }), pair(sayDay(wed, LOC, { weekday: "long" }), "o dia do sim", M.weight(1)), pair(shortDate, "a data", M.weight(1)));
    return root(Column(M.fillMaxSize(),
      Row(M.fillMaxWidth(), { horizontalArrangement: Arrangement.spacedBy(12) }, Column(M.weight(1), title(32), Spacer(M.height(8)), big(count, 48), say(breakdown, 13, Normal, K.soft, M, { maxLines: 2 })), leaf(72)),
      field(cw, ch - headH - factsH - 56, M.weight(1).fillMaxWidth().padding({ top: 16, bottom: 8 })), say(caption, 13, Normal, K.soft), xl ? facts : null));
  },
};

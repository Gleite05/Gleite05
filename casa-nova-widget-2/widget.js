// Casa nova: dias até 26 dez (em princípio) e, ao lado, até 31 dez (no máximo), 2026.
const M = Modifier, P = ColorProvider, { Normal, SemiBold, Bold } = FontWeight, middle = Alignment.CenterVertically;
const K = { ground: P("#13213F", "#0B1429"), ink: P("#FFFFFF", "#FFFFFF"), soft: P("#C9D3EA", "#B7C2DB"), box: P("#1E2F55", "#172446"), line: P("#5A6E99", "#465A84"),
  accent: P("#F2B84B", "#F2B84B"), track: P("#2C3F69", "#22345A"), side: P("#C98A2E", "#C98A2E"), lid: P("#F2C46B", "#F2C46B"), tape: P("#FFE7B3", "#FFE7B3") };
const YEAR = 2026, MONTH = 12, FIRST = 26, LAST = 31, START = 21;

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
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// SYSTEM
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const big = (text, most, color, m = M, least = 20) => Text(String(text), m, { fontSize: most, fontWeight: Bold, color, letterSpacing: 0, maxLines: 1, autoSize: TextAutoSize.StepBased({ minFontSize: least, maxFontSize: most }) });
const pair = (title, meta, m = M) => Column(m, { verticalArrangement: Arrangement.spacedBy(4) }, say(title, 15, SemiBold, K.ink), say(meta, 13, Normal, K.soft, M, { maxLines: 2 }));
const WD = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"], wdOf = day => WD[new Date(day * DAY).getUTCDay()];
const BOX = [[1, "M22 5q2-1 4 0l14 7q1 1 0 2l-14 7q-2 1-4 0L8 14q-1-1 0-2z"], [0, "M5 18.4q0-1.4 1.4-.9L22 25.3V45L7 37.5Q5 36.5 5 34zm38 0q0-1.4-1.4-.9L26 25.3V45l15-7.5q2-1 2-3.5z"], [2, "M13.5 8.8l4-2 15 7.5-4 2z"]];
const crate = (s, m = M) => Canvas(m.size(s), { viewport: [48, 48] }, d => BOX.forEach(([t, p]) => d.drawPath({ path: Path(p), color: [K.side, K.lid, K.tape][t] })));

widget = {
  initialState: {}, refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, E = W < 150 || H < 130 ? 16 : 20;
    const today = dayOf(ctx.now, ctx.timeZone), d26 = dayAt(YEAR, MONTH, FIRST), d31 = dayAt(YEAR, MONTH, LAST), a = d26 - today, b = d31 - today, done = b < 0;
    const tn = today - dayAt(YEAR, MONTH, 1) + 1;
    const days = k => k + (k === 1 ? " dia" : " dias");
    const full = k => (k > 0 ? days(k) : k === 0 ? "Hoje" : "Passou"), bare = k => (k > 0 ? String(k) : k === 0 ? "Hoje" : "—");
    const label = done ? "Na casa nova" : "Casa nova";
    // One count: the number in its color, then the day it counts to.
    const count = (k, day, color, most, short, m = M, noun = false) => Column(m, { verticalArrangement: Arrangement.spacedBy(2) }, big(short && !noun ? bare(k) : full(k), most, color),
      say("até " + (short ? day : wdOf(dayAt(YEAR, MONTH, day)) + ", " + day + " dez"), 13, Normal, K.soft));
    const both = (most, short, m = M, noun = false) => done ? Column(m, big("Feito", most, K.ink), say("mudança", 13, Normal, K.soft))
      : Row(m.fillMaxWidth(), { horizontalArrangement: Arrangement.spacedBy(12) }, count(a, noun ? FIRST + " dez" : FIRST, K.accent, most, short, M.weight(1), noun), count(b, noun ? LAST + " dez" : LAST, K.ink, most, short, M.weight(1), noun));
    // The days from 21 to 31 Dec: gone ones empty, 26 full, 31 strong, the days between half lit, today ringed.
    const strip = (cols, m) => Dots(m.semantics({ contentDescription: "Mudança em princípio a 26 de dezembro, no máximo a 31" }), { columns: cols, gap: 0.3, shape: "rounded", color: K.accent, empty: K.track,
      today: today >= dayAt(YEAR, MONTH, START) && today <= d31 ? today - dayAt(YEAR, MONTH, START) : undefined,
      data: Array.from({ length: LAST - START + 1 }, (_, i) => { const d = START + i; return d < tn ? 0 : d === FIRST ? 1 : d === LAST ? 0.75 : d > FIRST ? 0.45 : 0.2; }) });
    const root = content => Surface({ color: K.ground, contentColor: K.ink }, content);

    if (H < 160 && (f === "wide" || f === "large")) return root(Row(M.fillMaxSize().padding({ horizontal: E, vertical: 12 }), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(12) },
      crate(44), both(28, true, M.weight(1), true)));
    if (f === "small") return root(Column(M.fillMaxSize().padding(E), say(label, 15, Normal, K.soft), Spacer(M.height(4)), both(34, true), Spacer(M.weight(1)), crate(Math.max(28, Math.min(56, H - 2 * E - 90)))));
    if (f === "tall") return root(Column(M.fillMaxSize().padding(E), { verticalArrangement: Arrangement.spacedBy(12) }, say(label, 15, Normal, K.soft),
      done ? both(28, true) : (() => { const room = (W - 2 * E) * 0.92, wide = s => [...s].reduce((w, c) => w + (/\d/.test(c) ? 0.6 : c === " " ? 0.3 : 0.6), 0), sz = [48, 34, 28, 20].find(s => Math.max(wide(full(a)), wide(full(b))) * s <= room) ?? 20;
        const one = (k, day, color) => Column({ verticalArrangement: Arrangement.spacedBy(2) }, say(full(k), sz, Bold, color), say("até " + day + " dez", 13, Normal, K.soft));
        return Column(M.fillMaxWidth(), { verticalArrangement: Arrangement.spacedBy(12) }, one(a, FIRST, K.accent), one(b, LAST, K.ink)); })(),
      Column(M.weight(1).fillMaxWidth(), { verticalArrangement: Arrangement.spacedBy(12, Alignment.CenterVertically) }, crate(Math.max(36, Math.min(88, W - 2 * E, H - (H >= 420 ? 330 : 250)))), H >= 420 ? strip(4, M.fillMaxWidth()) : null)));
    if (f === "wide") return root(Column(M.fillMaxSize().padding(E), Row(M.fillMaxWidth(), { verticalAlignment: Alignment.Top }, say(label, 15, Normal, K.soft, M.weight(1)), crate(48)), Spacer(M.weight(1)), both(34, false)));
    const xl = H >= 480;
    const facts = Row(M.fillMaxWidth().padding({ top: 16 }), { horizontalArrangement: Arrangement.spacedBy(12) }, pair(days(LAST - FIRST), "de margem entre 26 e 31", M.weight(1)), pair(wdOf(today) + ", " + (tn >= 1 && tn <= 31 ? tn + " dez" : "hoje"), "hoje", M.weight(1)));
    return root(Column(M.fillMaxSize().padding(E),
      Row(M.fillMaxWidth(), { verticalAlignment: Alignment.Top }, say(label, 15, Normal, K.soft, M.weight(1)), crate(64)),
      Spacer(M.height(4)), both(34, false),
      Box(M.weight(1).fillMaxWidth().padding({ vertical: 12 }), { contentAlignment: Alignment.Center }, Column(M.fillMaxWidth(), { verticalArrangement: Arrangement.spacedBy(6) }, strip(xl ? 6 : 11, M.fillMaxWidth()),
        say("Dias de " + START + " a " + LAST + " dez", 13, Normal, K.soft))),
      xl ? facts : null));
  },
};

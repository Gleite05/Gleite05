// Casa nova: dias até à mudança. Previsto 26 dez 2026, no máximo 31 dez. A data prevista anda com Antecipar / Adiar.
const M = Modifier, P = ColorProvider, { Normal, Medium, SemiBold, Bold } = FontWeight, middle = Alignment.CenterVertically;
const K = { ground: P("#13213F", "#0B1429"), ink: P("#FFFFFF", "#FFFFFF"), soft: P("#C9D3EA", "#B7C2DB"), box: P("#1E2F55", "#172446"), line: P("#5A6E99", "#465A84"),
  accent: P("#E9A944", "#E9A944"), onAccent: P("#13213F", "#13213F"), track: P("#2C3F69", "#22345A"), side: P("#C98A2E", "#C98A2E"), lid: P("#F2C46B", "#F2C46B"), tape: P("#FFE7B3", "#FFE7B3") };
const YEAR = 2026, MONTH = 12, FIRST = 26, LAST = 31, START = 21, LOC = "pt-PT";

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
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// SYSTEM
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const big = (text, most, m = M, least = 28) => Text(String(text), m, { fontSize: most, fontWeight: Bold, color: K.ink, letterSpacing: 0, maxLines: 1, autoSize: TextAutoSize.StepBased({ minFontSize: least, maxFontSize: most }) });
const WD = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"], wdOf = day => WD[new Date(day * DAY).getUTCDay()];
const pair = (title, meta, m = M) => Column(m, { verticalArrangement: Arrangement.spacedBy(4) }, say(title, 15, SemiBold, K.ink), say(meta, 13, Normal, K.soft, M, { maxLines: 2 }));
const disc = (icon, says, onClick, enabled, m = M) => FilledIconButton(m.size(36), { onClick, enabled, colors: IconButtonDefaults.filledIconButtonColors({ containerColor: K.box, contentColor: K.ink, disabledContainerColor: K.box, disabledContentColor: K.line }) }, Icon(icon, M.size(20), { bold: true, contentDescription: says }));
const pill = (text, onClick, enabled, m = M) => Button(m.height(40), { onClick, enabled, shape: CircleShape, colors: ButtonDefaults.buttonColors({ containerColor: K.accent, contentColor: K.onAccent }), contentPadding: PaddingValues({ horizontal: 14 }) }, say(text, 15, SemiBold));
const quiet = (text, onClick, enabled, m = M) => OutlinedButton(m.height(40), { onClick, enabled, shape: CircleShape, border: BorderStroke(1, K.line), colors: ButtonDefaults.outlinedButtonColors({ contentColor: K.ink }), contentPadding: PaddingValues({ horizontal: 10 }) }, say(text, 15, Medium));
const BOX = [[1, "M22 5q2-1 4 0l14 7q1 1 0 2l-14 7q-2 1-4 0L8 14q-1-1 0-2z"], [0, "M5 18.4q0-1.4 1.4-.9L22 25.3V45L7 37.5Q5 36.5 5 34zm38 0q0-1.4-1.4-.9L26 25.3V45l15-7.5q2-1 2-3.5z"], [2, "M13.5 8.8l4-2 15 7.5-4 2z"]];
const crate = (s, m = M) => Canvas(m.size(s), { viewport: [48, 48] }, d => BOX.forEach(([t, p]) => d.drawPath({ path: Path(p), color: [K.side, K.lid, K.tape][t] })));

// The day of December that today is (0 before December, 99 after it), and how far the plan can move.
const todayN = ctx => { const t = dayOf(ctx.now, ctx.timeZone), first = dayAt(YEAR, MONTH, 1); return t < first ? 0 : t > dayAt(YEAR, MONTH, LAST) ? 99 : t - first + 1; };
const plan = ctx => Math.min(LAST, Math.max(FIRST, ctx.state.plan ?? FIRST));

widget = {
  initialState: { plan: FIRST }, refreshMinutes: 720,
  leftOut: { small: ["earlier", "later"] },
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    later(ctx) { ctx.state.plan = Math.min(LAST, Math.max(plan(ctx), todayN(ctx)) + 1); },
    earlier(ctx) { ctx.state.plan = Math.max(FIRST, todayN(ctx), plan(ctx) - 1); },
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, E = W < 150 || H < 130 ? 16 : 20;
    const today = dayOf(ctx.now, ctx.timeZone), p = plan(ctx), pd = dayAt(YEAR, MONTH, p), last = dayAt(YEAR, MONTH, LAST), left = pd - today, tn = todayN(ctx);
    const phase = left > 0 ? "before" : left === 0 ? "today" : "after", maxLeft = last - today;
    const canLater = phase !== "after" && p < LAST, canEarlier = phase !== "after" && p > Math.max(FIRST, tn), hideCtl = phase === "after" ? M.alpha(0) : M;
    const n = Math.abs(left), days = k => k + (k === 1 ? " dia" : " dias");
    const count = phase === "today" ? "Hoje" : days(n), num = phase === "today" ? "Hoje" : String(n);
    const sub = phase === "before" ? (n === 1 ? "dia para a casa nova" : "dias para a casa nova") : phase === "today" ? "é a mudança" : n === 1 ? "dia na casa nova" : "dias na casa nova";
    const when = wdOf(pd) + ", " + p + " dez";
    const meta = phase === "before" ? "Previsto " + when + (p < LAST ? " · máx. 31" : "") : phase === "today" ? when : "Desde " + when;
    const label = phase === "after" ? "Na casa nova" : "Casa nova";
    const later = disc("add", "Adiar um dia", action("later"), canLater, hideCtl), earlier = disc("minus", "Antecipar um dia", action("earlier"), canEarlier, hideCtl);
    // The days from 21 to 31 Dec: gone ones empty, the window 26-31 half lit, the planned day full, today ringed.
    const strip = (cols, m) => Dots(m.semantics({ contentDescription: "Mudança prevista a " + p + " de dezembro, no máximo a 31" }), { columns: cols, gap: 0.3, shape: "rounded", color: K.accent, empty: K.track,
      today: today - dayAt(YEAR, MONTH, START) >= 0 && today <= last ? today - dayAt(YEAR, MONTH, START) : undefined,
      data: Array.from({ length: LAST - START + 1 }, (_, i) => { const d = START + i; return d === p ? 1 : d < tn ? 0 : d >= FIRST ? 0.5 : 0.25; }) });
    const root = content => Surface({ color: K.ground, contentColor: K.ink }, content);

    if (H < 160 && (f === "wide" || f === "large")) return root(Row(M.fillMaxSize().padding({ horizontal: E, vertical: 12 }), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(12) },
      Column(M.weight(1), say(label, 13, Normal, K.soft), big(count, 34)), earlier, later));
    if (f === "small") return root(Column(M.fillMaxSize().padding(E), say(label, 15, Normal, K.soft), Spacer(M.weight(1)),
      phase === "today" ? Column(M.fillMaxWidth(), { verticalArrangement: Arrangement.spacedBy(4) }, crate(40), big(num, 28, M, 20))
        : Row(M.fillMaxWidth(), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(8) }, big(num, 48, M.weight(1), 20), crate(Math.min(56, W - 2 * E - 44))), say(sub, 13, Normal, K.soft, M, { maxLines: 2 })));
    const cs = Math.max(36, Math.min(88, W - 2 * E, H - (H >= 400 ? 330 : 244)));
    if (f === "tall") return root(Column(M.fillMaxSize().padding(E), say(label, 15, Normal, K.soft), big(num, 48, M, 20), say(sub, 13, Normal, K.soft, M, { maxLines: 2 }),
      Column(M.weight(1).fillMaxWidth().padding({ vertical: 12 }), { verticalArrangement: Arrangement.spacedBy(12, Alignment.CenterVertically) }, crate(cs), H >= 400 ? strip(4, M.fillMaxWidth()) : null),
      say(phase === "before" ? "Previsto " + p + " dez" + (p < LAST ? ", máx. 31" : "") : when, 13, SemiBold, K.ink, M, { maxLines: 2 }), Spacer(M.height(8)), Row({ horizontalArrangement: Arrangement.spacedBy(8) }, earlier, later)));
    const head = m => Column(m, { verticalArrangement: Arrangement.spacedBy(4) }, say(label, 15, Normal, K.soft), big(count, 34), say(meta, 13, Normal, K.soft, M, { maxLines: 2 }));
    if (f === "wide") return root(Row(M.fillMaxSize().padding(E), { horizontalArrangement: Arrangement.spacedBy(12) }, head(M.weight(1).fillMaxHeight()),
      Column(M.fillMaxHeight(), { horizontalAlignment: Alignment.End }, crate(56), Spacer(M.weight(1)), Row({ horizontalArrangement: Arrangement.spacedBy(8) }, earlier, later))));
    const xl = H >= 480;
    const facts = Row(M.fillMaxWidth().padding({ top: 16 }), { horizontalArrangement: Arrangement.spacedBy(12) },
      pair(wdOf(dayAt(YEAR, MONTH, FIRST)) + ", " + FIRST + " dez", "em princípio", M.weight(1)),
      pair(wdOf(last) + ", " + LAST + " dez", phase === "after" ? "o limite" : "no máximo · " + days(Math.max(0, maxLeft)), M.weight(1)));
    return root(Column(M.fillMaxSize().padding(E),
      Row(M.fillMaxWidth(), { horizontalArrangement: Arrangement.spacedBy(12) }, head(M.weight(1)), crate(64)),
      Box(M.weight(1).fillMaxWidth().padding({ vertical: 12 }), { contentAlignment: Alignment.Center }, Column(M.fillMaxWidth(), { verticalArrangement: Arrangement.spacedBy(6) }, strip(xl ? 6 : 11, M.fillMaxWidth()),
        say("Dias de " + START + " a " + LAST + " dez", 13, Normal, K.soft))),
      xl ? facts : null, xl ? Spacer(M.height(16)) : null,
      Row(M.fillMaxWidth().then(hideCtl), { horizontalArrangement: Arrangement.spacedBy(8) }, quiet("Antecipar", action("earlier"), canEarlier, M.weight(1)), pill("Adiar", action("later"), canLater, M.weight(1)))));
  },
};

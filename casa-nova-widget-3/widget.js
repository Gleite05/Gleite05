// Casa nova: dias até 26 dez (em princípio) e, ao lado, até 31 dez (no máximo), 2026. Dois mosaicos de vidro sobre azul-marinho.
const M = Modifier, P = ColorProvider, { Normal, Medium, SemiBold, Bold } = FontWeight, middle = Alignment.CenterVertically;
const fade = (color, alpha) => (typeof color === "string" ? Color(color) : color).copy({ alpha });
const K = { top: P("#1C3A6E", "#13284F"), bottom: P("#0A1530", "#050B1A"), ink: P("#FFFFFF", "#FFFFFF"), soft: P("#D3DEF5", "#C3D0EA"),
  blobA: P("#2A4F8E", "#1D3A70"), blobB: P("#1E3566", "#13254C"),
  glass: P(fade("#FFFFFF", 0.13), fade("#FFFFFF", 0.09)), rim: P(fade("#FFFFFF", 0.38), fade("#FFFFFF", 0.24)),
  lit: P("#F5BE55", "#F2B84B"), litRim: P(fade("#FFFFFF", 0.7), fade("#FFFFFF", 0.5)), onLit: P("#0B1733", "#0B1733"), softOnLit: P("#3F3110", "#3F3110"),
  side: P("#C98A2E", "#C98A2E"), lid: P("#F2C46B", "#F2C46B"), tape: P("#FFE7B3", "#FFE7B3") };
const YEAR = 2026, MONTH = 12, FIRST = 26, LAST = 31;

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
const pair = (title, meta, m = M) => Column(m, { verticalArrangement: Arrangement.spacedBy(4) }, say(title, 17, SemiBold, K.ink), say(meta, 13, Normal, K.soft, M, { maxLines: 2 }));
const WD = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"], wdOf = day => WD[new Date(day * DAY).getUTCDay()];
const BOX = [[1, "M22 5q2-1 4 0l14 7q1 1 0 2l-14 7q-2 1-4 0L8 14q-1-1 0-2z"], [0, "M5 18.4q0-1.4 1.4-.9L22 25.3V45L7 37.5Q5 36.5 5 34zm38 0q0-1.4-1.4-.9L26 25.3V45l15-7.5q2-1 2-3.5z"], [2, "M13.5 8.8l4-2 15 7.5-4 2z"]];
const crate = (s, m = M) => Canvas(m.size(s), { viewport: [48, 48] }, d => BOX.forEach(([t, p]) => d.drawPath({ path: Path(p), color: [K.side, K.lid, K.tape][t] })));
// The largest of the sizes whose text fits the room, so that both tiles share it.
const fit = (texts, room, sizes = [48, 34, 28, 20]) => sizes.find(s => Math.max(...texts.map(t => [...t].reduce((w, c) => w + (c === " " ? 0.3 : 0.62), 0))) * s <= room * 0.85) ?? 20;

widget = {
  initialState: {}, refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, E = W < 150 || H < 130 ? 16 : 20;
    const today = dayOf(ctx.now, ctx.timeZone), a = dayAt(YEAR, MONTH, FIRST) - today, b = dayAt(YEAR, MONTH, LAST) - today, done = b < 0, tn = today - dayAt(YEAR, MONTH, 1) + 1;
    const days = k => k + (k === 1 ? " dia" : " dias"), full = k => (k > 0 ? days(k) : k === 0 ? "Hoje" : "Passou"), bare = k => (k > 0 ? String(k) : k === 0 ? "Já" : "—");
    const label = done ? "Na casa nova" : "Casa nova", cw = W - 2 * E;
    // A tile of frosted glass; the planned day's is lit amber. Its words stand inside it.
    const tile = (k, day, lit, hero, sz, sub, m = M, pad = 12) => Column(m.clip(RoundedCornerShape(18)).background(lit ? K.lit : K.glass).border(1.5, lit ? K.litRim : K.rim, RoundedCornerShape(18)).padding(pad),
      { verticalArrangement: Arrangement.spacedBy(2, Alignment.CenterVertically) }, say(hero, sz, Bold, lit ? K.onLit : K.ink), say(sub, 13, lit ? Medium : Normal, lit ? K.softOnLit : K.soft, M, { maxLines: 2 }));
    const pairOf = (short, room, m = M, pad = 12, gap = 10, sizes) => { const inner = room / 2 - gap / 2 - 2 * pad, ha = short ? bare(a) : full(a), hb = short ? bare(b) : full(b), sz = fit([ha, hb], inner, sizes);
      const sub = day => short ? "até " + day : inner >= 112 ? "até " + wdOf(dayAt(YEAR, MONTH, day)) + ", " + day + " dez" : "até " + day + " dez", sa = sub(FIRST), sb = sub(LAST);
      return Row(m.fillMaxWidth(), { horizontalArrangement: Arrangement.spacedBy(gap) }, tile(a, FIRST, !done, ha, sz, sa, M.weight(1).fillMaxHeight(), pad), tile(b, LAST, false, hb, sz, sb, M.weight(1).fillMaxHeight(), pad)); };
    const blobs = Canvas(M.matchParentSize(), { viewport: [100, 100], contentScale: ContentScale.FillBounds }, d => { d.drawCircle({ color: K.blobA, radius: 30, center: Offset(92, 8) }); d.drawCircle({ color: K.blobB, radius: 26, center: Offset(4, 96) }); });
    const root = content => Surface({ color: Brush.verticalGradient([K.top, K.bottom]), contentColor: K.ink }, Box(M.fillMaxSize(), blobs, content));

    if (H < 160 && (f === "wide" || f === "large")) return root(Row(M.fillMaxSize().padding({ horizontal: E, vertical: 10 }), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(12) },
      crate(40), Box(M.weight(1).fillMaxHeight(), pairOf(false, cw - 52, M.fillMaxHeight(), 8, 8, [28, 20]))));
    if (f === "small") return root(Column(M.fillMaxSize().padding(E), Row(M.fillMaxWidth(), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(6) }, crate(28), say("Mudança", 13, Normal, K.soft)),
      Spacer(M.height(6)), Box(M.weight(1).fillMaxWidth(), pairOf(true, cw, M.fillMaxHeight(), 6, 6, [34, 28, 20, 17, 13]))));
    if (f === "tall") { const low = H < 360, pad = low ? 10 : 12, sz = fit([full(a), full(b)], cw - 2 * pad, low ? [34, 28, 20] : [48, 34, 28, 20]);
      return root(Column(M.fillMaxSize().padding(E), { verticalArrangement: Arrangement.spacedBy(low ? 8 : 10) }, say(label, 15, Normal, K.soft),
        tile(a, FIRST, !done, full(a), sz, "até " + FIRST + " dez", M.fillMaxWidth(), pad), tile(b, LAST, false, full(b), sz, "até " + LAST + " dez", M.fillMaxWidth(), pad),
        Box(M.weight(1).fillMaxWidth(), { contentAlignment: Alignment.Center }, crate(Math.max(28, Math.min(96, cw, H - 2 * E - (low ? 210 : 260))))))); }
    if (f === "wide") return root(Column(M.fillMaxSize().padding(E), { verticalArrangement: Arrangement.spacedBy(8) },
      Row(M.fillMaxWidth(), { verticalAlignment: middle }, say(label, 15, Normal, K.soft, M.weight(1)), crate(28)), Box(M.weight(1).fillMaxWidth(), pairOf(false, cw, M.fillMaxHeight(), 10, 10, [34, 28, 20]))));
    const xl = H >= 480;
    const strip = Dots(M.fillMaxWidth().semantics({ contentDescription: "Dias de 21 a 31 de dezembro, com 26 e 31 marcados" }), { columns: 11, gap: 0.3, shape: "rounded", color: K.lit, empty: K.glass,
      today: today >= dayAt(YEAR, MONTH, 21) && today <= dayAt(YEAR, MONTH, LAST) ? today - dayAt(YEAR, MONTH, 21) : undefined,
      data: Array.from({ length: 11 }, (_, i) => { const d = 21 + i; return d < tn ? 0 : d === FIRST ? 1 : d === LAST ? 0.75 : d > FIRST ? 0.4 : 0.2; }) });
    const facts = Row(M.fillMaxWidth().padding({ top: 14 }), { horizontalArrangement: Arrangement.spacedBy(12) }, pair(days(LAST - FIRST), "de margem", M.weight(1)), pair(tn >= 1 && tn <= 31 ? wdOf(today) + ", " + tn + " dez" : "—", "hoje", M.weight(1)));
    return root(Column(M.fillMaxSize().padding(E),
      Row(M.fillMaxWidth(), { verticalAlignment: middle }, say(label, 15, Normal, K.soft, M.weight(1)), crate(48)), Spacer(M.height(10)),
      Box(M.weight(1).fillMaxWidth(), pairOf(false, cw, M.fillMaxHeight(), 14, 12, [48, 34, 28, 20])),
      xl ? Column(M.fillMaxWidth().padding({ top: 16 }), { verticalArrangement: Arrangement.spacedBy(6) }, strip, say("Dias de 21 a 31 dez", 13, Normal, K.soft)) : null, facts));
  },
};

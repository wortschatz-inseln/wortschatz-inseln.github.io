const DAY = 864e5;
const INTV = [0, 1, 3, 7, 21, 60];
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const dayOf = (t) => Math.floor(t / DAY);
const UN = ["", "ein", "zwei", "drei", "vier", "f\xFCnf", "sechs", "sieben", "acht", "neun"];
const TN = ["", "", "zwanzig", "drei\xDFig", "vierzig", "f\xFCnfzig", "sechzig", "siebzig", "achtzig", "neunzig"];
const TEEN = ["zehn", "elf", "zw\xF6lf", "dreizehn", "vierzehn", "f\xFCnfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"];
function deWord(n) {
  if (n < 10) return UN[n] === "ein" ? "eins" : UN[n];
  if (n < 20) return TEEN[n - 10];
  if (n % 10 === 0) return TN[n / 10];
  return UN[n % 10] + "und" + TN[Math.floor(n / 10)];
}
function isFlip(inp, ans) {
  const a = String(ans);
  return a.length === 2 && inp.length === 2 && a.charAt(0) !== a.charAt(1) && inp === a.charAt(1) + a.charAt(0);
}
function newStore() {
  return { v: 1, items: {}, rounds: [], log: [], days: [], cfg: { reihen: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], ops: { m: true, d: true, a: false, s: false }, weights: { m: 45, d: 45, a: 5, s: 5 }, size: 40, help: true }, round: null };
}
function parseKey(k) {
  const p = k.split(":"), op = p[0], r = +p[1], f = +p[2];
  return op === "m" ? { op, r, f, q: r + " \xB7 " + f + " = ?", txt: r + " \xB7 " + f, ans: r * f } : { op, r, f, q: r * f + " : " + r + " = ?", txt: r * f + " : " + r, ans: f };
}
function allKeys(op, reihen) {
  const out = [];
  reihen.forEach((r) => {
    for (let f = 1; f <= 10; f++) out.push(op + ":" + r + ":" + f);
  });
  return out;
}
function siblings(k) {
  const x = parseKey(k), o = x.op === "m" ? "d" : "m";
  return [x.op + ":" + x.f + ":" + x.r, o + ":" + x.r + ":" + x.f, o + ":" + x.f + ":" + x.r];
}
function status(it) {
  if (!it || !it.n) return "grau";
  const hs = it.hs || "", wl = (hs.slice(-4).match(/w/g) || []).length;
  if (hs.slice(-1) === "w" || wl >= 2) return "orange";
  if (it.n < 2) return "grau";
  if (it.s >= 3 && (it.ds || []).length >= 3) return "gruen";
  return "gelb";
}
function record(store, k, outcome, ms, now, repeat) {
  let it = store.items[k];
  const fresh = !it;
  if (!it) it = store.items[k] = { n: 0, c: 0, w: 0, h: 0, s: 0, l: 0, ld: -1, ds: [], hs: "", b: 0, d: 0, t: 0 };
  const today = dayOf(now);
  it.n++;
  it.l = now;
  it.hs = (it.hs + outcome).slice(-8);
  if (outcome === "r") {
    it.c++;
    it.s++;
    if (it.ld !== today) {
      it.b = Math.min(5, it.b + 1);
      it.ld = today;
      it.ds = (it.ds.indexOf(today) < 0 ? it.ds.concat([today]) : it.ds).slice(-8);
    }
    it.d = now + INTV[it.b] * DAY;
    const m = Math.min(ms, 2e4);
    it.t = it.t ? Math.round(it.t * 0.6 + m * 0.4) : m;
  } else if (outcome === "h") {
    it.h++;
    it.s = 0;
    it.b = Math.min(it.b, 1);
    it.d = now;
  } else {
    it.w++;
    it.s = 0;
    it.b = 0;
    it.d = now;
  }
  store.log.push({ k, ts: now, o: outcome, ms: Math.min(ms, 6e4), nw: fresh ? 1 : 0, rp: repeat ? 1 : 0 });
  if (store.log.length > 400) store.log = store.log.slice(-400);
  const td = today;
  if (store.days.indexOf(td) < 0) {
    store.days.push(td);
    if (store.days.length > 90) store.days = store.days.slice(-90);
  }
  return it;
}
function weightOf(store, ctx, k, now) {
  const it = store.items[k], n = it ? it.n : 0, st = status(it);
  let w;
  if (!n) w = ctx.newAsked >= ctx.newCap ? 0 : 3;
  else {
    const due = it.d <= now;
    if (st === "gruen") w = due ? 3 : 0.7;
    else if (st === "orange") w = due ? 8 : 5;
    else w = due ? 6 : 1.2;
  }
  const sib = siblings(k);
  for (let i = 0; i < sib.length; i++) {
    const s = store.items[sib[i]];
    if (s && status(s) === "orange") {
      w *= 1.4;
      break;
    }
  }
  w *= Math.pow(0.25, ctx.seen[k] || 0);
  const idx = ctx.recent.lastIndexOf(k);
  if (idx >= 0 && ctx.recent.length - idx <= 3) w *= 0.02;
  return w;
}
function pickOp(store, ctx) {
  const ws = ctx.ops.map((o) => store.cfg.weights[o] || 1), tot = ws.reduce((a, b) => a + b, 0);
  let x = Math.random() * tot;
  for (let i = 0; i < ws.length; i++) {
    x -= ws[i];
    if (x <= 0) return ctx.ops[i];
  }
  return ctx.ops[0];
}
function pickNext(store, ctx, now) {
  for (let i = 0; i < ctx.requeue.length; i++) {
    const r = ctx.requeue[i];
    if (ctx.asked >= r.at && ctx.recent[ctx.recent.length - 1] !== r.k) {
      ctx.requeue.splice(i, 1);
      return r.k;
    }
  }
  const op = pickOp(store, ctx);
  let keys = allKeys(op, ctx.reihen);
  if (ctx.mode === "unsicher") {
    const u = keys.filter((k) => {
      const it = store.items[k];
      return it && it.n > 0 && status(it) !== "gruen";
    });
    if (u.length) keys = u;
  }
  const ws = keys.map((k) => weightOf(store, ctx, k, now));
  let tot = ws.reduce((a, b) => a + b, 0);
  if (tot <= 0) {
    const alt = keys.filter((k) => ctx.recent.indexOf(k) < 0);
    const pool = alt.length ? alt : keys;
    return pool[Math.floor(Math.random() * pool.length)];
  }
  let x = Math.random() * tot;
  for (let i = 0; i < keys.length; i++) {
    x -= ws[i];
    if (x <= 0) return keys[i];
  }
  return keys[keys.length - 1];
}
function newCtx(mode, size, ops, reihen) {
  return { mode, size, ops, reihen, asked: 0, newAsked: 0, newCap: size ? Math.max(4, Math.ceil(size * 0.25)) : 10, recent: [], seen: {}, rq: {}, requeue: [], res: { r: 0, h: 0, w: 0 }, fresh: [], open: [], t0: Date.now() };
}
function resolve(store, ctx, k, outcome, ms, now) {
  const before = status(store.items[k]), repeat = (ctx.seen[k] || 0) > 0;
  record(store, k, outcome, ms, now, repeat);
  const after = status(store.items[k]);
  ctx.seen[k] = (ctx.seen[k] || 0) + 1;
  ctx.recent.push(k);
  if (ctx.recent.length > 12) ctx.recent.shift();
  ctx.asked++;
  ctx.res[outcome]++;
  if (!repeat && !(store.items[k].n > 1)) ctx.newAsked++;
  if (before !== "gruen" && after === "gruen" && ctx.fresh.indexOf(k) < 0) ctx.fresh.push(k);
  if (outcome !== "r") {
    const used = ctx.rq[k] || 0, limit = outcome === "w" ? 2 : 1;
    if (used < limit) {
      ctx.rq[k] = used + 1;
      ctx.requeue.push({ k, at: ctx.asked + ri(3, 5) + used * 3 });
    }
    if (outcome === "w") {
      const um = parseKey(k), o = um.op === "m" ? "d" : "m", uk = o + ":" + um.r + ":" + um.f;
      if (ctx.ops.indexOf(o) >= 0 && ctx.reihen.indexOf(um.r) >= 0 && !ctx.rq[uk] && ctx.requeue.every((x) => x.k !== uk)) {
        ctx.rq[uk] = 1;
        ctx.requeue.push({ k: uk, at: ctx.asked + ri(6, 9) });
      }
    }
    if (ctx.open.indexOf(k) < 0) ctx.open.push(k);
  }
}
window.__Component = class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.store = this.load();
    this.sel = [];
    this.art = "md";
    this.state = { screen: "hub", cur: "", input: "", tries: 0, msg: "", ok: null, answered: false, needNext: false, t0: 0, ms: 0, ver: 0, sum: null };
    this.tok = 0;
  }
  load() {
    try {
      const o = JSON.parse(window.WSILS.getItem("wsi.zahlen.v1") || "null");
      if (o && o.items) {
        const d = newStore();
        o.cfg = Object.assign(d.cfg, o.cfg || {});
        return o;
      }
    } catch (e) {
    }
    return newStore();
  }
  save() {
    try {
      window.WSILS.setItem("wsi.zahlen.v1", JSON.stringify(this.store));
    } catch (e) {
    }
  }
  componentDidMount() {
    this._kd = (e) => {
      if (this.state.screen !== "round") return;
      const k = e.key;
      if (k >= "0" && k <= "9" && k.length === 1) this.press(k);
      else if (k === "Backspace") this.press("DEL");
      else if (k === "Enter") {
        if (this.state.needNext) this.next();
        else this.press("OK");
      } else return;
      if (e.preventDefault) e.preventDefault();
    };
    document.addEventListener("keydown", this._kd);
  }
  /* ---- Runde starten / fortsetzen ---- */
  start(mode, ops, reihen) {
    const cfg = this.store.cfg, ctx = newCtx(mode, cfg.size, ops, reihen);
    const known = Object.keys(this.store.items).length;
    if (known < 20) ctx.newCap = Math.max(ctx.newCap, Math.ceil((cfg.size || 20) * 0.6));
    this.store.round = { ctx, cur: "" };
    this.save();
    this.setState({ screen: "round" });
    this.next();
  }
  artOps() {
    const a = this.store.cfg.art || "md";
    return a === "m" ? ["m"] : a === "d" ? ["d"] : ["m", "d"];
  }
  startAdaptive() {
    const c = this.store.cfg;
    this.start("adaptiv", this.artOps(), c.reihen.length ? c.reihen : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  }
  startUnsure() {
    const c = this.store.cfg;
    this.start("unsicher", this.artOps(), c.reihen);
  }
  startReihen() {
    if (!this.sel.length) return;
    this.start("reihen", this.artOps(), this.sel.slice().sort((a, b) => a - b));
  }
  resume() {
    const r = this.store.round;
    if (!r) return;
    this.setState({ screen: "round" });
    if (r.cur) this.show(r.cur);
    else this.next();
  }
  dropResume() {
    this.store.round = null;
    this.save();
    this.setState({ ver: this.state.ver + 1 });
  }
  again() {
    const r = this.lastCfg;
    if (r) this.start(r.mode, r.ops, r.reihen);
    else this.toHub();
  }
  toHub() {
    this.setState({ screen: "hub" });
  }
  pause() {
    this.tok++;
    this.save();
    this.setState({ screen: "hub" });
  }
  finishNow() {
    this.finish();
  }
  /* ---- Aufgaben ---- */
  next() {
    const r = this.store.round;
    if (!r) {
      this.toHub();
      return;
    }
    const ctx = r.ctx;
    if (ctx.size && ctx.asked >= ctx.size) {
      this.finish();
      return;
    }
    const k = pickNext(this.store, ctx, Date.now());
    r.cur = k;
    this.save();
    this.show(k);
  }
  show(k) {
    this.tok++;
    this.zflag = false;
    this.firstIn = "";
    this.keys = [];
    this.fresh = false;
    this.setState({ cur: k, input: "", tries: 0, msg: "", ok: null, answered: false, needNext: false, t0: Date.now(), ms: 0 });
  }
  press(key) {
    const s = this.state;
    if (s.screen !== "round" || s.answered || !s.cur) return;
    const now = Date.now(), lp = this._lp;
    this._lp = { k: key, t: now };
    if (lp && lp.k === key && now - lp.t < 90) return;
    (this.keys = this.keys || []).push(key + "@" + (now - (s.t0 || now)));
    if (key === "OK") {
      this.submit();
      return;
    }
    let v = s.input;
    if (key === "DEL") {
      v = v.slice(0, -1);
      this.fresh = false;
    } else {
      if (this.fresh) {
        v = "";
        this.fresh = false;
      }
      if (v.length < 4) v += key;
    }
    this.setState({ input: v, ok: null, msg: s.tries ? s.msg : "" });
  }
  submit() {
    const s = this.state, x = parseKey(s.cur);
    if (!s.input) return;
    const ms = s.tries === 0 ? Date.now() - s.t0 : s.ms;
    if (+s.input === x.ans) {
      this.done(s.tries === 0 ? "r" : "h", ms);
      return;
    }
    if (s.tries === 0) {
      this.firstIn = s.input;
      this.lastIn = s.input;
      if (isFlip(s.input, x.ans)) {
        this.zflag = true;
        const a = String(x.ans);
        this.fresh = true;
        this.setState({ tries: 1, ms, ok: false, msg: "Fast! Die Ziffern sind vertauscht. Vorne steht die " + a.charAt(0) + " (Zehner), danach die " + a.charAt(1) + " (Einer)." });
        return;
      }
      this.fresh = true;
      this.setState({ tries: 1, ms, ok: false, msg: s.input + " stimmt noch nicht. Denk noch einmal in Ruhe nach." });
      return;
    }
    this.lastIn = (this.firstIn || "?") + " > " + s.input;
    this.done("w", ms);
  }
  done(outcome, ms) {
    const r = this.store.round, s = this.state, x = parseKey(s.cur), tok = this.tok;
    resolve(this.store, r.ctx, s.cur, outcome, ms, Date.now());
    if (outcome !== "r") {
      const lg = this.store.log[this.store.log.length - 1];
      if (lg) {
        lg.i = this.lastIn || "";
        if (this.zflag) lg.z = 1;
        lg.k = (this.keys || []).slice(-14).join(" ");
      }
    }
    r.cur = "";
    this.save();
    if (outcome === "r") {
      this.setState({ answered: true, ok: true, msg: ["Richtig!", "Genau!", "Super!", "Stimmt!"][ri(0, 3)] });
      setTimeout(() => {
        if (this.tok === tok) this.next();
      }, 450);
    } else if (outcome === "h") {
      this.setState({ answered: true, ok: true, msg: "Geschafft! Die Aufgabe kommt gleich noch einmal." });
      setTimeout(() => {
        if (this.tok === tok) this.next();
      }, 1100);
    } else {
      this.setState({ answered: true, ok: false, needNext: true, msg: "Eingegeben: " + (this.lastIn || "") + ". Richtig ist " + x.txt + " = " + x.ans + ". Das \xFCben wir gleich noch einmal." });
    }
  }
  finish() {
    const r = this.store.round;
    if (!r) {
      this.toHub();
      return;
    }
    const ctx = r.ctx, st = this.store;
    st.rounds.push({ ts: Date.now(), mode: ctx.mode, n: ctx.asked, r: ctx.res.r, h: ctx.res.h, w: ctx.res.w, ms: Date.now() - ctx.t0 });
    if (st.rounds.length > 120) st.rounds = st.rounds.slice(-120);
    this.lastCfg = { mode: ctx.mode, ops: ctx.ops, reihen: ctx.reihen };
    const open = ctx.open.filter((k) => status(st.items[k]) !== "gruen").slice(0, 6);
    this.sum = { n: ctx.asked, r: ctx.res.r, h: ctx.res.h, w: ctx.res.w, fresh: ctx.fresh.slice(0, 8), open, nr: st.rounds.length };
    st.round = null;
    this.tok++;
    this.save();
    this.setState({ screen: "done", sum: this.sum });
  }
  /* ---- Anzeige ---- */
  renderVals() {
    const s = this.state, st = this.store, self = this, cfg = st.cfg, v = {};
    v.isHub = s.screen === "hub";
    v.isRound = s.screen === "round";
    v.isDone = s.screen === "done";
    const colors = { grau: "#D9DEE3", gelb: "#FFD54A", orange: "#F5902E", gruen: "#3FAE5B" };
    const rd = st.round;
    v.hasResume = !!rd;
    v.resumeText = rd ? "Deine Runde (" + (rd.ctx.ops.length === 2 ? "Mal + Geteilt" : rd.ctx.ops[0] === "m" ? "Mal" : "Geteilt") + ") wartet: " + rd.ctx.asked + (rd.ctx.size ? " von " + rd.ctx.size : "") + " Aufgaben geschafft." : "";
    let unsure = 0, dueCount = 0;
    Object.keys(st.items).forEach((k) => {
      const it = st.items[k], q = status(it);
      if (it.n && q !== "gruen") unsure++;
    });
    v.unsureText = unsure ? unsure + " Aufgaben brauchen noch \xDCbung." : "Noch keine \u2013 starte erst eine Runde.";
    v.noUnsure = unsure === 0;
    v.startAdaptive = () => self.startAdaptive();
    v.startUnsure = () => self.startUnsure();
    v.resume = () => self.resume();
    v.dropResume = () => self.dropResume();
    const sizes = [[20, "20 kurz"], [40, "40 normal"], [60, "60 intensiv"], [100, "100 gro\xDF"], [0, "frei"]];
    v.sizes = sizes.map((z) => ({ t: z[1], cls: cfg.size === z[0] ? "btn-on" : "btn-soft", pick: () => {
      cfg.size = z[0];
      self.save();
      self.setState({ ver: s.ver + 1 });
    } }));
    const arts = [["m", "Mal"], ["d", "Geteilt"], ["md", "Mal + Geteilt"]];
    v.arts = arts.map((a) => ({ t: a[1], cls: (cfg.art || "md") === a[0] ? "btn-on" : "btn-soft", pick: () => {
      cfg.art = a[0];
      self.save();
      self.setState({ ver: s.ver + 1 });
    } }));
    v.reihen = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => {
      const sel = self.sel.indexOf(n) >= 0, row = (op) => allKeys(op, [n]).map((k) => ({ bg: colors[status(st.items[k])] }));
      let g = 0;
      allKeys("m", [n]).concat(allKeys("d", [n])).forEach((k) => {
        if (status(st.items[k]) === "gruen") g++;
      });
      return { n, sel, bg: sel ? "#EDE6FF" : "#fff", bd: sel ? "#5B3FC4" : "#D5CCF2", g: g + " von 20", m: row("m"), d: row("d"), toggle: () => {
        const i = self.sel.indexOf(n);
        if (i >= 0) self.sel.splice(i, 1);
        else self.sel.push(n);
        self.setState({ ver: s.ver + 1 });
      } };
    });
    v.noSel = self.sel.length === 0;
    v.startReihenText = self.sel.length ? "Reihe " + self.sel.slice().sort((a, b) => a - b).join(", ") + " \xFCben" : "W\xE4hle eine Reihe";
    v.startReihen = () => self.startReihen();
    const ctx = rd ? rd.ctx : null, x = s.cur ? parseKey(s.cur) : { q: "" };
    v.q = x.q;
    v.isFree = !!(ctx && !ctx.size);
    v.counter = ctx ? ctx.size ? ctx.asked + " / " + ctx.size : ctx.asked + " Aufgaben" : "";
    v.pct = ctx && ctx.size ? Math.round(ctx.asked / ctx.size * 100) : ctx ? Math.min(100, ctx.asked) : 0;
    v.shown = s.input || "\xA0";
    v.boxBd = s.ok === true ? "#3FAE5B" : s.ok === false ? "#E5484D" : "#D5CCF2";
    v.boxBg = s.ok === true ? "#E3F5E8" : s.ok === false ? "#FDE7E5" : "#FAF8FF";
    v.msg = s.msg;
    v.msgColor = s.ok === true ? "#2E7D46" : s.ok === false ? "#B34700" : "#5A4E8C";
    v.needNext = s.needNext;
    v.next = () => self.next();
    v.pause = () => self.pause();
    v.finishNow = () => self.finishNow();
    const key = (l, press, bg, fg, edge, size) => ({ l, press, bg, fg, edge, size: size || "44px" });
    const dig = (d) => key(d, () => self.press(d), "#fff", "#2A1F5C", "#C9BEEF");
    v.padRows = [
      { keys: [dig("7"), dig("8"), dig("9")] },
      { keys: [dig("4"), dig("5"), dig("6")] },
      { keys: [dig("1"), dig("2"), dig("3")] },
      { keys: [key("\u232B", () => self.press("DEL"), "#FDE7E5", "#9B1C1C", "#E5A3A3", "36px"), dig("0"), key("OK", () => self.press("OK"), "#5B3FC4", "#fff", "#3B2A7A", "34px")] }
    ];
    const sm = s.sum || { n: 0, r: 0, h: 0, w: 0, fresh: [], open: [], nr: 0 };
    const nm = (ks) => ks.map((k) => parseKey(k).txt).join(", ");
    v.sumLine = sm.n + " Aufgaben, davon " + sm.r + " gleich richtig" + (sm.h ? " und " + sm.h + " im zweiten Versuch" : "") + ". Das war Runde Nr. " + sm.nr + ".";
    v.hasFresh = sm.fresh.length > 0;
    v.freshText = nm(sm.fresh);
    v.hasOpen = sm.open.length > 0;
    v.openText = nm(sm.open);
    v.again = () => self.again();
    v.toHub = () => self.toHub();
    return v;
  }
};

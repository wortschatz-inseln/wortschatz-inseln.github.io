const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pk = (a) => a[ri(0, a.length - 1)];
function shuf(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = ri(0, i), t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}
const fc = (c) => {
  const e = Math.floor(c / 100), r = c % 100;
  return r === 0 ? String(e) : e + "," + (r < 10 ? "0" : "") + r;
};
const E = (c) => fc(c) + " \u20AC";
const PEOPLE = [
  { n: "Hebat", f: 1 },
  { n: "Mia", f: 1 },
  { n: "Sama", f: 1 },
  { n: "Elif", f: 1 },
  { n: "Lena", f: 1 },
  { n: "Talea", f: 1 },
  { n: "Leon", f: 0 },
  { n: "Paul", f: 0 },
  { n: "Ben", f: 0 },
  { n: "Noah", f: 0 },
  { n: "Leander", f: 0 },
  { n: "Attal", f: 0 }
];
const person = () => {
  const p = pk(PEOPLE);
  return { n: p.n, f: p.f, pos: p.f ? "ihren" : "seinen", fr: p.f ? "Freundinnen" : "Freunden", er: p.f ? "Sie" : "Er" };
};
function mkChoice(q, right, wrongs, fs) {
  const ws = [];
  wrongs.forEach((w) => {
    if (w !== right && ws.indexOf(w) < 0) ws.push(w);
  });
  const all = shuf([right].concat(ws.slice(0, 2)));
  return { t: "c", q, opts: all, c: all.indexOf(right), fs: fs || "28px" };
}
const mkNum = (q, a, unit, cents) => ({ t: "n", q, a, unit, cents: !!cents });
function gMul() {
  const P = person(), n = ri(2, 5), g = n + 1, sc = ri(0, 2);
  if (sc === 2) {
    const k = ri(5, 10), pc = pk([40, 50, 60, 80]);
    return { kind: "mul", text: P.n + " kauft " + k + " Br\xF6tchen f\xFCr die Familie. Ein Br\xF6tchen kostet " + E(pc) + ".", steps: [
      mkChoice("Welche Rechnung passt zur Frage? Wie viel Euro kosten alle Br\xF6tchen?", k + " \xB7 " + E(pc), [k + " + " + E(pc), E(pc) + " : " + k]),
      mkNum("Wie viel Euro kosten alle Br\xF6tchen?", k * pc, "\u20AC", true)
    ] };
  }
  const p = ri(4, 9), q = ri(2, 4);
  const text = sc === 0 ? P.n + " geht mit " + P.pos + " " + n + " " + P.fr + " ins Kino. Der Eintritt kostet f\xFCr ein Kind " + p + " \u20AC. Eine T\xFCte Popcorn kostet " + q + " \u20AC." : P.n + " f\xE4hrt mit " + P.pos + " " + n + " " + P.fr + " ins Schwimmbad. Eine Eintrittskarte kostet " + p + " \u20AC. Ein Eis kostet " + q + " \u20AC.";
  return { kind: "mul", text, steps: [
    mkChoice("Welche Rechnung passt zur Frage? Wie viel Euro kostet der Eintritt f\xFCr alle zusammen?", g + " \xB7 " + p + " \u20AC", [g + " + " + p + " \u20AC + " + q + " \u20AC", p + " \u20AC + " + q + " \u20AC"]),
    mkNum("Wie viel Euro kostet der Eintritt f\xFCr alle zusammen?", g * p * 100, "\u20AC", true)
  ] };
}
function gAdd() {
  const P = person(), a = ri(5, 9), b = ri(3, 6), c = ri(1, 4), S = pk([20, 20, 50]), sc = ri(0, 2);
  const text = sc === 0 ? P.n + " geht ins Kino. Der Eintritt kostet " + a + " \u20AC. " + P.er + " kauft sich eine gro\xDFe T\xFCte Popcorn f\xFCr " + b + " \u20AC und eine Apfelschorle f\xFCr " + c + " \u20AC. " + P.er + " bezahlt mit einem " + S + " \u20AC-Schein." : sc === 1 ? P.n + " geht ins Schwimmbad. Der Eintritt kostet " + a + " \u20AC. " + P.er + " kauft sich Pommes f\xFCr " + b + " \u20AC und ein Eis f\xFCr " + c + " \u20AC. " + P.er + " bezahlt mit einem " + S + " \u20AC-Schein." : P.n + " geht in den Zoo. Der Eintritt kostet " + a + " \u20AC. " + P.er + " kauft sich ein Tierheft f\xFCr " + b + " \u20AC und Futter f\xFCr " + c + " \u20AC. " + P.er + " bezahlt mit einem " + S + " \u20AC-Schein.";
  return { kind: "add", text, steps: [
    mkChoice("Welche Rechnung passt zur Frage? Wie viel Euro muss " + P.n + " bezahlen?", a + " \u20AC + " + b + " \u20AC + " + c + " \u20AC", [a + " \u20AC + " + b + " \u20AC + " + c + " \u20AC + " + S + " \u20AC", "2 \xB7 " + b + " \u20AC"]),
    mkNum("Wie viel Euro muss " + P.n + " bezahlen?", (a + b + c) * 100, "\u20AC", true)
  ] };
}
function gDiv() {
  const k = ri(2, 6), u = ri(2, 9), Pz = k * u, th = pk([["T-Shirts", "ein T-Shirt"], ["Stifte", "ein Stift"], ["B\xE4lle", "ein Ball"], ["Hefte", "ein Heft"], ["Trinkflaschen", "eine Trinkflasche"]]);
  const who = pk(["Frau Schneider", "Herr Yilmaz", "Frau Weber", "Herr Kaya", "Frau Sommer"]);
  return { kind: "div", text: who + " kauft eine " + k + "er-Packung " + th[0] + ". Die Packung kostet " + Pz + " \u20AC. Alle " + th[0] + " sind gleich teuer.", steps: [
    mkChoice("Welche Rechnung passt zur Frage? Wie viel Euro kostet " + th[1] + "?", Pz + " \u20AC : " + k, [k + " \xB7 " + Pz + " \u20AC", Pz + " \u20AC + " + k]),
    mkNum("Wie viel Euro kostet " + th[1] + "?", u * 100, "\u20AC", true)
  ] };
}
function gChange() {
  const P = person(), a = ri(8, 18), b = ri(2, 7), S = pk([50, 50, 20]);
  const x = a + b >= S ? S - 5 : 0;
  const A = x ? ri(6, 9) : a, B = x ? ri(3, 6) : b;
  const it = pk([["ein Buch", "Stifte"], ["ein Puzzle", "Karten"], ["ein Spiel", "Sticker"]]);
  return { kind: "change", text: P.n + " kauft " + it[0] + " f\xFCr " + A + " \u20AC und " + it[1] + " f\xFCr " + B + " \u20AC. " + P.er + " bezahlt mit einem " + S + " \u20AC-Schein.", steps: [
    mkChoice("Welche Rechnung passt zur Frage? Wie viel Euro bekommt " + P.n + " zur\xFCck?", S + " \u20AC \u2212 " + A + " \u20AC \u2212 " + B + " \u20AC", [A + " \u20AC + " + B + " \u20AC + " + S + " \u20AC", A + " \u20AC + " + B + " \u20AC"]),
    mkNum("Wie viel Euro bekommt " + P.n + " zur\xFCck?", (S - A - B) * 100, "\u20AC", true)
  ] };
}
function gReicht() {
  const P = person(), n = ri(3, 7), g = n + 1;
  const it = pk([["ein Spagetti-Eis", 6, "zum Eisessen"], ["eine Pizza", 7, "zum Pizzaessen"], ["einen Burger", 5, "zum Burgeressen"], ["ein St\xFCck Torte", 4, "zum Kaffeetrinken"]]);
  const cost = g * it[1], M = Math.max(10, Math.round((cost + pk([-10, -6, -3, 3, 4, 6, 8, 10])) / 5) * 5), diff0 = M - cost, M2 = diff0 === 0 ? M + 5 : M, diff = M2 - cost;
  const right = diff >= 0 ? "Ja, das Geld reicht. Es bleiben " + diff + " \u20AC \xFCbrig." : "Nein, das Geld reicht nicht.";
  const wr = [];
  if (diff >= 0) {
    wr.push("Nein, das Geld reicht nicht.");
    wr.push("Ja, das Geld reicht. Es bleiben " + (diff + pk([2, 4, 5, 10])) + " \u20AC \xFCbrig.");
  } else {
    wr.push("Ja, das Geld reicht. Es bleiben " + pk([2, 4, 5, 10]) + " \u20AC \xFCbrig.");
    wr.push("Ja, das Geld reicht. Es bleiben " + pk([1, 3, 6]) + " \u20AC \xFCbrig.");
  }
  return { kind: "reicht", text: "An " + (P.f ? "ihrem" : "seinem") + " Geburtstag l\xE4dt " + P.n + " " + n + " Freunde " + it[2] + " ein. Alle Kinder bekommen " + it[0] + " f\xFCr " + it[1] + " \u20AC. Die Mutter von " + P.n + " hat " + M2 + " \u20AC dabei. Reicht das Geld?", steps: [
    mkNum("Wie viele Kinder essen insgesamt?", g, "Kinder", false),
    mkNum("Wie viel Euro kostet das Essen f\xFCr alle Kinder?", cost * 100, "\u20AC", true),
    mkChoice("Welche Antwort stimmt?", right, wr, "24px")
  ] };
}
const ICE = () => {
  const k = pk([100, 100, 120, 150]);
  return { k, sah: 50, sp: pk([5, 6, 6, 7]), sb: pk([6, 7, 7, 8]), name: pk(["Dolomiti", "Venezia", "Bella Italia", "Sonnenschein", "Gelato"]) };
};
const iceList = (I) => ({ listTitle: "Eisdiele " + I.name, listRows: [{ a: "1 Kugel", b: E(I.k) }, { a: "Sahne", b: "+ " + E(I.sah) }, { a: "Spagetti-Eis", b: E(I.sp * 100) }, { a: "Schokobecher", b: E(I.sb * 100) }] });
function gEis() {
  const A = pk(PEOPLE.filter((p) => p.f)), B = pk(PEOPLE.filter((p) => p.f && p.n !== A.n)), I = ICE(), t = pk([8, 10, 12, 15]), d = pk([2, 3]), M = pk([5, 6, 7, 8]);
  const tz = pk(["Nachmittag", "Vormittag"]);
  const text = A.n + " und ihre Freundin " + B.n + " fahren am " + tz + " mit ihren Rollern zur Eisdiele. Sie ben\xF6tigen " + t + " Minuten f\xFCr den Hinweg. Jedes M\xE4dchen hat " + M + " \u20AC Taschengeld dabei. " + A.n + " kauft sich ein Eis mit drei Kugeln. " + B.n + " kauft sich ein Eis mit zwei Kugeln und Sahne. Auf dem R\xFCckweg sind sie " + d + " Minuten schneller als auf dem Hinweg.";
  const pool = [
    mkChoice("Wann fahren " + A.n + " und " + B.n + " zur Eisdiele?", "am " + tz, ["am " + (tz === "Nachmittag" ? "Vormittag" : "Nachmittag"), "am Abend"]),
    mkNum("Wie viel Euro Taschengeld hat jedes M\xE4dchen dabei?", M * 100, "\u20AC", true),
    mkNum("Wie viel Euro kostet eine Kugel Eis?", I.k, "\u20AC", true),
    mkNum("Wie viel Euro kostet das Eis von " + A.n + "?", 3 * I.k, "\u20AC", true),
    mkNum("Wie viel Euro kostet das Eis von " + B.n + "?", 2 * I.k + I.sah, "\u20AC", true),
    mkNum("Wie lange brauchen die M\xE4dchen f\xFCr den R\xFCckweg?", t - d, "Min.", false),
    mkNum("Wie viel Euro hat " + A.n + " nach dem Eiskauf noch?", M * 100 - 3 * I.k, "\u20AC", true)
  ];
  return Object.assign({ kind: "eis", text, hasList: true, steps: shuf(pool).slice(0, 4) }, iceList(I));
}
function gBest() {
  const P = pk(PEOPLE.filter((p) => !p.f)), I = ICE(), n = pk([2, 3]);
  const text = P.n + " geht mit seinem Vater und seiner Oma in die Eisdiele " + I.name + ". Der Vater bestellt ein Spagetti-Eis, " + P.n + " einen Schokobecher. Die Oma m\xF6chte nur eine Portion Eis mit " + n + " Kugeln. Wie viel Geld m\xFCssen sie insgesamt bezahlen?";
  const kg = n === 2 ? "2 \xB7 " + E(I.k) : "3 \xB7 " + E(I.k), tot = I.sp * 100 + I.sb * 100 + n * I.k;
  return Object.assign({ kind: "best", text, hasList: true, steps: [
    mkChoice("Welche Rechnung passt zur Frage?", E(I.sp * 100) + " + " + E(I.sb * 100) + " + " + kg, [E(I.sp * 100) + " + " + E(I.sb * 100) + " \u2212 " + kg, E(I.sp * 100) + " + " + E(I.sb * 100) + " + " + E(I.k)], "25px"),
    mkNum("Wie viel Euro m\xFCssen sie insgesamt bezahlen?", tot, "\u20AC", true)
  ] }, iceList(I));
}
const KINDS = [
  { id: "mul", ic: "\u{1F39F}\uFE0F", t: "Mal-Rechnung finden", d: "Eintritt oder Br\xF6tchen f\xFCr alle zusammen", gen: gMul },
  { id: "add", ic: "\u{1F37F}", t: "Zusammenrechnen", d: "Eintritt + Popcorn + Getr\xE4nk", gen: gAdd },
  { id: "div", ic: "\u{1F455}", t: "Packung teilen", d: "Was kostet eins aus der Packung?", gen: gDiv },
  { id: "change", ic: "\u{1F4B6}", t: "Wechselgeld", d: "Mit einem Schein bezahlen: Was kommt zur\xFCck?", gen: gChange },
  { id: "reicht", ic: "\u{1F382}", t: "Reicht das Geld?", d: "Geburtstag: alle Kinder bezahlen, Geld pr\xFCfen", gen: gReicht },
  { id: "eis", ic: "\u{1F366}", t: "Eisdiele: Text und Preisliste", d: "Wichtige Infos finden, mehrere Fragen l\xF6sen", gen: gEis },
  { id: "best", ic: "\u{1F368}", t: "Bestellung", d: "Preise aus der Karte zusammenrechnen", gen: gBest }
];
const KGEN = {};
KINDS.forEach((k) => {
  KGEN[k.id] = k.gen;
});
function newStore() {
  return { v: 1, kinds: {}, rounds: 0 };
}
const parseNum = (s) => {
  const v = parseFloat(String(s).replace(",", "."));
  return isNaN(v) ? null : v;
};
const sameNum = (st, inp) => {
  const v = parseNum(inp);
  if (v === null) return false;
  return st.cents ? Math.round(v * 100) === st.a : v === st.a;
};
const fmtAns = (st) => st.cents ? fc(st.a) : String(st.a);
window.__Component = class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.store = this.load();
    this.tasks = [];
    this.ti = 0;
    this.si = 0;
    this.tok = 0;
    this.fresh = false;
    this.off = [];
    this.res = { ok: 0, bad: 0, open: [] };
    this.state = { screen: "hub", input: "", tries: 0, msg: "", ok: null, answered: false, needNext: false, ver: 0, cho: -1 };
  }
  load() {
    try {
      const o = JSON.parse(window.WSILS.getItem("wsi.sach.v1") || "null");
      if (o && o.kinds) return o;
    } catch (e) {
    }
    return newStore();
  }
  save() {
    try {
      window.WSILS.setItem("wsi.sach.v1", JSON.stringify(this.store));
    } catch (e) {
    }
  }
  componentDidMount() {
    this._kd = (e) => {
      if (this.state.screen !== "round" || this.cur().t !== "n") return;
      const k = e.key;
      if (k >= "0" && k <= "9" && k.length === 1 || k === ",") this.press(k);
      else if (k === "Backspace") this.press("DEL");
      else if (k === "Enter") {
        if (this.state.needNext) this.next();
        else this.press("OK");
      } else return;
      if (e.preventDefault) e.preventDefault();
    };
    document.addEventListener("keydown", this._kd);
  }
  cur() {
    const t = this.tasks[this.ti];
    return t ? t.steps[this.si] : { t: "n", q: "", a: 0, unit: "" };
  }
  /* ---- Runde ---- */
  pickKinds(n, only) {
    if (only) {
      const a = [];
      for (let i = 0; i < n; i++) a.push(only);
      return a;
    }
    const out = [];
    let last = "";
    for (let i = 0; i < n; i++) {
      const w = KINDS.map((k) => {
        const s = this.store.kinds[k.id] || { n: 0, ok: 0 };
        const rate = s.n ? 1 - s.ok / s.n : 0.5;
        return k.id === last ? 0 : 1 + rate * 2;
      });
      let tot = 0;
      w.forEach((x) => {
        tot += x;
      });
      let r = Math.random() * tot, idx = 0;
      for (let j = 0; j < w.length; j++) {
        r -= w[j];
        if (r <= 0) {
          idx = j;
          break;
        }
      }
      last = KINDS[idx].id;
      out.push(last);
    }
    return out;
  }
  start(n, only) {
    this.tasks = this.pickKinds(n, only).map((id) => {
      const t = KGEN[id]();
      t.fail = false;
      return t;
    });
    this.only = only || "";
    this.n = n;
    this.ti = 0;
    this.si = 0;
    this.res = { ok: 0, bad: 0, open: [] };
    this.tok++;
    this.setStep();
    this.setState({ screen: "round" });
  }
  setStep() {
    this.fresh = false;
    this.off = [];
    this.setState({ input: "", tries: 0, msg: "", ok: null, answered: false, needNext: false, cho: -1, ver: this.state.ver + 1 });
  }
  quit() {
    this.tok++;
    this.setState({ screen: "hub" });
  }
  press(key) {
    const s = this.state;
    if (s.screen !== "round" || s.answered || this.cur().t !== "n") return;
    const now = Date.now(), lp = this._lp;
    this._lp = { k: key, t: now };
    if (lp && lp.k === key && now - lp.t < 90) return;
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
      if (key === ",") {
        if (v.indexOf(",") < 0 && v.length > 0 && v.length < 5) v += ",";
      } else if (v.length < 6) v += key;
    }
    this.setState({ input: v, ok: null, msg: s.tries ? s.msg : "" });
  }
  submit() {
    const s = this.state, st = this.cur();
    if (!s.input) return;
    if (sameNum(st, s.input)) {
      this.right();
      return;
    }
    this.tasks[this.ti].fail = true;
    if (s.tries === 0) {
      this.fresh = true;
      this.setState({ tries: 1, ok: false, msg: s.input + " stimmt noch nicht. Lies die Aufgabe noch einmal und rechne in Ruhe." });
      return;
    }
    this.setState({ answered: true, ok: false, needNext: true, msg: "Richtig ist " + fmtAns(st) + (st.unit ? " " + st.unit : "") + ". Das \xFCben wir gleich noch einmal." });
  }
  pickOpt(i) {
    const s = this.state, st = this.cur();
    if (s.answered || st.t !== "c" || this.off.indexOf(i) >= 0) return;
    if (i === st.c) {
      this.setState({ cho: i });
      this.right();
      return;
    }
    this.tasks[this.ti].fail = true;
    if (s.tries === 0) {
      this.off.push(i);
      this.setState({ tries: 1, ok: false, msg: "Das passt noch nicht. Was wird gefragt? Lies noch einmal." });
      return;
    }
    this.setState({ answered: true, ok: false, needNext: true, cho: st.c, msg: "Richtig ist: " + st.opts[st.c] });
  }
  right() {
    const tok = this.tok, s = this.state;
    this.setState({ answered: true, ok: true, msg: s.tries ? "Geschafft!" : pk(["Richtig!", "Genau!", "Super!", "Stimmt!"]) });
    setTimeout(() => {
      if (this.tok === tok) this.next();
    }, s.tries ? 1e3 : 600);
  }
  next() {
    const t = this.tasks[this.ti], st = t.steps[this.si];
    st.done = st.t === "c" ? st.opts[st.c] : st.q.replace(/\?$/, "") + ": " + fmtAns(st) + (st.unit ? " " + st.unit : "");
    this.si++;
    if (this.si >= t.steps.length) {
      const k = this.store.kinds[t.kind] || (this.store.kinds[t.kind] = { n: 0, ok: 0 });
      k.n++;
      if (!t.fail) k.ok++;
      if (t.fail) {
        this.res.bad++;
        const nm = KINDS.filter((x) => x.id === t.kind)[0].t;
        if (this.res.open.indexOf(nm) < 0) this.res.open.push(nm);
      } else this.res.ok++;
      this.ti++;
      this.si = 0;
      if (this.ti >= this.tasks.length) {
        this.store.rounds++;
        this.save();
        this.tok++;
        this.setState({ screen: "done" });
        return;
      }
      this.save();
    }
    this.tok++;
    this.setStep();
  }
  renderVals() {
    const s = this.state, self = this, st = this.store, v = {};
    v.isHub = s.screen === "hub";
    v.isRound = s.screen === "round";
    v.isDone = s.screen === "done";
    v.startMix10 = () => self.start(10);
    v.startMix20 = () => self.start(20);
    v.kinds = KINDS.map((k) => {
      const x = st.kinds[k.id];
      return { ic: k.ic, t: k.t, d: k.d, bg: "#FBFAFF", stat: x ? x.ok + " von " + x.n + " gleich richtig" : "neu", go: () => self.start(8, k.id) };
    });
    const t = this.tasks[this.ti] || { text: "", steps: [{ t: "n", q: "", a: 0, unit: "" }] }, cur = this.cur();
    v.text = t.text;
    v.hasList = !!t.hasList;
    v.listTitle = t.listTitle || "";
    v.listRows = t.listRows || [];
    v.q = cur.q;
    v.isChoice = cur.t === "c";
    v.isNum = cur.t === "n";
    v.doneLines = t.steps.slice(0, this.si).filter((x) => x.done).map((x) => ({ t: x.done }));
    v.counter = Math.min(this.ti + 1, this.tasks.length) + " / " + this.tasks.length;
    v.pct = this.tasks.length ? Math.round(this.ti / this.tasks.length * 100) : 0;
    v.shown = s.input || " ";
    v.unit = cur.unit || "";
    v.boxBd = s.ok === true ? "#3FAE5B" : s.ok === false ? "#E5484D" : "#D5CCF2";
    v.boxBg = s.ok === true ? "#E3F5E8" : s.ok === false ? "#FDE7E5" : "#FAF8FF";
    v.msg = s.msg;
    v.msgColor = s.ok === true ? "#2E7D46" : s.ok === false ? "#B34700" : "#5A4E8C";
    v.needNext = s.needNext;
    v.next = () => self.next();
    v.quit = () => self.quit();
    v.opts = (cur.opts || []).map((o, i) => {
      const off = self.off.indexOf(i) >= 0, good = s.answered && i === cur.c && (s.ok === true || s.needNext);
      return { t: o, fs: cur.fs || "28px", pick: () => self.pickOpt(i), op: off ? "0.45" : "1", bg: good ? "#E3F5E8" : off ? "#FDE7E5" : "#fff", bd: good ? "#3FAE5B" : off ? "#E5484D" : "#C9BEEF" };
    });
    const key = (l, press, bg, fg, edge, size) => ({ l, press, bg, fg, edge, size: size || "40px" });
    const dig = (d) => key(d, () => self.press(d), "#fff", "#2A1F5C", "#C9BEEF");
    v.padRows = [
      { keys: [dig("7"), dig("8"), dig("9")] },
      { keys: [dig("4"), dig("5"), dig("6")] },
      { keys: [dig("1"), dig("2"), dig("3")] },
      { keys: [key("\u232B", () => self.press("DEL"), "#FDE7E5", "#9B1C1C", "#E5A3A3", "34px"), dig("0"), dig(",")] },
      { keys: [key("OK", () => self.press("OK"), "#5B3FC4", "#fff", "#3B2A7A", "34px")] }
    ];
    const r = this.res;
    v.sumLine = this.tasks.length + " Aufgaben: " + r.ok + " ohne Fehler, " + r.bad + " mit Fehlern.";
    v.hasOpen = r.open.length > 0;
    v.openText = r.open.join(", ");
    v.again = () => self.start(self.n, self.only);
    v.toHub = () => self.quit();
    return v;
  }
};

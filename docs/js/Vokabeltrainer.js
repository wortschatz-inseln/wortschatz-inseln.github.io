const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function shuf(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = ri(0, i), t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}
const TOPICS = {
  hello: { en: "Hello & me", sent: "", w: [["hello", "Hallo", "\u{1F44B}"], ["boy", "Junge", "\u{1F466}"], ["girl", "M\xE4dchen", "\u{1F467}"], ["teacher", "Lehrer/in", "\u{1F9D1}\u200D\u{1F3EB}"], ["friend", "Freund/in", "\u{1F91D}"], ["name", "Name", "\u{1F3F7}\uFE0F"], ["happy", "gl\xFCcklich", "\u{1F600}"], ["sad", "traurig", "\u{1F622}"], ["please", "bitte", "\u{1F64F}"]] },
  numbers: { en: "Numbers", sent: "", w: [["one", "eins", "1"], ["two", "zwei", "2"], ["three", "drei", "3"], ["four", "vier", "4"], ["five", "f\xFCnf", "5"], ["six", "sechs", "6"], ["seven", "sieben", "7"], ["eight", "acht", "8"], ["nine", "neun", "9"], ["ten", "zehn", "10"], ["eleven", "elf", "11"], ["twelve", "zw\xF6lf", "12"], ["twenty", "zwanzig", "20"]] },
  colours: { en: "Colours", sent: "It is |.", w: [["red", "rot", "#E5484D"], ["blue", "blau", "#2F6FD0"], ["yellow", "gelb", "#FFD23D"], ["green", "gr\xFCn", "#3FAE5B"], ["orange", "orange", "#F5902E"], ["purple", "lila", "#8E5BD0"], ["black", "schwarz", "#1F2430"], ["white", "wei\xDF", "#FFFFFF"], ["brown", "braun", "#8B5A2B"], ["pink", "rosa", "#F58FB8"]] },
  school: { en: "School things", sent: "I can see a |.", w: [["pencil", "Bleistift", "\u270F\uFE0F"], ["pen", "Stift", "\u{1F58A}\uFE0F"], ["book", "Buch", "\u{1F4D6}"], ["bag", "Schultasche", "\u{1F392}"], ["ruler", "Lineal", "\u{1F4CF}"], ["scissors", "Schere", "\u2702\uFE0F"], ["computer", "Computer", "\u{1F4BB}"], ["clock", "Uhr", "\u{1F550}"], ["school", "Schule", "\u{1F3EB}"], ["door", "T\xFCr", "\u{1F6AA}"]] },
  family: { en: "My family", sent: "This is my |.", w: [["mother", "Mutter", "\u{1F469}"], ["father", "Vater", "\u{1F468}"], ["brother", "Bruder", "\u{1F466}"], ["sister", "Schwester", "\u{1F467}"], ["grandma", "Oma", "\u{1F475}"], ["grandpa", "Opa", "\u{1F474}"], ["baby", "Baby", "\u{1F476}"], ["family", "Familie", "\u{1F46A}"]] },
  animals: { en: "Animals", sent: "I can see a |.", w: [["dog", "Hund", "\u{1F436}"], ["cat", "Katze", "\u{1F431}"], ["fish", "Fisch", "\u{1F41F}"], ["bird", "Vogel", "\u{1F426}"], ["frog", "Frosch", "\u{1F438}"], ["bee", "Biene", "\u{1F41D}"], ["horse", "Pferd", "\u{1F434}"], ["cow", "Kuh", "\u{1F42E}"], ["pig", "Schwein", "\u{1F437}"], ["rabbit", "Hase", "\u{1F430}"]] },
  food: { en: "Food & drinks", sent: "", w: [["apple", "Apfel", "\u{1F34E}"], ["banana", "Banane", "\u{1F34C}"], ["bread", "Brot", "\u{1F35E}"], ["cheese", "K\xE4se", "\u{1F9C0}"], ["milk", "Milch", "\u{1F95B}"], ["water", "Wasser", "\u{1F4A7}"], ["pizza", "Pizza", "\u{1F355}"], ["egg", "Ei", "\u{1F95A}"], ["cake", "Kuchen", "\u{1F370}"], ["chocolate", "Schokolade", "\u{1F36B}"]] },
  clothes: { en: "Clothes", sent: "", w: [["cap", "M\xFCtze", "\u{1F9E2}"], ["shirt", "Hemd", "\u{1F455}"], ["trousers", "Hose", "\u{1F456}"], ["dress", "Kleid", "\u{1F457}"], ["shoes", "Schuhe", "\u{1F45F}"], ["socks", "Socken", "\u{1F9E6}"], ["jacket", "Jacke", "\u{1F9E5}"], ["scarf", "Schal", "\u{1F9E3}"], ["gloves", "Handschuhe", "\u{1F9E4}"]] },
  weather: { en: "Weather & seasons", sent: "", w: [["sunny", "sonnig", "\u2600\uFE0F"], ["rainy", "regnerisch", "\u{1F327}\uFE0F"], ["windy", "windig", "\u{1F4A8}"], ["cloudy", "bew\xF6lkt", "\u2601\uFE0F"], ["snowy", "verschneit", "\u2744\uFE0F"], ["spring", "Fr\xFChling", "\u{1F331}"], ["summer", "Sommer", "\u{1F3D6}\uFE0F"], ["autumn", "Herbst", "\u{1F342}"], ["winter", "Winter", "\u26C4"], ["rainbow", "Regenbogen", "\u{1F308}"]] },
  festivals: { en: "Festivals", sent: "", w: [["Christmas", "Weihnachten", "\u{1F384}"], ["Easter", "Ostern", "\u{1F423}"], ["Halloween", "Halloween", "\u{1F383}"], ["birthday", "Geburtstag", "\u{1F382}"], ["present", "Geschenk", "\u{1F381}"], ["party", "Party", "\u{1F389}"], ["Santa", "Weihnachtsmann", "\u{1F385}"], ["card", "Karte", "\u{1F48C}"], ["candle", "Kerze", "\u{1F56F}\uFE0F"]] }
};
const ORDER = ["hello", "numbers", "colours", "school", "family", "animals", "food", "body", "clothes", "weather", "festivals"];
const FREE = 6;
function loadStore(ls) {
  try {
    const o = JSON.parse(ls.getItem("wsi.hafen.v1") || "null");
    if (o && o.topics) return o;
  } catch (e) {
  }
  return { topics: {} };
}
window.__Component = class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.store = loadStore(window.WSILS);
    this.topic = this.pickTopic();
    this.build();
    this.state = { idx: 0, tried: [], solved: false, built: "", used: [], wrongTile: false, done: false, fail: false };
  }
  pickTopic() {
    let id = "";
    try {
      id = window.WSILS.getItem("wsi.hafen.cur") || "";
    } catch (e) {
    }
    if (!TOPICS[id]) {
      id = "animals";
      for (let i = 0; i < ORDER.length; i++) {
        const k = ORDER[i], d = this.store.topics[k];
        if (TOPICS[k] && this.isOpen(i) && !(d && d.done)) {
          id = k;
          break;
        }
      }
    }
    return id;
  }
  isOpen(i) {
    if (i < FREE) return true;
    for (let j = i; j < ORDER.length; j++) {
      const d = this.store.topics[ORDER[j]];
      if (j > i && d && d.done) return true;
    }
    const p = this.store.topics[ORDER[i - 1]];
    return !!(p && p.done);
  }
  nextTopic() {
    const i = ORDER.indexOf(this.topic);
    for (let j = i + 1; j < ORDER.length; j++) {
      if (!TOPICS[ORDER[j]]) {
        return { id: "body", name: "My body", href: "KoerperEnglisch.html", open: this.isOpen(j) };
      }
      return { id: ORDER[j], name: TOPICS[ORDER[j]].en, href: "", open: this.isOpen(j) };
    }
    return null;
  }
  save() {
    try {
      window.WSILS.setItem("wsi.hafen.v1", JSON.stringify(this.store));
    } catch (e) {
    }
  }
  /* Aufgaben für diese Runde erzeugen (jede Runde neu gemischt) */
  build() {
    const T = TOPICS[this.topic], rec = this.store.topics[this.topic] || { w: {} };
    const words = T.w.map((w) => w[0]);
    const score = (w) => {
      const x = (rec.w || {})[w] || { n: 0, ok: 0 };
      return x.ok - x.n * 0.4 + Math.random() * 1.5;
    };
    let pool = words.slice().sort((a, b) => score(a) - score(b));
    const pickWord = (i) => pool[i % pool.length];
    const types = ["listen", "listen", "read", "build", "listen", "read", "build", T.sent ? "chunk" : "listen"];
    this.pics = {};
    this.de = {};
    T.w.forEach((w) => {
      this.pics[w[0]] = w[2];
      this.de[w[0]] = w[1];
    });
    this.tasks = types.map((type, i) => {
      const word = pickWord(i), others = shuf(words.filter((w) => w !== word));
      if (type === "build") {
        const extra = shuf("abcdefghilmnoprstu".split("").filter((c) => word.toLowerCase().indexOf(c) < 0)).slice(0, word.length < 5 ? 1 : 2);
        return { type, word, letters: shuf(word.split("").concat(extra)) };
      }
      const n = type === "chunk" ? 2 : 3;
      return { type, word, options: shuf([word].concat(others.slice(0, n))) };
    });
    this.total = this.tasks.length;
    this.fails = 0;
  }
  restart(id) {
    if (id) this.topic = id;
    try {
      window.WSILS.setItem("wsi.hafen.cur", this.topic);
    } catch (e) {
    }
    this.build();
    this.setState({ idx: 0, tried: [], solved: false, built: "", used: [], wrongTile: false, done: false, fail: false });
  }
  say(text) {
    try {
      const u = new window.SpeechSynthesisUtterance(text);
      u.lang = "en-GB";
      u.rate = 0.8;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch (e) {
    }
  }
  pick(choice) {
    const t = this.tasks[this.state.idx];
    if (this.state.solved) return;
    if (choice === t.word) {
      this.setState({ solved: true });
      const st = TOPICS[this.topic].sent;
      this.say(t.type === "chunk" && st ? st.replace("|", t.word) : t.word);
    } else {
      this.setState({ tried: this.state.tried.concat([choice]), fail: true });
    }
  }
  tap(i) {
    const s = this.state;
    const t = this.tasks[s.idx];
    if (s.solved || s.used.indexOf(i) !== -1) return;
    const ch = t.letters[i];
    if (ch === t.word[s.built.length]) {
      const built = s.built + ch;
      const solved = built === t.word;
      this.setState({ built, used: s.used.concat([i]), wrongTile: false, solved });
      if (solved) this.say(t.word);
    } else {
      this.setState({ wrongTile: true, fail: true });
    }
  }
  /* Wort-Statistik und Abschluss */
  record(word, ok) {
    const rec = this.store.topics[this.topic] || (this.store.topics[this.topic] = { w: {}, runs: 0, done: false });
    if (!rec.w) rec.w = {};
    const x = rec.w[word] || (rec.w[word] = { n: 0, ok: 0 });
    x.n++;
    if (ok) x.ok++;
  }
  finishRun() {
    const rec = this.store.topics[this.topic] || (this.store.topics[this.topic] = { w: {}, runs: 0, done: false });
    rec.runs = (rec.runs || 0) + 1;
    rec.done = true;
    rec.last = Date.now();
    this.save();
  }
  advance() {
    const s = this.state, t = this.tasks[s.idx];
    this.record(t.word, !s.fail);
    if (s.fail) this.fails++;
    if (s.idx >= this.tasks.length - 1) {
      this.finishRun();
      this.setState({ done: true });
    } else {
      this.save();
      this.setState({ idx: s.idx + 1, tried: [], solved: false, built: "", used: [], wrongTile: false, fail: false });
    }
  }
  renderVals() {
    const s = this.state, T = TOPICS[this.topic];
    const t = this.tasks[Math.min(s.idx, this.tasks.length - 1)];
    const crates = this.tasks.map((_, i) => {
      const full = i < s.idx || i === s.idx && s.solved || s.done;
      const cur = i === s.idx && !s.solved && !s.done;
      return { fill: full ? "#B9775A" : cur ? "#FFC23D" : "#fff", border: full ? "#8B5A2B" : cur ? "#D99A12" : "#C9DDE4" };
    });
    const picOf = (w) => {
      const p = this.pics[w] || "";
      return p.charAt(0) === "#" ? { isSw: true, isEm: false, sw: p, em: "" } : { isSw: false, isEm: true, sw: "", em: p };
    };
    const isOpt = t.type === "listen" || t.type === "read";
    const options = (isOpt ? t.options : []).map((o, k) => Object.assign({
      label: "Bild " + (k + 1),
      cls: s.solved && o === t.word ? "pick-right" : s.tried.indexOf(o) !== -1 ? "pick-tried" : "",
      disabled: s.tried.indexOf(o) !== -1,
      pick: () => this.pick(o)
    }, picOf(o)));
    const slots = t.type === "build" ? t.word.split("").map((ch, i) => ({ ch, color: i < s.built.length ? "#10304A" : "#C5D6DE" })) : [];
    const tiles = t.type === "build" ? t.letters.map((ch, i) => ({ ch, cls: s.used.indexOf(i) !== -1 ? "tile-used" : "", tap: () => this.tap(i) })) : [];
    const words = t.type === "chunk" ? t.options.map((w) => ({ text: w, disabled: s.tried.indexOf(w) !== -1 || s.solved, cls: s.tried.indexOf(w) !== -1 ? "pick-tried" : "", pick: () => this.pick(w) })) : [];
    const labels = { listen: "Listen and find", read: "Read and find", build: "Build the word", chunk: "Finish the sentence" };
    const prompts = {
      listen: ["H\xF6r zu! Welches Bild passt?", "Tippe auf \u201EListen\u201C, dann auf das Bild."],
      read: ["Lies das Wort. Welches Bild passt?", "Tippe aufs Wort, dann h\xF6rst du es."],
      build: ["Bau das Wort mit den Buchstaben.", "Die graue Vorlage hilft dir."],
      chunk: ["Welches Wort passt in den Satz?", "Schau dir das Bild an."]
    };
    let msg = "";
    let msgColor = "#0C7C74";
    if (s.solved) msg = ["Great!", "Well done!", "Super!", "Yes, that's right!"][s.idx % 4] + " \u2013 " + t.word + " hei\xDFt " + this.de[t.word] + ".";
    else if (s.wrongTile) {
      msg = "Schau auf die Vorlage: Welcher Buchstabe kommt jetzt?";
      msgColor = "#B45309";
    } else if (s.tried.length) {
      msg = "Nicht ganz \u2013 h\xF6r oder schau noch einmal.";
      msgColor = "#B45309";
    }
    const kikiText = s.done ? "Wow, alles an Bord!" : s.solved ? "Super gemacht!" : t.type === "build" ? "Schau genau hin!" : "Ahoi! Los geht's.";
    const sp = (T.sent || "I can see a |.").split("|");
    const nx = this.nextTopic();
    const uniq = [];
    this.tasks.forEach((k) => {
      if (uniq.indexOf(k.word) < 0) uniq.push(k.word);
    });
    return Object.assign({
      crates,
      notDone: !s.done,
      done: s.done,
      num: s.idx + 1,
      total: this.tasks.length,
      topicName: T.en,
      stepLabel: labels[t.type],
      prompt: prompts[t.type][0],
      promptDe: prompts[t.type][1],
      isListen: t.type === "listen",
      isRead: t.type === "read",
      isBuild: t.type === "build",
      isChunk: t.type === "chunk",
      showOptions: isOpt,
      word: t.word,
      options,
      slots,
      tiles,
      words,
      sentStart: sp[0],
      sentEnd: sp[1] || ".",
      gapText: s.solved ? t.word : "",
      gapColor: "#0C7C74",
      solved: s.solved,
      msg,
      msgColor,
      kiki: kikiText,
      speakWord: () => this.say(t.word),
      next: () => this.advance(),
      doneWords: uniq.join(", "),
      unlockNote: nx && nx.open && !(this.store.topics[nx.id] && this.store.topics[nx.id].done) ? " Neu freigeschaltet: " + nx.name + "." : "",
      hasNext: !!(nx && nx.open),
      nextName: nx ? nx.name : "",
      again: () => this.restart(),
      goNext: () => {
        if (!nx) return;
        if (nx.href) {
          try {
            window.location.href = nx.href.replace(".html", ".html");
          } catch (e) {
          }
        } else this.restart(nx.id);
      },
      pic: picOf(t.word)
    });
  }
};

const G3 = [
  ["hello", "Hello & me", "Begr\xFC\xDFen, sich vorstellen", 9],
  ["numbers", "Numbers", "Zahlen bis 20", 13],
  ["colours", "Colours", "Farben", 10],
  ["school", "School things", "Schulsachen", 10],
  ["family", "My family", "Familie", 8],
  ["animals", "Animals", "Tiere", 10],
  ["food", "Food & drinks", "Essen und Trinken", 10],
  ["body", "My body", "K\xF6rper", 10, "KoerperEnglisch.html"],
  ["clothes", "Clothes", "Kleidung", 9],
  ["weather", "Weather & seasons", "Wetter und Jahreszeiten", 10],
  ["festivals", "Festivals", "Feste im Jahr", 9]
];
const FREE = 6;
const G4 = [
  ["Shopping", "Einkaufen"],
  ["My dream house", "Mein Traumhaus"],
  ["My day", "Mein Tag, Wochentage"],
  ["Free time", "Freizeit und Sport"],
  ["My favourite animal", "Mein Lieblingstier"],
  ["Children of the world", "Kinder der Welt"],
  ["In town", "In der Stadt"]
];
window.__Component = class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { grade: 3 };
    this.store = { topics: {} };
    try {
      const o = JSON.parse(window.WSILS.getItem("wsi.hafen.v1") || "null");
      if (o && o.topics) this.store = o;
    } catch (e) {
    }
  }
  isDone(i) {
    const d = this.store.topics[G3[i][0]];
    return !!(d && d.done);
  }
  isOpen(i) {
    if (i < FREE || this.isDone(i)) return true;
    for (let j = i + 1; j < G3.length; j++) if (this.isDone(j)) return true;
    return this.isDone(i - 1);
  }
  renderVals() {
    const g = this.state.grade, self = this;
    let todayIdx = -1;
    for (let i = FREE - 1; i < G3.length; i++) if (this.isOpen(i) && !this.isDone(i)) {
      todayIdx = i;
      break;
    }
    if (todayIdx < 0) {
      for (let i = 0; i < FREE - 1; i++) if (!this.isDone(i)) {
        todayIdx = i;
        break;
      }
    }
    const themes = g === 3 ? G3.map((t, i) => {
      const open = this.isOpen(i), done = this.isDone(i), today = i === todayIdx, d = this.store.topics[t[0]] || { w: {} };
      let known = 0;
      Object.keys(d.w || {}).forEach((k2) => {
        if (d.w[k2].ok > 0) known++;
      });
      const k = t[4] ? done ? t[3] : 0 : Math.min(known, t[3]);
      return {
        en: t[1],
        de: t[2],
        isOpen: open,
        isLocked: !open,
        isDone: done,
        isToday: today && !done,
        count: done ? "geschafft" : k + "/" + t[3],
        width: (done ? 100 : Math.round(k / t[3] * 100)) + "%",
        bar: done ? "#0C7C74" : "#D99A12",
        bg: today ? "#FFF4D6" : "#fff",
        border: today ? "#FFC23D" : done ? "#0C7C74" : "#C9DDE4",
        shadow: today ? "#D99A12" : "#C9DDE4",
        cls: today ? "today" : "",
        href: t[4] || "Vokabeltrainer.html",
        lockText: i > 0 ? "erst \u201E" + G3[i - 1][1] + "\u201C schaffen" : "",
        go: () => {
          try {
            window.WSILS.setItem("wsi.hafen.cur", t[0]);
          } catch (e) {
          }
        }
      };
    }) : G4.map((t) => ({ en: t[0], de: t[1], count: "", width: "0%", isOpen: false, isLocked: true, isDone: false, isToday: false, lockText: "ab Klasse 4" }));
    const kiki = todayIdx >= 0 ? "Als N\xE4chstes wartet \u201E" + G3[todayIdx][1] + "\u201C. H\xF6ren, finden, bauen \u2013 los geht's! Fertige Themen kannst du jederzeit noch einmal \xFCben." : "Alle Ladungen sind an Bord! Du kannst jedes Thema noch einmal \xFCben.";
    return {
      themes,
      kiki,
      is3: g === 3,
      is4: g === 4,
      c3: g === 3 ? "tab-on" : "btn-soft",
      c4: g === 4 ? "tab-on" : "btn-soft",
      set3: () => this.setState({ grade: 3 }),
      set4: () => this.setState({ grade: 4 })
    };
  }
};

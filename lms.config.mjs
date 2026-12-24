// Pengaturan situs Let Me See: KKA. Penjelasan tiap baris ada di lms.config.mjs milik LMSX.
import mods from "./content/import/kka-modules.mjs";

export default {
  id: "kka",                     // kunci penyimpanan progres. Jangan diubah.
  brand: "Let Me See: KKA",
  subject: "Konsep Kecerdasan Artifisial",
  term: "Semester 3 · 2026",
  credit: "© 2026 Simon",
  app: { name: "KKA", icon: "neurology-fill" },

  theme: { mode: "dark", color: "dynamic", seed: "#ff2e7e" },
  live: true,

  groups: [
    { id: "eas", title: "Latihan EAS" },
  ],
  modules: mods,
  labs: [
    { id: "csp", title: "CSP", desc: "Backtracking, forward checking, AC-3, MRV, dan LCV", icon: "hub-fill" },
    { id: "minimax", title: "Minimax & Alpha-Beta", desc: "Pohon permainan dan cabang yang dipangkas", icon: "account_tree-fill" },
    { id: "logika", title: "Logika PL & FOL", desc: "Tabel kebenaran, CNF, unifikasi, dan resolusi", icon: "rule-fill" },
    { id: "fuzzy", title: "Fuzzy Logic", desc: "Mamdani, Sugeno, dan Tsukamoto", icon: "ssid_chart" },
  ],
  links: [
    { title: "myITS Classroom", url: "https://classroom.its.ac.id", icon: "school-fill" },
    { title: "myITS Portal", url: "https://portal.its.ac.id", icon: "apps" },
    { title: "myITS Academics", url: "https://mia.its.ac.id", icon: "history_edu" },
  ],
};

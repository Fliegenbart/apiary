export const QUEEN_COLORS = {
  weiss: "#e7e5e4",
  gelb: "#facc15",
  rot: "#f87171",
  gruen: "#34d399",
  blau: "#60a5fa",
};

export const HIVE_COLORS = ["#f2b544", "#ff7b5c", "#5dbb9a", "#5e89ff", "#d466a8"];

export const HIVES_INIT = [
  {
    id: "h1",
    name: "Linde",
    number: 1,
    location: "Dachterrasse Altona",
    color: HIVE_COLORS[0],
    queenYear: 2023,
    queenColor: "rot",
    queenName: "Maja I",
    frames: 10,
    supers: 2,
    strength: "stark",
    lastInspection: "2026-03-01",
    qrCode: "APIARY-H1-2026",
    notes: [
      {
        id: "n1",
        date: "2026-03-01",
        text: "Guter Futterstand, Volk aktiv bei 12 Grad. Brutnest auf 5 Waben.",
        type: "inspection",
      },
      {
        id: "n2",
        date: "2026-02-15",
        text: "Oxalsaeure-Behandlung durchgefuehrt.",
        type: "treatment",
      },
    ],
    treatments: [
      {
        id: "t1",
        date: "2026-02-15",
        type: "Oxalsaeure",
        method: "Traeufeln",
        dose: "3.5 ml pro Wabengasse",
        notes: "Brutfrei, 2 Grad",
        status: "done",
      },
      {
        id: "t2",
        date: "2026-07-15",
        type: "Ameisensaeure",
        method: "Langzeit",
        dose: "200 ml 60 Prozent",
        notes: "Nach Honigernte",
        status: "planned",
      },
    ],
    queenHistory: [
      {
        year: 2023,
        name: "Maja I",
        color: "rot",
        origin: "Eigennachzucht",
        notes: "Sanftmuetig, gute Legeleistung",
      },
      {
        year: 2021,
        name: "Sumsi",
        color: "weiss",
        origin: "Imkerverein",
        notes: "Geschwaermt 2023",
      },
    ],
    voiceNotes: [
      {
        id: "v1",
        date: "2026-03-01",
        duration: "0:42",
        label: "Durchsicht",
        text: "Volk sitzt auf 8 Waben, 3 Brutwaben, Futter reicht.",
      },
    ],
    honeyHarvests: [{ year: 2025, spring: 18.5, summer: 22.3, total: 40.8 }],
    photos: [
      {
        id: "p1",
        date: "2026-03-01",
        label: "Brutwabe Rahmen 4",
        analysis: {
          health: "gut",
          brood: "geschlossen und kompakt",
          issues: null,
          confidence: 92,
        },
      },
    ],
    sensors: {
      weight: [38.2, 38.5, 38.8, 39.1, 38.9, 39.3, 39.7],
      temperature: [18, 19, 21, 20, 22, 21, 23],
      humidity: [62, 58, 55, 60, 52, 54, 50],
    },
  },
  {
    id: "h2",
    name: "Kastanie",
    number: 2,
    location: "Hinterhof Schanze",
    color: HIVE_COLORS[1],
    queenYear: 2024,
    queenColor: "gruen",
    queenName: "Bella",
    frames: 10,
    supers: 1,
    strength: "mittel",
    lastInspection: "2026-02-28",
    qrCode: "APIARY-H2-2026",
    notes: [
      {
        id: "n3",
        date: "2026-02-28",
        text: "Schwaches Brutnest, Futterkontrolle noetig.",
        type: "inspection",
      },
    ],
    treatments: [
      {
        id: "t3",
        date: "2026-02-15",
        type: "Oxalsaeure",
        method: "Traeufeln",
        dose: "3.5 ml pro Wabengasse",
        notes: "",
        status: "done",
      },
      {
        id: "t4",
        date: "2026-07-20",
        type: "Ameisensaeure",
        method: "Langzeit",
        dose: "200 ml 60 Prozent",
        notes: "",
        status: "planned",
      },
    ],
    queenHistory: [
      {
        year: 2024,
        name: "Bella",
        color: "gruen",
        origin: "Imkerverein Hamm",
        notes: "Standbegattet",
      },
    ],
    voiceNotes: [],
    honeyHarvests: [{ year: 2025, spring: 12.0, summer: 15.7, total: 27.7 }],
    photos: [],
    sensors: {
      weight: [32.1, 32.3, 32.0, 31.8, 31.9, 32.2, 32.4],
      temperature: [17, 18, 20, 19, 21, 20, 22],
      humidity: [65, 62, 58, 63, 56, 58, 54],
    },
  },
  {
    id: "h3",
    name: "Akazie",
    number: 3,
    location: "Dachterrasse Altona",
    color: HIVE_COLORS[2],
    queenYear: 2024,
    queenColor: "gruen",
    queenName: "Flora",
    frames: 12,
    supers: 3,
    strength: "stark",
    lastInspection: "2026-03-05",
    qrCode: "APIARY-H3-2026",
    notes: [
      {
        id: "n4",
        date: "2026-03-05",
        text: "Sehr starkes Volk, Schwarmstimmung beobachten.",
        type: "inspection",
      },
      {
        id: "n5",
        date: "2026-03-05",
        text: "Drohnenrahmen eingehaengt.",
        type: "management",
      },
    ],
    treatments: [
      {
        id: "t5",
        date: "2026-02-15",
        type: "Oxalsaeure",
        method: "Traeufeln",
        dose: "3.5 ml pro Wabengasse",
        notes: "",
        status: "done",
      },
    ],
    queenHistory: [
      {
        year: 2024,
        name: "Flora",
        color: "gruen",
        origin: "Eigennachzucht",
        notes: "Schwarmtraege Linie",
      },
    ],
    voiceNotes: [],
    honeyHarvests: [{ year: 2025, spring: 24.2, summer: 28.1, total: 52.3 }],
    photos: [
      {
        id: "p2",
        date: "2026-03-05",
        label: "Weiselzellen",
        analysis: {
          health: "achtung",
          brood: "Weiselzellen sichtbar",
          issues: "Schwarmstimmung",
          confidence: 87,
        },
      },
    ],
    sensors: {
      weight: [44.1, 44.5, 45.0, 45.3, 45.8, 46.2, 46.5],
      temperature: [19, 20, 22, 21, 23, 22, 24],
      humidity: [58, 55, 52, 56, 50, 52, 48],
    },
  },
];

export const URBAN_CHECKLIST = [
  {
    id: "u1",
    text: "Veterinaeramt-Registrierung",
    done: true,
    info: "Bienenvölker muessen beim zustaendigen Veterinaeramt gemeldet werden.",
  },
  {
    id: "u2",
    text: "Nachbarschaft informieren",
    done: true,
    info: "Kein Rechtsanspruch, aber in der Stadt sehr empfehlenswert.",
  },
  {
    id: "u3",
    text: "Flugraum checken",
    done: false,
    info: "Flugrichtung sollte nicht auf Terrassen oder Gehwege zeigen.",
  },
  {
    id: "u4",
    text: "Wasserquelle bereitstellen",
    done: false,
    info: "Schale mit Moos oder Korken verhindert Ertrinken.",
  },
  {
    id: "u5",
    text: "Schwarmfang-Set bereit",
    done: false,
    info: "In dicht bebauten Quartieren ist schnelles Handeln wichtig.",
  },
  {
    id: "u6",
    text: "Haftpflicht abgeschlossen",
    done: true,
    info: "Sinnvoll fuer private und gewerbliche Stadtimkerei.",
  },
];

export const ONBOARDING_STEPS = [
  {
    title: "Willkommen bei Apiary OS",
    text: "Dein Stockbuch fuer urbane Imkerei, optimiert fuer den Alltag am iPhone.",
  },
  {
    title: "Alles pro Volk an einem Ort",
    text: "Durchsichten, Behandlungen, Sensoren und Fotos sind direkt am Volk gebuendelt.",
  },
  {
    title: "Schnelle Erfassung unterwegs",
    text: "Notizen, Aufgaben und Sprachmemos funktionieren ohne Desktop-UI oder Tabellenchaos.",
  },
];

export const TIPS = {
  2: {
    title: "Maerz-Tipp",
    text: "Erster Reinigungsflug: Futterstand kontrollieren und nur kurz oeffnen.",
    action: "Futterstand checken",
  },
  3: {
    title: "April-Tipp",
    text: "Honigraum aufsetzen und ab jetzt woechentlich auf Schwarmzellen pruefen.",
    action: "Schwarmroutine starten",
  },
  4: {
    title: "Mai-Tipp",
    text: "Schwarmzeit: alle 7 Tage kontrollieren, Ableger bilden und Weiselzellen bewerten.",
    action: "Ableger planen",
  },
};

export const NECTAR_CALENDAR = [
  { month: "Jan", intensity: 0, plants: [] },
  { month: "Feb", intensity: 1, plants: ["Hasel", "Erle"] },
  { month: "Mae", intensity: 2, plants: ["Weide", "Krokus", "Loewenzahn"] },
  { month: "Apr", intensity: 4, plants: ["Kirsche", "Raps", "Obst"] },
  { month: "Mai", intensity: 5, plants: ["Raps", "Akazie", "Kastanie"] },
  { month: "Jun", intensity: 5, plants: ["Linde", "Klee", "Phacelia"] },
  { month: "Jul", intensity: 4, plants: ["Linde", "Sonnenblume"] },
  { month: "Aug", intensity: 3, plants: ["Heide", "Sonnenblume"] },
  { month: "Sep", intensity: 2, plants: ["Efeu"] },
  { month: "Okt", intensity: 1, plants: ["Efeu"] },
  { month: "Nov", intensity: 0, plants: [] },
  { month: "Dez", intensity: 0, plants: [] },
];

export const YEAR_TASKS = [
  { monthIndex: 0, icon: "Frost", tasks: ["Flugloch beobachten", "Futterstand schaetzen", "Maeusegitter pruefen"] },
  { monthIndex: 1, icon: "Start", tasks: ["Reinigungsflug beobachten", "Totenfall kontrollieren", "Brutfreiheit bewerten"] },
  { monthIndex: 2, icon: "Pollen", tasks: ["Erste Durchsicht", "Futterstand pruefen", "Drohnenrahmen einsetzen"] },
  { monthIndex: 3, icon: "Blüte", tasks: ["Honigraeume aufsetzen", "Schwarmkontrolle starten", "Jede Woche pruefen"] },
  { monthIndex: 4, icon: "Schwarm", tasks: ["Ableger bilden", "Weiselzellen prüfen", "Fruehtracht schleudern"] },
  { monthIndex: 5, icon: "Sommer", tasks: ["Honig schleudern", "Volkstärke vergleichen", "Varroa-Konzept vorbereiten"] },
  { monthIndex: 6, icon: "Ernte", tasks: ["Letzte Schleuderung", "Ameisensaeure planen", "Auffuetterung beginnen"] },
  { monthIndex: 7, icon: "Balance", tasks: ["Auffuetterung abschliessen", "Varroakontrolle", "Weiselrichtigkeit pruefen"] },
  { monthIndex: 8, icon: "Herbst", tasks: ["Gewicht kontrollieren", "Flugloch einengen", "Maeusegitter anbringen"] },
  { monthIndex: 9, icon: "Regen", tasks: ["Sturmschutz pruefen", "Ruhe bewahren", "Futter beobachten"] },
  { monthIndex: 10, icon: "Nebel", tasks: ["Oxalsaeure vorbereiten", "Flugloch frei halten", "Material sortieren"] },
  { monthIndex: 11, icon: "Winter", tasks: ["Brutfrei behandeln", "Saison rueckblicken", "Naechstes Jahr planen"] },
];

export const WEATHER = [
  { day: "Heute", temp: 11, icon: "Sonne", wind: 8, rain: 5, status: "Gut fuer kurze Durchsicht" },
  { day: "Di", temp: 13, icon: "Sonne", wind: 6, rain: 0, status: "Starker Flug" },
  { day: "Mi", temp: 10, icon: "Wolken", wind: 12, rain: 18, status: "Beobachten" },
  { day: "Do", temp: 8, icon: "Regen", wind: 21, rain: 72, status: "Stock geschlossen lassen" },
  { day: "Fr", temp: 9, icon: "Wolken", wind: 14, rain: 26, status: "Kurze Checks moeglich" },
];

export const COMMUNITY_FEED = [
  {
    id: "f1",
    user: "Lena K.",
    area: "Ottensen",
    time: "vor 2 h",
    type: "Schwarm",
    likes: 14,
    text: "Erster Schwarmfang der Saison. Wer hat noch eine freie Kiste?",
  },
  {
    id: "f2",
    user: "Marc B.",
    area: "Barmbek",
    time: "vor 5 h",
    type: "Bericht",
    likes: 8,
    text: "Lindentracht im Stadtpark dieses Jahr sehr stark. Die Waage zeigt plus 3,2 kg.",
  },
  {
    id: "f3",
    user: "Imkerverein HH-Nord",
    area: "Winterhude",
    time: "vor 1 Tag",
    type: "Event",
    likes: 22,
    text: "Naechster Stammtisch am 15. Maerz um 19 Uhr im Cafe Luise.",
  },
];

export const HONEY_CUSTOMERS = [
  { id: "c1", name: "Cafe Luise", jars: 24, price: 8.5, lastOrder: "2025-09-15", type: "Gastro" },
  { id: "c2", name: "Bio-Markt Schanze", jars: 48, price: 7.5, lastOrder: "2025-10-01", type: "Einzelhandel" },
  { id: "c3", name: "Nachbarschaft", jars: 30, price: 6.0, lastOrder: "2025-08-20", type: "Direkt" },
];

export const ACHIEVEMENTS = [
  { id: "a1", title: "Erste Durchsicht", description: "Erstes Volk dokumentiert", done: true, icon: "Check" },
  { id: "a2", title: "Behandlungs-Profi", description: "Alle Treatments sauber geplant", done: true, icon: "Shield" },
  { id: "a3", title: "12-Wochen-Streak", description: "12 Wochen am Ball bleiben", done: false, progress: 8, total: 12, icon: "Fire" },
  { id: "a4", title: "Honig-Champion", description: "Ueber 100 kg Jahresernte", done: false, progress: 120.8, total: 100, icon: "Jar" },
];

export const MENTORS = [
  { name: "Margarete S.", experience: "12 Jahre", distance: "0.8 km", specialty: "Stadtimkerei, Buckfast" },
  { name: "Thomas R.", experience: "25 Jahre", distance: "2.1 km", specialty: "Demeter, wesensgemaess" },
];

export const EXCHANGE_ITEMS = [
  { id: "x1", mode: "Biete", item: "2 Ableger 2026", area: "Ottensen", user: "Lena K." },
  { id: "x2", mode: "Suche", item: "Buckfast-Koenigin", area: "Eppendorf", user: "Thomas R." },
  { id: "x3", mode: "Biete", item: "5 leere Zargen", area: "Barmbek", user: "Marc B." },
];

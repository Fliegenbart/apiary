import { Router, type IRouter } from "express";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

const learnContent = [
  {
    id: 1,
    title: "Frühjahrsdurchsicht",
    category: "Saisonhinweis",
    content:
      "Ab Mitte März bei über 12°C die erste Durchsicht durchführen. Futtervorräte prüfen, Weiselrichtigkeit feststellen und Bodenschieber reinigen.",
    season: "Frühling",
    icon: "flower",
  },
  {
    id: 2,
    title: "Varroabehandlung im Sommer",
    category: "Behandlung",
    content:
      "Nach der letzten Honigernte im Juli/August sofort mit der Varroabehandlung beginnen. Ameisensäure 60% oder 85% einsetzen. Behandlung bei Temperaturen zwischen 15-25°C.",
    season: "Sommer",
    icon: "shield",
  },
  {
    id: 3,
    title: "Schwarmkontrolle",
    category: "Tipp",
    content:
      "Von April bis Juni wöchentlich Schwarmkontrolle durchführen. Weiselzellen brechen oder Ableger bilden. Auf verengten Brutraum achten.",
    season: "Frühling",
    icon: "alert",
  },
  {
    id: 4,
    title: "Honigernte richtig durchführen",
    category: "Ernte",
    content:
      "Honig erst ernten, wenn mindestens 2/3 der Waben verdeckelt sind. Wassergehalt unter 18% mit Refraktometer prüfen. Bienenfluchten 24h vorher einlegen.",
    season: "Sommer",
    icon: "droplet",
  },
  {
    id: 5,
    title: "Einfütterung im Herbst",
    category: "Saisonhinweis",
    content:
      "Ab Ende August mit der Einfütterung beginnen. Pro Volk ca. 15-20 kg Zucker als Sirup (3:2) oder Fertigfutter. Bis Ende September abschließen.",
    season: "Herbst",
    icon: "package",
  },
  {
    id: 6,
    title: "Nektarkalender: März",
    category: "Nektarkalender",
    content:
      "Weide (Salix), Haselnuss, Krokus, Schneeglöckchen. Erste Pollentracht – wichtig für die Volksentwicklung. Trachtlücke beachten!",
    season: "Frühling",
    icon: "calendar",
  },
  {
    id: 7,
    title: "Nektarkalender: Mai-Juni",
    category: "Nektarkalender",
    content:
      "Raps, Obstblüte, Löwenzahn, Robinie (Akazie). Haupttracht – Honigräume rechtzeitig aufsetzen. Schwarmstimmung beobachten.",
    season: "Frühling",
    icon: "calendar",
  },
  {
    id: 8,
    title: "Oxalsäurebehandlung im Winter",
    category: "Behandlung",
    content:
      "In der brutfreien Phase (November-Dezember) Oxalsäure träufeln. 3,5% Oxalsäure-Lösung, 30-50ml pro Zarge je nach Volksstärke. Nur einmal anwenden!",
    season: "Winter",
    icon: "thermometer",
  },
  {
    id: 9,
    title: "Wachsmotten vorbeugen",
    category: "Tipp",
    content:
      "Leere Waben kühl und luftig lagern. Schwefelstreifen oder Essigsäure zur Desinfektion verwenden. Regelmäßig kontrollieren.",
    season: null,
    icon: "bug",
  },
  {
    id: 10,
    title: "Königinnen zeichnen",
    category: "Tipp",
    content:
      "Königinnen nach internationalem Farbcode zeichnen: Weiß (1/6), Gelb (2/7), Rot (3/8), Grün (4/9), Blau (5/0). Erleichtert Weiselkontrolle und Altersbestimmung.",
    season: null,
    icon: "crown",
  },
];

router.get("/learn", requireAuth, async (_req, res): Promise<void> => {
  res.json(learnContent);
});

export default router;

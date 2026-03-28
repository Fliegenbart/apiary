import { Router, type IRouter } from "express";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

router.get("/conditions", requireAuth, async (_req, res): Promise<void> => {
  res.json({
    temperature: 22,
    humidity: 65,
    windSpeed: 12,
    description: "Teilweise bewölkt, ideale Bedingungen für Bienenflug",
    forecast: [
      { day: "Heute", tempHigh: 24, tempLow: 14, description: "Sonnig", icon: "sun" },
      { day: "Morgen", tempHigh: 22, tempLow: 13, description: "Teilweise bewölkt", icon: "cloud-sun" },
      { day: "Übermorgen", tempHigh: 19, tempLow: 11, description: "Regenschauer", icon: "cloud-rain" },
      { day: "Donnerstag", tempHigh: 21, tempLow: 12, description: "Bewölkt", icon: "cloud" },
      { day: "Freitag", tempHigh: 25, tempLow: 15, description: "Sonnig", icon: "sun" },
    ],
    nectarFlow: "Mittel – Linde und Robinie blühen noch, Sommertracht läuft ab",
    recommendation:
      "Guter Tag für Durchsichten. Windgeschwindigkeit unter 20 km/h. Temperaturen über 18°C – Bienen fliegen aktiv. Honigräume kontrollieren.",
  });
});

export default router;

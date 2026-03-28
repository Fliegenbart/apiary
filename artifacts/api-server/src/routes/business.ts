import { Router, type IRouter } from "express";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

router.get("/business/overview", requireAuth, async (_req, res): Promise<void> => {
  res.json({
    totalHarvest: 187.5,
    totalRevenue: 2812.5,
    totalCustomers: 24,
    recentSales: [
      { id: 1, customer: "Bio-Laden Sonnenschein", product: "Sommerblüte", amount: 5, price: 75.0, date: "2026-02-15T10:00:00Z" },
      { id: 2, customer: "Café Honigbiene", product: "Lindenhonig", amount: 3, price: 52.5, date: "2026-02-10T14:30:00Z" },
      { id: 3, customer: "Markt Friedrichshain", product: "Stadthonig", amount: 12, price: 180.0, date: "2026-02-01T08:00:00Z" },
      { id: 4, customer: "Familie Müller", product: "Rapshonig", amount: 2, price: 28.0, date: "2026-01-28T16:00:00Z" },
      { id: 5, customer: "Restaurant Gartenlaube", product: "Waldhonig", amount: 4, price: 72.0, date: "2026-01-20T11:00:00Z" },
    ],
    topProducts: [
      { name: "Sommerblüte", totalKg: 65.0, revenue: 975.0 },
      { name: "Lindenhonig", totalKg: 42.5, revenue: 743.75 },
      { name: "Stadthonig", totalKg: 38.0, revenue: 570.0 },
      { name: "Rapshonig", totalKg: 28.0, revenue: 336.0 },
      { name: "Waldhonig", totalKg: 14.0, revenue: 187.5 },
    ],
  });
});

export default router;

import { db, usersTable, hivesTable, hiveMembersTable, notesTable, treatmentsTable, queenHistoryTable, harvestsTable } from "@workspace/db";
import crypto from "crypto";

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

async function seed() {
  console.log("Seeding database...");

  const [user] = await db
    .insert(usersTable)
    .values({
      name: "Max Imker",
      email: "demo@summsumm.app",
      passwordHash: hashPassword("demo1234"),
    })
    .onConflictDoNothing()
    .returning();

  if (!user) {
    console.log("Demo user already exists, skipping seed.");
    process.exit(0);
  }

  const [hive1] = await db
    .insert(hivesTable)
    .values({
      name: "Sonnenvolk",
      location: "Dachgarten Kreuzberg",
      strength: "stark",
      status: "aktiv",
      lastInspection: new Date("2026-03-05T14:00:00Z"),
      weight: 38.5,
      temperature: 35.2,
      humidity: 62,
      userId: user.id,
    })
    .returning();

  const [hive2] = await db
    .insert(hivesTable)
    .values({
      name: "Waldvolk",
      location: "Gemeinschaftsgarten Neukölln",
      strength: "mittel",
      status: "aktiv",
      lastInspection: new Date("2026-02-20T10:00:00Z"),
      weight: 29.0,
      temperature: 34.8,
      humidity: 58,
      userId: user.id,
    })
    .returning();

  const [hive3] = await db
    .insert(hivesTable)
    .values({
      name: "Stadtvolk",
      location: "Balkon Friedrichshain",
      strength: "schwach",
      status: "beobachten",
      lastInspection: new Date("2026-01-15T11:00:00Z"),
      weight: 22.3,
      temperature: 33.1,
      humidity: 70,
      userId: user.id,
    })
    .returning();

  for (const hive of [hive1, hive2, hive3]) {
    await db.insert(hiveMembersTable).values({ hiveId: hive.id, userId: user.id, role: "owner" });
  }

  await db.insert(notesTable).values([
    { hiveId: hive1.id, userId: user.id, content: "Starker Bienenflug beobachtet. Brut auf 6 Waben. Futtervorräte gut.", type: "durchsicht" },
    { hiveId: hive1.id, userId: user.id, content: "Weiselzelle am unteren Wabenrand entdeckt – beobachten!", type: "notiz" },
    { hiveId: hive1.id, userId: user.id, content: "Honigraum aufgesetzt. Absperrgitter eingelegt.", type: "durchsicht" },
    { hiveId: hive2.id, userId: user.id, content: "Volksstärke mittel. 4 Waben Brut. Pollen wird eingetragen.", type: "durchsicht" },
    { hiveId: hive2.id, userId: user.id, content: "Varroa-Windel eingeschoben für 3-Tage-Zählung.", type: "notiz" },
    { hiveId: hive3.id, userId: user.id, content: "Schwaches Volk, nur 2 Waben besetzt. Zufütterung nötig.", type: "durchsicht" },
  ]);

  await db.insert(treatmentsTable).values([
    {
      hiveId: hive1.id, userId: user.id, type: "Ameisensäure", product: "MAQS 68,2g", dosage: "2 Streifen",
      status: "done", plannedDate: new Date("2026-02-01T10:00:00Z"), completedDate: new Date("2026-02-01T10:30:00Z"),
      notes: "Behandlung durchgeführt bei 18°C",
    },
    {
      hiveId: hive1.id, userId: user.id, type: "Oxalsäure", product: "Oxuvar 5.7%", dosage: "30ml",
      status: "planned", plannedDate: new Date("2026-04-15T10:00:00Z"),
      notes: "Geplant für brutfreie Phase",
    },
    {
      hiveId: hive2.id, userId: user.id, type: "Ameisensäure", product: "MAQS 68,2g", dosage: "2 Streifen",
      status: "planned", plannedDate: new Date("2026-03-20T10:00:00Z"),
    },
    {
      hiveId: hive3.id, userId: user.id, type: "Milchsäure", product: "Milchsäure 15%", dosage: "Sprühen",
      status: "planned", plannedDate: new Date("2026-03-25T10:00:00Z"),
      notes: "Volk schwach – sanfte Behandlung",
    },
  ]);

  await db.insert(queenHistoryTable).values([
    {
      hiveId: hive1.id, queenName: "Aurelia", breed: "Carnica", color: "Blau (2025)",
      introduced: new Date("2025-05-15T10:00:00Z"), status: "aktiv",
      notes: "Sanftmütig, gute Legeleistung",
    },
    {
      hiveId: hive2.id, queenName: "Bianka", breed: "Buckfast", color: "Grün (2024)",
      introduced: new Date("2024-06-01T10:00:00Z"), status: "aktiv",
      notes: "Schwarmträge, gute Honigproduktion",
    },
    {
      hiveId: hive3.id, queenName: "Clara", breed: "Carnica", color: "Weiß (2026)",
      introduced: new Date("2026-01-10T10:00:00Z"), status: "aktiv",
      notes: "Neue Königin, wird beobachtet",
    },
    {
      hiveId: hive1.id, queenName: "Diana", breed: "Carnica", color: "Rot (2023)",
      introduced: new Date("2023-04-20T10:00:00Z"), status: "ersetzt",
      notes: "Wurde durch Aurelia ersetzt",
    },
  ]);

  await db.insert(harvestsTable).values([
    {
      hiveId: hive1.id, userId: user.id, amount: 18.5, unit: "kg", honeyType: "Sommerblüte", quality: "Premium",
      harvestDate: new Date("2025-07-15T09:00:00Z"), notes: "Sehr klarer, goldener Honig",
    },
    {
      hiveId: hive1.id, userId: user.id, amount: 12.0, unit: "kg", honeyType: "Lindenhonig", quality: "Gut",
      harvestDate: new Date("2025-08-10T09:00:00Z"), notes: "Leicht minzig im Geschmack",
    },
    {
      hiveId: hive2.id, userId: user.id, amount: 14.0, unit: "kg", honeyType: "Stadthonig", quality: "Premium",
      harvestDate: new Date("2025-07-20T09:00:00Z"),
    },
    {
      hiveId: hive2.id, userId: user.id, amount: 8.5, unit: "kg", honeyType: "Rapshonig", quality: "Gut",
      harvestDate: new Date("2025-06-01T09:00:00Z"), notes: "Cremig gerührt",
    },
  ]);

  console.log("Seed complete!");
  console.log("Login: demo@summsumm.app / demo1234");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});

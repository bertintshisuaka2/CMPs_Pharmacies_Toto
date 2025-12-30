import { drizzle } from "drizzle-orm/mysql2";
import { locations, productCategories } from "./drizzle/schema.js";

const db = drizzle(process.env.DATABASE_URL);

async function seed() {
  console.log("Seeding database...");

  // Seed locations (4 CMPS pharmacies)
  const locationData = [
    {
      name: "CMPS-Kambove",
      address: "63 Avenue KAMBOVE croisement MANIEMA, Lubumbashi",
      phone: "+243 825760626",
      operatingHours: "Lundi à Samedi: 8h - 18h",
      isActive: true,
    },
    {
      name: "CMPS-Révolution",
      address: "5254 Avenue de la Révolution, Lubumbashi",
      phone: "+243 811529368",
      operatingHours: "24h/24 - 7j/7",
      isActive: true,
    },
    {
      name: "CMPS-ISP",
      address: "1279 Avenue de la Révolution, Lubumbashi",
      phone: "+243 811529368",
      operatingHours: "24h/24 - 7j/7",
      isActive: true,
    },
    {
      name: "CMPS-Hypnose",
      address: "BATIMENT HYPNOSE -MALL, Lubumbashi",
      phone: "+243 891322622",
      operatingHours: "Lundi à Samedi: 8h - 22h",
      isActive: true,
    },
  ];

  for (const loc of locationData) {
    await db.insert(locations).values(loc);
    console.log(`✓ Created location: ${loc.name}`);
  }

  // Seed product categories
  const categoryData = [
    { name: "Produits Européens", description: "Médicaments et produits pharmaceutiques européens" },
    { name: "Génériques", description: "Médicaments génériques indiens et locaux" },
    { name: "Consommables Médicaux", description: "Matériel médical et consommables" },
    { name: "Réactifs de Laboratoire", description: "Réactifs et produits pour laboratoires" },
    { name: "Denk-Pharma", description: "Produits exclusifs Denk-Pharma" },
  ];

  for (const cat of categoryData) {
    await db.insert(productCategories).values(cat);
    console.log(`✓ Created category: ${cat.name}`);
  }

  console.log("\n✅ Database seeded successfully!");
  process.exit(0);
}

seed().catch((error) => {
  console.error("❌ Seeding failed:", error);
  process.exit(1);
});

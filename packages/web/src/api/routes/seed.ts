import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { sql } from "drizzle-orm";

export const seed = new Hono()
  .get("/", async (c) => {
    // Check if already seeded
    const [existing] = await db.select({ count: sql<number>`count(*)` }).from(schema.menuCategories);
    if (Number(existing?.count) > 0) {
      return c.json({ message: "Already seeded", skipped: true }, 200);
    }

    // ── Categories ──
    const cats = await db.insert(schema.menuCategories).values([
      { name: "Somali Mains", description: "Traditional Somali rice, stew & grilled dishes", icon: "🍛" },
      { name: "Breakfast", description: "Morning staples — canjeero, suqaar, eggs", icon: "🍳" },
      { name: "Soups & Stews", description: "Hearty broths and slow-cooked stews", icon: "🥘" },
      { name: "Grills", description: "Charcoal-grilled meats and skewers", icon: "🔥" },
      { name: "Beverages", description: "Fresh juices, teas, and soft drinks", icon: "🥤" },
      { name: "Desserts", description: "Halwa, fresh fruits, and sweets", icon: "🍮" },
    ]).returning();

    const [mainsCat, breakfastCat, soupsCat, grillsCat, bevCat, dessertCat] = cats;

    // ── Menu Items ──
    await db.insert(schema.menuItems).values([
      // Mains
      { categoryId: mainsCat.id, name: "Bariis Iskukaris", nameAr: "بريس إسكوكريس", description: "Somali spiced rice with raisins and caramelized onions", price: 850, cost: 300, isAvailable: true, prepTime: 25 },
      { categoryId: mainsCat.id, name: "Hilib Ari", nameAr: "هليب عري", description: "Slow-cooked goat stew with cumin and coriander", price: 1200, cost: 450, isAvailable: true, prepTime: 40 },
      { categoryId: mainsCat.id, name: "Suugo Suqaar", nameAr: "سوغو سوقار", description: "Somali pasta with spiced beef and tomato sauce", price: 950, cost: 350, isAvailable: true, prepTime: 20 },
      { categoryId: mainsCat.id, name: "Cambuulo iyo Bun", nameAr: "قمبولو يو بون", description: "Adzuki beans slow-cooked with butter and sugar", price: 650, cost: 180, isAvailable: true, prepTime: 15 },
      { categoryId: mainsCat.id, name: "Maraq Digaag", nameAr: "مرق دجاج", description: "Chicken in traditional Somali broth with vermicelli", price: 900, cost: 320, isAvailable: true, prepTime: 30 },
      // Breakfast
      { categoryId: breakfastCat.id, name: "Canjeero", nameAr: "قنجيرو", description: "Fermented flatbread — light and spongy", price: 350, cost: 80, isAvailable: true, prepTime: 10 },
      { categoryId: breakfastCat.id, name: "Muufo", nameAr: "موفو", description: "Corn flatbread with sesame and butter", price: 300, cost: 70, isAvailable: true, prepTime: 12 },
      { categoryId: breakfastCat.id, name: "Xalwo Spaghetti", nameAr: "خلو سباغيتي", description: "Breakfast spaghetti Somali-style with spices", price: 600, cost: 200, isAvailable: true, prepTime: 15 },
      // Soups
      { categoryId: soupsCat.id, name: "Maraq Hilib", nameAr: "مرق هليب", description: "Rich meat broth with vegetables and spices", price: 550, cost: 180, isAvailable: true, prepTime: 20 },
      { categoryId: soupsCat.id, name: "Digaag Maraq", nameAr: "دجاج مرق", description: "Clear chicken soup with herbs", price: 500, cost: 150, isAvailable: true, prepTime: 18 },
      // Grills
      { categoryId: grillsCat.id, name: "Kalluun Shiilan", nameAr: "كلون شيلان", description: "Grilled whole fish with lemon and chilli", price: 1400, cost: 500, isAvailable: true, prepTime: 30, isSpecial: true },
      { categoryId: grillsCat.id, name: "Hilib Adhi Shilaal", nameAr: "هليب عدهي شيلال", description: "Charcoal goat ribs — signature dish", price: 1800, cost: 700, isAvailable: true, prepTime: 45, isSpecial: true },
      { categoryId: grillsCat.id, name: "Digaag Shilaal", nameAr: "دجاج شيلال", description: "Whole grilled chicken rubbed in Somali spice blend", price: 1300, cost: 450, isAvailable: true, prepTime: 35 },
      // Beverages
      { categoryId: bevCat.id, name: "Shaah Somali", nameAr: "شاه صومالي", description: "Spiced Somali tea with cardamom and cinnamon", price: 150, cost: 30, isAvailable: true, prepTime: 5 },
      { categoryId: bevCat.id, name: "Fresh Mango Juice", nameAr: "عصير مانجو", description: "Freshly squeezed mango — Kenyan variety", price: 250, cost: 70, isAvailable: true, prepTime: 5 },
      { categoryId: bevCat.id, name: "Caano Geel", nameAr: "قانو جيل", description: "Fresh camel milk — chilled or warm", price: 400, cost: 120, isAvailable: true, prepTime: 3 },
      { categoryId: bevCat.id, name: "Soft Drink", nameAr: "مشروب غازي", description: "Assorted sodas — Coke, Fanta, Sprite", price: 120, cost: 50, isAvailable: true, prepTime: 2 },
      // Desserts
      { categoryId: dessertCat.id, name: "Xalwo", nameAr: "خلو", description: "Traditional Somali halwa — cardamom and ghee", price: 350, cost: 100, isAvailable: true, prepTime: 5 },
      { categoryId: dessertCat.id, name: "Fresh Fruit Plate", nameAr: "طبق فواكه", description: "Seasonal tropical fruits", price: 400, cost: 150, isAvailable: true, prepTime: 5 },
    ]);

    // ── Tables ──
    await db.insert(schema.tables).values([
      { number: "T1", capacity: 2, status: "available", section: "indoor" },
      { number: "T2", capacity: 4, status: "available", section: "indoor" },
      { number: "T3", capacity: 4, status: "available", section: "indoor" },
      { number: "T4", capacity: 6, status: "available", section: "indoor" },
      { number: "T5", capacity: 6, status: "available", section: "outdoor" },
      { number: "T6", capacity: 8, status: "available", section: "outdoor" },
      { number: "T7", capacity: 4, status: "available", section: "vip" },
      { number: "T8", capacity: 6, status: "available", section: "vip" },
      { number: "T9", capacity: 2, status: "available", section: "outdoor" },
      { number: "T10", capacity: 10, status: "available", section: "indoor" },
    ]);

    // ── Rooms ──
    await db.insert(schema.rooms).values([
      { number: "101", type: "single", floor: 1, pricePerNight: 4500, status: "available", description: "Cozy single room with garden view" },
      { number: "102", type: "single", floor: 1, pricePerNight: 4500, status: "available", description: "Single room with city view" },
      { number: "103", type: "double", floor: 1, pricePerNight: 7500, status: "available", description: "Double room with king bed" },
      { number: "104", type: "double", floor: 1, pricePerNight: 7500, status: "available", description: "Double room with twin beds" },
      { number: "201", type: "deluxe", floor: 2, pricePerNight: 10000, status: "available", description: "Deluxe room with balcony" },
      { number: "202", type: "deluxe", floor: 2, pricePerNight: 10000, status: "available", description: "Deluxe corner room — panoramic view" },
      { number: "203", type: "double", floor: 2, pricePerNight: 7500, status: "available", description: "Double room, second floor" },
      { number: "204", type: "double", floor: 2, pricePerNight: 7500, status: "available", description: "Double room with desk" },
      { number: "301", type: "suite", floor: 3, pricePerNight: 18000, status: "available", description: "Executive suite with living area", amenities: JSON.stringify(["wifi", "minibar", "jacuzzi", "ocean-view"]) },
      { number: "302", type: "suite", floor: 3, pricePerNight: 18000, status: "available", description: "Presidential suite — full floor", amenities: JSON.stringify(["wifi", "minibar", "jacuzzi", "private-terrace"]) },
    ]);

    // ── Staff ──
    await db.insert(schema.staff).values([
      { name: "Abdirahman Hassan", role: "manager", phone: "+254700000001", email: "abdi@tidings.co.ke", salary: 85000, shift: "morning", status: "active" },
      { name: "Fadumo Ali", role: "receptionist", phone: "+254700000002", email: "fadumo@tidings.co.ke", salary: 45000, shift: "morning", status: "active" },
      { name: "Yusuf Osman", role: "chef", phone: "+254700000003", salary: 60000, shift: "morning", status: "active" },
      { name: "Hafsa Mohamud", role: "chef", phone: "+254700000004", salary: 55000, shift: "afternoon", status: "active" },
      { name: "Ahmed Warsame", role: "waiter", phone: "+254700000005", salary: 35000, shift: "morning", status: "active" },
      { name: "Nasra Ibrahim", role: "waiter", phone: "+254700000006", salary: 35000, shift: "afternoon", status: "active" },
      { name: "Omar Jama", role: "waiter", phone: "+254700000007", salary: 35000, shift: "night", status: "active" },
      { name: "Hodan Sheikh", role: "housekeeper", phone: "+254700000008", salary: 32000, shift: "morning", status: "active" },
      { name: "Safia Nur", role: "housekeeper", phone: "+254700000009", salary: 32000, shift: "afternoon", status: "active" },
      { name: "Bashir Farah", role: "cashier", phone: "+254700000010", salary: 40000, shift: "morning", status: "active" },
    ]);

    // ── Inventory ──
    await db.insert(schema.inventoryItems).values([
      { name: "Basmati Rice", category: "produce", unit: "kg", currentStock: 50, minStock: 20, costPerUnit: 120, supplier: "Mombasa Grains Ltd" },
      { name: "Goat Meat", category: "meat", unit: "kg", currentStock: 15, minStock: 10, costPerUnit: 750, supplier: "Eastleigh Butchery" },
      { name: "Chicken (whole)", category: "meat", unit: "pieces", currentStock: 20, minStock: 10, costPerUnit: 650, supplier: "Eastleigh Butchery" },
      { name: "Tilapia Fish", category: "meat", unit: "kg", currentStock: 8, minStock: 5, costPerUnit: 400, supplier: "Mombasa Seafood" },
      { name: "Camel Milk", category: "dairy", unit: "litre", currentStock: 12, minStock: 5, costPerUnit: 200, supplier: "Garissa Farms" },
      { name: "Cooking Oil", category: "produce", unit: "litre", currentStock: 30, minStock: 10, costPerUnit: 180, supplier: "Bidco" },
      { name: "Cardamom", category: "spices", unit: "kg", currentStock: 2, minStock: 0.5, costPerUnit: 3500, supplier: "Spice Market" },
      { name: "Coriander", category: "spices", unit: "kg", currentStock: 1.5, minStock: 0.5, costPerUnit: 400, supplier: "Spice Market" },
      { name: "Tomatoes", category: "produce", unit: "kg", currentStock: 20, minStock: 10, costPerUnit: 80, supplier: "Nairobi Market" },
      { name: "Onions", category: "produce", unit: "kg", currentStock: 25, minStock: 10, costPerUnit: 60, supplier: "Nairobi Market" },
      { name: "Cumin", category: "spices", unit: "kg", currentStock: 1, minStock: 0.3, costPerUnit: 800, supplier: "Spice Market" },
      { name: "Spaghetti", category: "produce", unit: "kg", currentStock: 10, minStock: 5, costPerUnit: 120, supplier: "Bidco" },
      { name: "Sugar", category: "produce", unit: "kg", currentStock: 30, minStock: 10, costPerUnit: 130, supplier: "Mumias Sugar" },
      { name: "Tea Leaves", category: "beverages", unit: "kg", currentStock: 5, minStock: 2, costPerUnit: 600, supplier: "Kericho Gold" },
      { name: "Mango (fresh)", category: "produce", unit: "kg", currentStock: 15, minStock: 5, costPerUnit: 100, supplier: "Nairobi Market" },
      { name: "Gas Cylinders", category: "other", unit: "pieces", currentStock: 3, minStock: 2, costPerUnit: 6000, supplier: "Total Kenya" },
    ]);

    // ── Customers (sample) ──
    await db.insert(schema.customers).values([
      { name: "Mohamed Abdi", phone: "+254722000001", nationality: "Somali", loyaltyPoints: 250, totalVisits: 8, totalSpent: 45000 },
      { name: "Amina Hassan", phone: "+254722000002", nationality: "Kenyan", loyaltyPoints: 100, totalVisits: 3, totalSpent: 12000 },
      { name: "David Ochieng", phone: "+254722000003", nationality: "Kenyan", loyaltyPoints: 50, totalVisits: 2, totalSpent: 8500 },
    ]);

    return c.json({ message: "Database seeded successfully", seeded: true }, 200);
  });

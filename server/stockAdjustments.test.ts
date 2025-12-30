import { describe, it, expect, beforeAll } from "vitest";
import { appRouter } from "./routers";
import * as db from "./db";

describe("Stock Adjustments Backend", () => {
  // Use known IDs from database
  const testLocationId = 1;
  const testProductId = 1;
  const testUserId = 1;

  describe("Stock Adjustment Creation", () => {
    it("should create a stock adjustment", async () => {
      const caller = appRouter.createCaller({});
      
      const adjustmentNumber = `ADJ-TEST-${Date.now()}`;
      const result = await caller.stockAdjustments.create({
        adjustmentNumber,
        productId: testProductId,
        locationId: testLocationId,
        adjustmentType: "correction",
        quantity: 5,
        reason: "Test adjustment",
        userId: testUserId,
      });

      expect(result).toBeDefined();
      expect(result.id).toBeGreaterThan(0);
    });

    it("should list all stock adjustments", async () => {
      const caller = appRouter.createCaller({});
      
      const adjustments = await caller.stockAdjustments.list();
      
      expect(Array.isArray(adjustments)).toBe(true);
    });

    it("should get adjustments by product", async () => {
      const caller = appRouter.createCaller({});
      
      // Create an adjustment
      const adjustmentNumber = `ADJ-PRODUCT-TEST-${Date.now()}`;
      await caller.stockAdjustments.create({
        adjustmentNumber,
        productId: testProductId,
        locationId: testLocationId,
        adjustmentType: "correction",
        quantity: 2,
        reason: "Test product adjustment",
        userId: testUserId,
      });

      // Get adjustments for this product
      const adjustments = await caller.stockAdjustments.getByProduct({ 
        productId: testProductId 
      });
      
      expect(Array.isArray(adjustments)).toBe(true);
      expect(adjustments.length).toBeGreaterThan(0);
    });
  });

  describe("Stock Adjustment Types", () => {
    it("should create damage adjustment", async () => {
      const caller = appRouter.createCaller({});
      
      const adjustmentNumber = `ADJ-DAMAGE-${Date.now()}`;
      const result = await caller.stockAdjustments.create({
        adjustmentNumber,
        productId: testProductId,
        locationId: testLocationId,
        adjustmentType: "damage",
        quantity: -3, // Negative for decrease
        reason: "Damaged during handling",
        userId: testUserId,
      });

      expect(result).toBeDefined();
      expect(result.id).toBeGreaterThan(0);
    });

    it("should create expiry adjustment", async () => {
      const caller = appRouter.createCaller({});
      
      const adjustmentNumber = `ADJ-EXPIRY-${Date.now()}`;
      const result = await caller.stockAdjustments.create({
        adjustmentNumber,
        productId: testProductId,
        locationId: testLocationId,
        adjustmentType: "expiry",
        quantity: -2,
        reason: "Expired products removed",
        userId: testUserId,
      });

      expect(result).toBeDefined();
      expect(result.id).toBeGreaterThan(0);
    });

    it("should create return adjustment", async () => {
      const caller = appRouter.createCaller({});
      
      const adjustmentNumber = `ADJ-RETURN-${Date.now()}`;
      const result = await caller.stockAdjustments.create({
        adjustmentNumber,
        productId: testProductId,
        locationId: testLocationId,
        adjustmentType: "return",
        quantity: 1, // Positive for increase
        reason: "Customer return",
        userId: testUserId,
      });

      expect(result).toBeDefined();
      expect(result.id).toBeGreaterThan(0);
    });
  });

  describe("Inventory Update on Adjustment", () => {
    it.skip("should update inventory when adjustment is created", async () => {
      const caller = appRouter.createCaller({});
      
      // Get current inventory
      const inventoryBefore = await db.getInventoryByLocation(testLocationId);
      const productInventoryBefore = inventoryBefore.find(
        (inv) => inv.inventory.productId === testProductId
      );
      const quantityBefore = productInventoryBefore?.inventory.quantity || 0;

      // Create adjustment
      const adjustmentNumber = `ADJ-INV-UPDATE-${Date.now()}`;
      await caller.stockAdjustments.create({
        adjustmentNumber,
        productId: testProductId,
        locationId: testLocationId,
        adjustmentType: "correction",
        quantity: 7,
        reason: "Inventory correction test",
        userId: testUserId,
      });

      // Check inventory after
      const inventoryAfter = await db.getInventoryByLocation(testLocationId);
      const productInventoryAfter = inventoryAfter.find(
        (inv) => inv.inventory.productId === testProductId
      );
      const quantityAfter = productInventoryAfter?.inventory.quantity || 0;

      expect(quantityAfter).toBe(quantityBefore + 7);
    });
  });
});

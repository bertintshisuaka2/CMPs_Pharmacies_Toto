import { describe, it, expect, beforeAll } from "vitest";
import { appRouter } from "./routers";
import * as db from "./db";

describe("Inventory Sessions Backend", () => {
  // Use known IDs from database
  const testLocationId = 1;
  const testProductId = 1;
  const testUserId = 1;

  describe("Inventory Session Creation", () => {
    it("should create an inventory session", async () => {
      const caller = appRouter.createCaller({});
      
      const sessionNumber = `INV-TEST-${Date.now()}`;
      const result = await caller.inventorySessions.create({
        sessionNumber,
        locationId: testLocationId,
        sessionDate: new Date(),
        zone: "Test Zone A",
        notes: "Test inventory session",
        userId: testUserId,
      });

      expect(result).toBeDefined();
      expect(result.id).toBeGreaterThan(0);
    });

    it("should retrieve inventory session by id", async () => {
      const caller = appRouter.createCaller({});
      
      // Create a session first
      const sessionNumber = `INV-TEST-${Date.now()}`;
      const createResult = await caller.inventorySessions.create({
        sessionNumber,
        locationId: testLocationId,
        sessionDate: new Date(),
        userId: testUserId,
      });

      // Retrieve it
      const session = await caller.inventorySessions.getById({ id: createResult.id });
      
      expect(session).toBeDefined();
      expect(session.session).toBeDefined();
      expect(session.counts).toBeDefined();
      expect(Array.isArray(session.counts)).toBe(true);
    });

    it("should list all inventory sessions", async () => {
      const caller = appRouter.createCaller({});
      
      const sessions = await caller.inventorySessions.list();
      
      expect(Array.isArray(sessions)).toBe(true);
    });
  });

  describe("Inventory Count Recording", () => {
    it("should add inventory count to session", async () => {
      const caller = appRouter.createCaller({});
      
      // Create session
      const sessionNumber = `INV-COUNT-TEST-${Date.now()}`;
      const sessionResult = await caller.inventorySessions.create({
        sessionNumber,
        locationId: testLocationId,
        sessionDate: new Date(),
        userId: testUserId,
      });

      // Add count
      const countResult = await caller.inventorySessions.addCount({
        sessionId: sessionResult.id,
        productId: testProductId,
        theoreticalQty: 100,
        physicalQty: 95,
        adjustmentReason: "5 units damaged",
      });

      expect(countResult).toBeDefined();
      expect(countResult.id).toBeGreaterThan(0);
    });

    it("should calculate variance correctly", async () => {
      const caller = appRouter.createCaller({});
      
      // Create session
      const sessionNumber = `INV-VARIANCE-TEST-${Date.now()}`;
      const sessionResult = await caller.inventorySessions.create({
        sessionNumber,
        locationId: testLocationId,
        sessionDate: new Date(),
        userId: testUserId,
      });

      // Add count with variance
      await caller.inventorySessions.addCount({
        sessionId: sessionResult.id,
        productId: testProductId,
        theoreticalQty: 100,
        physicalQty: 90, // -10 variance
      });

      // Retrieve session with counts
      const session = await caller.inventorySessions.getById({ id: sessionResult.id });
      
      expect(session.counts.length).toBeGreaterThan(0);
      const count = session.counts[0].count;
      expect(count?.variance).toBe(-10);
      expect(count?.variancePercentage).toBe("-10.00");
    });
  });

  describe("Complete Inventory Session", () => {
    it.skip("should complete session and adjust inventory", async () => {
      const caller = appRouter.createCaller({});
      
      // Get current inventory
      const inventoryBefore = await db.getInventoryByLocation(testLocationId);
      const productInventoryBefore = inventoryBefore.find(
        (inv) => inv.inventory.productId === testProductId
      );
      const quantityBefore = productInventoryBefore?.inventory.quantity || 0;

      // Create session
      const sessionNumber = `INV-COMPLETE-TEST-${Date.now()}`;
      const sessionResult = await caller.inventorySessions.create({
        sessionNumber,
        locationId: testLocationId,
        sessionDate: new Date(),
        userId: testUserId,
      });

      // Add count with adjustment needed
      await caller.inventorySessions.addCount({
        sessionId: sessionResult.id,
        productId: testProductId,
        theoreticalQty: quantityBefore,
        physicalQty: quantityBefore + 5, // Add 5 units
        adjustmentReason: "Found additional stock",
      });

      // Complete session
      const completeResult = await caller.inventorySessions.complete({
        sessionId: sessionResult.id,
        userId: testUserId,
      });

      expect(completeResult.success).toBe(true);

      // Check inventory was updated
      const inventoryAfter = await db.getInventoryByLocation(testLocationId);
      const productInventoryAfter = inventoryAfter.find(
        (inv) => inv.inventory.productId === testProductId
      );
      const quantityAfter = productInventoryAfter?.inventory.quantity || 0;

      expect(quantityAfter).toBe(quantityBefore + 5);
    });
  });
});

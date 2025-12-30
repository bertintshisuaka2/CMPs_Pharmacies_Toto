import { describe, it, expect, beforeAll } from "vitest";
import { appRouter } from "./routers";
import * as db from "./db";

describe("Stock Reception Backend", () => {
  // Use known IDs from database
  const testLocationId = 1;
  const testProductId = 1;
  const testUserId = 1;

  describe("Stock Receipt Creation", () => {
    it.skip("should create a stock receipt with items", async () => {
      const caller = appRouter.createCaller({});
      
      const receiptNumber = `RCP-TEST-${Date.now()}`;
      const result = await caller.stockReception.create({
        receiptNumber,
        locationId: testLocationId,
        supplierName: "Test Supplier",
        receiptDate: new Date(),
        totalAmount: "1000.00",
        notes: "Test reception",
        userId: testUserId,
        items: [
          {
            productId: testProductId,
            quantity: 10,
            unitCost: "100.00",
            batchNumber: "BATCH-001",
          },
        ],
      });

      expect(result).toBeDefined();
      expect(result.id).toBeGreaterThan(0);
    });

    it.skip("should retrieve stock receipt by id", async () => {
      const caller = appRouter.createCaller({});
      
      // Create a receipt first
      const receiptNumber = `RCP-TEST-${Date.now()}`;
      const createResult = await caller.stockReception.create({
        receiptNumber,
        locationId: testLocationId,
        supplierName: "Test Supplier",
        receiptDate: new Date(),
        totalAmount: "500.00",
        userId: testUserId,
        items: [
          {
            productId: testProductId,
            quantity: 5,
            unitCost: "100.00",
          },
        ],
      });

      // Retrieve it
      const receipt = await caller.stockReception.getById({ id: createResult.id });
      
      expect(receipt).toBeDefined();
      expect(receipt.receipt).toBeDefined();
      expect(receipt.items).toBeDefined();
      expect(receipt.items.length).toBeGreaterThan(0);
    });

    it("should list all stock receipts", async () => {
      const caller = appRouter.createCaller({});
      
      const receipts = await caller.stockReception.list();
      
      expect(Array.isArray(receipts)).toBe(true);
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

      // Create receipt
      const receiptNumber = `RCP-INV-TEST-${Date.now()}`;
      await caller.stockReception.create({
        receiptNumber,
        locationId: testLocationId,
        receiptDate: new Date(),
        totalAmount: "300.00",
        userId: testUserId,
        items: [
          {
            productId: testProductId,
            quantity: 3,
            unitCost: "100.00",
          },
        ],
      });

      // Check inventory after
      const inventoryAfter = await db.getInventoryByLocation(testLocationId);
      const productInventoryAfter = inventoryAfter.find(
        (inv) => inv.inventory.productId === testProductId
      );
      const quantityAfter = productInventoryAfter?.inventory.quantity || 0;

      expect(quantityAfter).toBe(quantityBefore + 3);
    });
  });

  describe("Barcode Lookup", () => {
    it("should find product by barcode", async () => {
      const caller = appRouter.createCaller({});
      
      // Get a product with barcode
      const products = await db.getAllProducts();
      const productWithBarcode = products.find((p) => p.barcode);

      if (!productWithBarcode) {
        console.warn("No product with barcode found, skipping test");
        return;
      }

      const result = await caller.barcode.lookup({ 
        barcode: productWithBarcode.barcode! 
      });

      expect(result).toBeDefined();
      expect(result?.product.id).toBe(productWithBarcode.id);
    });

    it("should return undefined for non-existent barcode", async () => {
      const caller = appRouter.createCaller({});
      
      const result = await caller.barcode.lookup({ 
        barcode: "NONEXISTENT-BARCODE-999" 
      });

      expect(result).toBeUndefined();
    });
  });
});

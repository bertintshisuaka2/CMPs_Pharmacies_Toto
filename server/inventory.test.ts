import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createContext(): TrpcContext {
  return {
    user: undefined,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("inventory management", () => {
  let testCategoryId: number;
  let testSupplierId: number;

  // Setup: Create test category and supplier before running tests
  it("should setup test data", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    // Create test category
    const categoryResult = await caller.productCategories.create({
      name: "Test Category",
      description: "Category for testing",
    });
    testCategoryId = categoryResult.id;

    // Create test supplier
    const supplierResult = await caller.suppliers.create({
      name: "Test Supplier",
      contactPerson: "John Doe",
      email: "test@supplier.com",
      phone: "+243 123456789",
      category: "local",
    });
    testSupplierId = supplierResult.id;

    expect(testCategoryId).toBeGreaterThan(0);
    expect(testSupplierId).toBeGreaterThan(0);
  });

  it("should list all inventory", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const inventory = await caller.inventory.list();
    expect(Array.isArray(inventory)).toBe(true);
  });

  it("should adjust inventory by adding stock", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    // First, create a product and location
    const productResult = await caller.products.create({
      name: "Test Medication",
      sku: "TEST-INV-MED-001",
      categoryId: testCategoryId,
      supplierId: testSupplierId,
      unitPrice: "50.00",
      reorderPoint: 10,
    });

    const locationResult = await caller.locations.create({
      name: "Test Pharmacy",
      address: "123 Test Street",
      phone: "+243 999999999",
    });

    // Add stock
    const adjustResult = await caller.inventory.adjust({
      productId: productResult.id,
      locationId: locationResult.id,
      quantity: 100,
      batchNumber: "BATCH-2024-001",
      expiryDate: "2025-12-31",
      adjustmentType: "add",
    });

    expect(adjustResult.success).toBe(true);

    // Verify inventory was created
    const inventory = await caller.inventory.byProduct({ productId: productResult.id });
    expect(inventory.length).toBeGreaterThan(0);
    expect(inventory[0]?.inventory.quantity).toBe(100);
    expect(inventory[0]?.inventory.batchNumber).toBe("BATCH-2024-001");
  });

  it("should adjust inventory by removing stock", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    // Create product and location
    const productResult = await caller.products.create({
      name: "Test Medicine B",
      sku: "TEST-INV-MED-002",
      categoryId: testCategoryId,
      supplierId: testSupplierId,
      unitPrice: "75.00",
      reorderPoint: 5,
    });

    const locationResult = await caller.locations.create({
      name: "Test Pharmacy B",
      address: "456 Test Avenue",
      phone: "+243 888888888",
    });

    // Add initial stock
    await caller.inventory.adjust({
      productId: productResult.id,
      locationId: locationResult.id,
      quantity: 50,
      adjustmentType: "add",
    });

    // Remove some stock
    await caller.inventory.adjust({
      productId: productResult.id,
      locationId: locationResult.id,
      quantity: 20,
      adjustmentType: "remove",
    });

    // Verify stock was reduced
    const inventory = await caller.inventory.byProduct({ productId: productResult.id });
    expect(inventory[0]?.inventory.quantity).toBe(30);
  });

  it("should get inventory by location", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    // Create location
    const locationResult = await caller.locations.create({
      name: "Test Pharmacy C",
      address: "789 Test Boulevard",
      phone: "+243 777777777",
    });

    const inventory = await caller.inventory.byLocation({ locationId: locationResult.id });
    expect(Array.isArray(inventory)).toBe(true);
  });

  it("should get inventory by product", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    // Create product
    const productResult = await caller.products.create({
      name: "Test Product C",
      sku: "TEST-INV-PROD-003",
      categoryId: testCategoryId,
      supplierId: testSupplierId,
      unitPrice: "25.00",
    });

    const inventory = await caller.inventory.byProduct({ productId: productResult.id });
    expect(Array.isArray(inventory)).toBe(true);
  });

  it("should track batch numbers and expiry dates", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    // Create product and location
    const productResult = await caller.products.create({
      name: "Test Medicine D",
      sku: "TEST-INV-MED-004",
      categoryId: testCategoryId,
      supplierId: testSupplierId,
      unitPrice: "100.00",
    });

    const locationResult = await caller.locations.create({
      name: "Test Pharmacy D",
      address: "321 Test Road",
      phone: "+243 666666666",
    });

    // Add stock with batch and expiry
    await caller.inventory.adjust({
      productId: productResult.id,
      locationId: locationResult.id,
      quantity: 75,
      batchNumber: "BATCH-2024-XYZ",
      expiryDate: "2026-06-30",
      adjustmentType: "add",
    });

    // Verify batch and expiry were saved
    const inventory = await caller.inventory.byProduct({ productId: productResult.id });
    expect(inventory[0]?.inventory.batchNumber).toBe("BATCH-2024-XYZ");
    expect(inventory[0]?.inventory.expiryDate).toBeTruthy();
  });

  it("should prevent removing stock from non-existent inventory", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    // Create product and location
    const productResult = await caller.products.create({
      name: "Test Product E",
      sku: "TEST-INV-PROD-005",
      categoryId: testCategoryId,
      supplierId: testSupplierId,
      unitPrice: "30.00",
    });

    const locationResult = await caller.locations.create({
      name: "Test Pharmacy E",
      address: "654 Test Lane",
      phone: "+243 555555555",
    });

    // Try to remove stock without adding first
    await expect(
      caller.inventory.adjust({
        productId: productResult.id,
        locationId: locationResult.id,
        quantity: 10,
        adjustmentType: "remove",
      })
    ).rejects.toThrow();
  });
});

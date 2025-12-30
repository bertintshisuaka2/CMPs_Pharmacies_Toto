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

describe("sales tracking", () => {
  let testCategoryId: number;
  let testSupplierId: number;
  let testLocationId: number;
  let testProductId: number;

  // Setup: Create test data before running tests
  it("should setup test data", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    // Create test category
    const categoryResult = await caller.productCategories.create({
      name: "Test Sales Category",
      description: "Category for sales testing",
    });
    testCategoryId = categoryResult.id;

    // Create test supplier
    const supplierResult = await caller.suppliers.create({
      name: "Test Sales Supplier",
      contactPerson: "John Doe",
      email: "sales@supplier.com",
      phone: "+243 123456789",
      category: "local",
    });
    testSupplierId = supplierResult.id;

    // Create test location
    const locationResult = await caller.locations.create({
      name: "Test Sales Pharmacy",
      address: "456 Sales Street",
      phone: "+243 999888777",
    });
    testLocationId = locationResult.id;

    // Create test product
    const productResult = await caller.products.create({
      name: "Test Sales Product",
      sku: "TEST-SALES-001",
      categoryId: testCategoryId,
      supplierId: testSupplierId,
      unitPrice: "50.00",
      reorderPoint: 5,
    });
    testProductId = productResult.id;

    // Add inventory for the product
    await caller.inventory.adjust({
      productId: testProductId,
      locationId: testLocationId,
      quantity: 100,
      batchNumber: "BATCH-SALES-001",
      expiryDate: "2026-12-31",
    });

    expect(testCategoryId).toBeGreaterThan(0);
    expect(testSupplierId).toBeGreaterThan(0);
    expect(testLocationId).toBeGreaterThan(0);
    expect(testProductId).toBeGreaterThan(0);
  });

  it("should list all sales", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const salesList = await caller.sales.list();
    expect(Array.isArray(salesList)).toBe(true);
  });

  it("should create a sale with items", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const saleNumber = `VT-TEST-${Date.now()}`;
    const result = await caller.sales.create({
      saleNumber,
      locationId: testLocationId,
      paymentMethod: "cash",
      customerName: "Test Customer",
      customerPhone: "+243 111222333",
      items: [
        {
          productId: testProductId,
          quantity: 10,
          unitPrice: "50.00",
        },
      ],
    });

    expect(result.success).toBe(true);
    expect(result.id).toBeGreaterThan(0);
  });

  it("should automatically deduct inventory on sale", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    // Get initial inventory
    const initialInventory = await caller.inventory.byProduct({ productId: testProductId });
    const initialQuantity = initialInventory.reduce((sum, inv) => sum + inv.inventory.quantity, 0);

    // Create a sale
    const saleNumber = `VT-TEST-${Date.now()}`;
    await caller.sales.create({
      saleNumber,
      locationId: testLocationId,
      paymentMethod: "card",
      items: [
        {
          productId: testProductId,
          quantity: 5,
          unitPrice: "50.00",
        },
      ],
    });

    // Verify inventory was deducted
    const updatedInventory = await caller.inventory.byProduct({ productId: testProductId });
    const updatedQuantity = updatedInventory.reduce((sum, inv) => sum + inv.inventory.quantity, 0);

    expect(updatedQuantity).toBe(initialQuantity - 5);
  });

  it("should calculate total amount correctly", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const saleNumber = `VT-TEST-${Date.now()}`;
    const result = await caller.sales.create({
      saleNumber,
      locationId: testLocationId,
      paymentMethod: "mobile_money",
      items: [
        {
          productId: testProductId,
          quantity: 3,
          unitPrice: "50.00",
        },
        {
          productId: testProductId,
          quantity: 2,
          unitPrice: "50.00",
        },
      ],
    });

    const sale = await caller.sales.getById({ id: result.id });
    
    // Total should be (3 * 50) + (2 * 50) = 150 + 100 = 250
    expect(parseFloat(sale.sale.totalAmount)).toBe(250.00);
  });

  it("should track payment method", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const saleNumber = `VT-TEST-${Date.now()}`;
    const result = await caller.sales.create({
      saleNumber,
      locationId: testLocationId,
      paymentMethod: "card",
      items: [
        {
          productId: testProductId,
          quantity: 1,
          unitPrice: "50.00",
        },
      ],
    });

    const sale = await caller.sales.getById({ id: result.id });
    expect(sale.sale.paymentMethod).toBe("card");
  });

  it("should track customer information", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const saleNumber = `VT-TEST-${Date.now()}`;
    const result = await caller.sales.create({
      saleNumber,
      locationId: testLocationId,
      paymentMethod: "cash",
      customerName: "Jane Smith",
      customerPhone: "+243 555666777",
      items: [
        {
          productId: testProductId,
          quantity: 2,
          unitPrice: "50.00",
        },
      ],
    });

    const sale = await caller.sales.getById({ id: result.id });
    expect(sale.sale.customerName).toBe("Jane Smith");
    expect(sale.sale.customerPhone).toBe("+243 555666777");
  });

  it("should allow anonymous sales (no customer info)", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const saleNumber = `VT-TEST-${Date.now()}`;
    const result = await caller.sales.create({
      saleNumber,
      locationId: testLocationId,
      paymentMethod: "cash",
      items: [
        {
          productId: testProductId,
          quantity: 1,
          unitPrice: "50.00",
        },
      ],
    });

    expect(result.success).toBe(true);
    
    const sale = await caller.sales.getById({ id: result.id });
    expect(sale.sale.customerName).toBeNull();
  });

  it("should filter sales by location", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    // Create a sale at test location
    const saleNumber = `VT-TEST-${Date.now()}`;
    await caller.sales.create({
      saleNumber,
      locationId: testLocationId,
      paymentMethod: "cash",
      items: [
        {
          productId: testProductId,
          quantity: 1,
          unitPrice: "50.00",
        },
      ],
    });

    // Filter by location
    const locationSales = await caller.sales.list({ locationId: testLocationId });
    expect(locationSales.length).toBeGreaterThan(0);
    expect(locationSales.every(s => s.sale.locationId === testLocationId)).toBe(true);
  });

  it("should not allow creating sale without items", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.sales.create({
        saleNumber: `VT-TEST-${Date.now()}`,
        locationId: testLocationId,
        paymentMethod: "cash",
        items: [],
      })
    ).rejects.toThrow();
  });
});

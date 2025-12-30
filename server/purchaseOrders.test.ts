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

describe("purchase order management", () => {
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
      name: "Test PO Category",
      description: "Category for PO testing",
    });
    testCategoryId = categoryResult.id;

    // Create test supplier
    const supplierResult = await caller.suppliers.create({
      name: "Test PO Supplier",
      contactPerson: "Jane Smith",
      email: "po@supplier.com",
      phone: "+243 987654321",
      category: "local",
    });
    testSupplierId = supplierResult.id;

    // Create test location
    const locationResult = await caller.locations.create({
      name: "Test PO Pharmacy",
      address: "789 PO Street",
      phone: "+243 111222333",
    });
    testLocationId = locationResult.id;

    // Create test product
    const productResult = await caller.products.create({
      name: "Test PO Product",
      sku: "TEST-PO-001",
      categoryId: testCategoryId,
      supplierId: testSupplierId,
      unitPrice: "100.00",
      reorderPoint: 10,
    });
    testProductId = productResult.id;

    expect(testCategoryId).toBeGreaterThan(0);
    expect(testSupplierId).toBeGreaterThan(0);
    expect(testLocationId).toBeGreaterThan(0);
    expect(testProductId).toBeGreaterThan(0);
  });

  it("should list all purchase orders", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const orders = await caller.purchaseOrders.list();
    expect(Array.isArray(orders)).toBe(true);
  });

  it("should create a purchase order with items", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const orderNumber = `PO-TEST-${Date.now()}`;
    const result = await caller.purchaseOrders.create({
      orderNumber,
      supplierId: testSupplierId,
      locationId: testLocationId,
      expectedDeliveryDate: "2025-12-31",
      items: [
        {
          productId: testProductId,
          quantity: 50,
          unitPrice: "100.00",
        },
      ],
    });

    expect(result.success).toBe(true);
    expect(result.id).toBeGreaterThan(0);
  });

  it("should get purchase order by id with items", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    // Create a PO first
    const orderNumber = `PO-TEST-${Date.now()}`;
    const createResult = await caller.purchaseOrders.create({
      orderNumber,
      supplierId: testSupplierId,
      locationId: testLocationId,
      items: [
        {
          productId: testProductId,
          quantity: 25,
          unitPrice: "100.00",
        },
      ],
    });

    // Get the PO by ID
    const po = await caller.purchaseOrders.getById({ id: createResult.id });
    expect(po).toBeDefined();
    expect(po.orderNumber).toBe(orderNumber);
    expect(po.items).toBeDefined();
    expect(Array.isArray(po.items)).toBe(true);
    expect(po.items.length).toBeGreaterThan(0);
  });

  it("should update purchase order status", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    // Create a PO
    const orderNumber = `PO-TEST-${Date.now()}`;
    const createResult = await caller.purchaseOrders.create({
      orderNumber,
      supplierId: testSupplierId,
      locationId: testLocationId,
      items: [
        {
          productId: testProductId,
          quantity: 30,
          unitPrice: "100.00",
        },
      ],
    });

    // Update status to approved
    const updateResult = await caller.purchaseOrders.updateStatus({
      id: createResult.id,
      status: "approved",
    });

    expect(updateResult.success).toBe(true);

    // Verify status was updated
    const po = await caller.purchaseOrders.getById({ id: createResult.id });
    expect(po.status).toBe("approved");
  });

  it("should automatically update inventory when PO is received", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    // Create a PO
    const orderNumber = `PO-TEST-${Date.now()}`;
    const createResult = await caller.purchaseOrders.create({
      orderNumber,
      supplierId: testSupplierId,
      locationId: testLocationId,
      items: [
        {
          productId: testProductId,
          quantity: 100,
          unitPrice: "100.00",
          batchNumber: "BATCH-PO-001",
          expiryDate: "2026-12-31",
        },
      ],
    });

    // Get initial inventory
    const initialInventory = await caller.inventory.byProduct({ productId: testProductId });
    const initialQuantity = initialInventory.reduce((sum, inv) => sum + inv.inventory.quantity, 0);

    // Update status to received (should trigger inventory update)
    await caller.purchaseOrders.updateStatus({
      id: createResult.id,
      status: "received",
    });

    // Verify inventory was updated
    const updatedInventory = await caller.inventory.byProduct({ productId: testProductId });
    const updatedQuantity = updatedInventory.reduce((sum, inv) => sum + inv.inventory.quantity, 0);

    expect(updatedQuantity).toBeGreaterThan(initialQuantity);
  });

  it("should calculate total amount correctly", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const orderNumber = `PO-TEST-${Date.now()}`;
    const result = await caller.purchaseOrders.create({
      orderNumber,
      supplierId: testSupplierId,
      locationId: testLocationId,
      items: [
        {
          productId: testProductId,
          quantity: 10,
          unitPrice: "50.00",
        },
        {
          productId: testProductId,
          quantity: 5,
          unitPrice: "75.00",
        },
      ],
    });

    const po = await caller.purchaseOrders.getById({ id: result.id });
    
    // Total should be (10 * 50) + (5 * 75) = 500 + 375 = 875
    expect(parseFloat(po.totalAmount)).toBe(875.00);
  });

  it("should track batch numbers and expiry dates in PO items", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const orderNumber = `PO-TEST-${Date.now()}`;
    const result = await caller.purchaseOrders.create({
      orderNumber,
      supplierId: testSupplierId,
      locationId: testLocationId,
      items: [
        {
          productId: testProductId,
          quantity: 50,
          unitPrice: "100.00",
          batchNumber: "BATCH-2025-ABC",
          expiryDate: "2027-06-30",
        },
      ],
    });

    const po = await caller.purchaseOrders.getById({ id: result.id });
    expect(po.items[0]?.batchNumber).toBe("BATCH-2025-ABC");
    expect(po.items[0]?.expiryDate).toBeTruthy();
  });

  it("should not allow creating PO without items", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.purchaseOrders.create({
        orderNumber: `PO-TEST-${Date.now()}`,
        supplierId: testSupplierId,
        locationId: testLocationId,
        items: [],
      })
    ).rejects.toThrow();
  });
});

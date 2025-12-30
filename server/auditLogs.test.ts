import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createTestContext(): { ctx: TrpcContext } {
  const ctx: TrpcContext = {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return { ctx };
}

describe("Audit Logs", () => {
  it("should create audit log when creating a sale", async () => {
    const { ctx } = createTestContext();
    const caller = appRouter.createCaller(ctx);

    // First, create necessary test data
    const location = await caller.locations.create({
      name: "Test Location for Audit",
      address: "123 Test St",
      phone: "1234567890",
      operatingHours: "9am-5pm",
      isActive: true,
    });

    const category = await caller.productCategories.create({
      name: "Test Category for Audit",
      description: "Test",
    });

    const supplier = await caller.suppliers.create({
      name: "Test Supplier for Audit",
      contactPerson: "John Doe",
      email: "john@test.com",
      phone: "1234567890",
      address: "456 Supplier St",
      category: "local",
      isActive: true,
    });

    const product = await caller.products.create({
      name: "Test Product for Audit",
      sku: "AUDIT-TEST-001",
      description: "Test product",
      categoryId: category.id,
      supplierId: supplier.id,
      unitPrice: "100.00",
      reorderPoint: 10,
    });

    const inventory = await caller.inventory.create({
      productId: product.id,
      locationId: location.id,
      quantity: 100,
      batchNumber: "BATCH001",
      lotNumber: "LOT001",
    });

    // Create a sale (this should generate an audit log)
    const saleResult = await caller.sales.create({
      saleNumber: "SALE-AUDIT-001",
      locationId: location.id,
      paymentMethod: "cash",
      customerName: "Test Customer",
      items: [
        {
          productId: product.id,
          inventoryId: inventory.id,
          quantity: 5,
          unitPrice: "100.00",
        },
      ],
    });

    expect(saleResult.success).toBe(true);

    // Fetch audit logs
    const auditLogs = await caller.auditLogs.list();

    // Should have at least one audit log
    expect(auditLogs.length).toBeGreaterThan(0);

    // Find the sale creation audit log
    const saleAuditLog = auditLogs.find(
      (log) => log.action === "CREATE_SALE" && log.entityId === saleResult.id
    );

    expect(saleAuditLog).toBeDefined();
    expect(saleAuditLog?.entityType).toBe("sale");
    expect(saleAuditLog?.description).toContain("SALE-AUDIT-001");
    expect(saleAuditLog?.userName).toBe("Système");
  });

  it("should list all audit logs", async () => {
    const { ctx } = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const auditLogs = await caller.auditLogs.list();

    expect(Array.isArray(auditLogs)).toBe(true);
    // Each log should have required fields
    if (auditLogs.length > 0) {
      const log = auditLogs[0];
      expect(log).toHaveProperty("id");
      expect(log).toHaveProperty("action");
      expect(log).toHaveProperty("entityType");
      expect(log).toHaveProperty("description");
      expect(log).toHaveProperty("createdAt");
    }
  });

  it("should include proper metadata in audit logs", async () => {
    const { ctx } = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const auditLogs = await caller.auditLogs.list();

    if (auditLogs.length > 0) {
      const log = auditLogs[0];
      
      // Should have user information
      expect(log).toHaveProperty("userName");
      
      // Should have action and entity type
      expect(typeof log.action).toBe("string");
      expect(typeof log.entityType).toBe("string");
      
      // Should have description
      expect(typeof log.description).toBe("string");
      expect(log.description.length).toBeGreaterThan(0);
      
      // Should have timestamp
      expect(log.createdAt).toBeInstanceOf(Date);
    }
  });
});

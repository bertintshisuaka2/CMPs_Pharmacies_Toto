import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@cmps.com",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

function createUserContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 2,
    openId: "regular-user",
    email: "user@cmps.com",
    name: "Regular User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("Employee Management", () => {
  it("should allow authenticated users to list employees", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);

    const employees = await caller.employees.list();
    expect(Array.isArray(employees)).toBe(true);
  });

  it("should allow admin to create employee", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.employees.create({
      firstName: "Jean",
      lastName: "Dupont",
      email: "jean.dupont@cmps.com",
      phone: "+243 123456789",
      role: "assistant",
      locationId: 1,
    });

    expect(result.success).toBe(true);
    expect(result.id).toBeGreaterThan(0);
  });

  it("should allow creating employee (auth disabled)", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.employees.create({
      firstName: "Test",
      lastName: "User",
      email: "test.user@cmps.com",
      phone: "+243 987654321",
      role: "staff",
      locationId: 1,
    });

    expect(result.success).toBe(true);
    expect(result.id).toBeGreaterThan(0);
  });

  it("should validate required fields when creating employee", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.employees.create({
        firstName: "",
        lastName: "Dupont",
        role: "assistant",
      } as any)
    ).rejects.toThrow();
  });
});

describe("Location Management", () => {
  it("should list all active locations", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);

    const locations = await caller.locations.list();
    expect(Array.isArray(locations)).toBe(true);
    expect(locations.length).toBeGreaterThan(0);
  });

  it("should allow admin to create location", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.locations.create({
      name: "CMPS-Test",
      address: "Test Address",
      phone: "+243 999999999",
      operatingHours: "24/7",
    });

    expect(result.success).toBe(true);
    expect(result.id).toBeGreaterThan(0);
  });
});

describe("Dashboard Statistics", () => {
  it("should return dashboard stats", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const stats = await caller.dashboard.stats();
    expect(stats).toBeDefined();
    expect(typeof stats?.employeeCount).toBe("number");
    expect(typeof stats?.totalProducts).toBe("number");
    expect(typeof stats?.totalInventory).toBe("number");
  });
});

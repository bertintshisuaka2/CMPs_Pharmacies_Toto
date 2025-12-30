import { eq, desc, and, isNull, gte, lte, or, sql, asc, like } from "drizzle-orm";
import { alias } from "drizzle-orm/mysql-core";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  locations, InsertLocation,
  employees, InsertEmployee,
  suppliers, InsertSupplier,
  productCategories, InsertProductCategory,
  products, InsertProduct,
  inventory, InsertInventory,
  auditLogs,
  purchaseOrders, InsertPurchaseOrder,
  purchaseOrderItems, InsertPurchaseOrderItem,
  sales, InsertSale,
  saleItems, InsertSaleItem,
  stockTransfers, InsertStockTransfer,
  stockTransferItems, InsertStockTransferItem,
  emailRecipients, InsertEmailRecipient,
  settings, InsertSetting,
  verificationCodes, InsertVerificationCode,
  notifications, InsertNotification,
  reportSchedules, InsertReportSchedule,
  stockReceipts, InsertStockReceipt,
  stockReceiptItems, InsertStockReceiptItem,
  inventorySessions, InsertInventorySession,
  inventoryCounts, InsertInventoryCount,
  stockAdjustments, InsertStockAdjustment
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============ USER MANAGEMENT ============
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============ LOCATION MANAGEMENT ============
export async function getAllLocations() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(locations).where(eq(locations.isActive, true)).orderBy(asc(locations.name));
}

export async function getLocationById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(locations).where(eq(locations.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createLocation(location: InsertLocation) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(locations).values(location);
  return Number(result.insertId);
}

export async function updateLocation(id: number, location: Partial<InsertLocation>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(locations).set(location).where(eq(locations.id, id));
}

// ============ EMPLOYEE MANAGEMENT ============
export async function getAllEmployees() {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    employee: employees,
    location: locations
  }).from(employees)
    .leftJoin(locations, eq(employees.locationId, locations.id))
    .where(eq(employees.isActive, true))
    .orderBy(asc(employees.lastName));
}

export async function getEmployeeById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select({
    employee: employees,
    location: locations
  }).from(employees)
    .leftJoin(locations, eq(employees.locationId, locations.id))
    .where(eq(employees.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getEmployeesByLocation(locationId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(employees)
    .where(and(eq(employees.locationId, locationId), eq(employees.isActive, true)))
    .orderBy(asc(employees.lastName));
}

export async function createEmployee(employee: InsertEmployee) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(employees).values(employee);
  return Number(result.insertId);
}

export async function updateEmployee(id: number, employee: Partial<InsertEmployee>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(employees).set(employee).where(eq(employees.id, id));
}

// ============ SUPPLIER MANAGEMENT ============
export async function getAllSuppliers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(suppliers).where(eq(suppliers.isActive, true)).orderBy(asc(suppliers.name));
}

export async function getSupplierById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(suppliers).where(eq(suppliers.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createSupplier(supplier: InsertSupplier) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(suppliers).values(supplier);
  return Number(result.insertId);
}

export async function updateSupplier(id: number, supplier: Partial<InsertSupplier>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(suppliers).set(supplier).where(eq(suppliers.id, id));
}

// ============ PRODUCT CATEGORY MANAGEMENT ============
export async function getAllProductCategories() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(productCategories).orderBy(asc(productCategories.name));
}

export async function createProductCategory(category: InsertProductCategory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(productCategories).values(category);
  return Number(result.insertId);
}

// ============ PRODUCT MANAGEMENT ============
export async function getAllProducts(searchTerm?: string) {
  const db = await getDb();
  if (!db) return [];
  
  const whereConditions = searchTerm
    ? and(
        eq(products.isActive, true),
        or(
          like(products.name, `%${searchTerm}%`),
          like(products.sku, `%${searchTerm}%`),
          like(products.barcode, `%${searchTerm}%`)
        )
      )
    : eq(products.isActive, true);

  return db.select({
    product: products,
    category: productCategories,
    supplier: suppliers
  }).from(products)
    .leftJoin(productCategories, eq(products.categoryId, productCategories.id))
    .leftJoin(suppliers, eq(products.supplierId, suppliers.id))
    .where(whereConditions)
    .orderBy(asc(products.name));
}

export async function getProductById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select({
    product: products,
    category: productCategories,
    supplier: suppliers
  }).from(products)
    .leftJoin(productCategories, eq(products.categoryId, productCategories.id))
    .leftJoin(suppliers, eq(products.supplierId, suppliers.id))
    .where(eq(products.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createProduct(product: InsertProduct) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Clean up optional fields - convert empty strings and undefined to null
  const cleanedProduct: any = {
    ...product,
    description: product.description?.trim() || null,
    categoryId: product.categoryId || null,
    supplierId: product.supplierId || null,
    sku: product.sku?.trim() || null,
    barcode: product.barcode?.trim() || null,
  };
  
  // Remove undefined values
  Object.keys(cleanedProduct).forEach(key => {
    if (cleanedProduct[key] === undefined || cleanedProduct[key] === '') {
      cleanedProduct[key] = null;
    }
  });
  
  console.log('Creating product with cleaned data:', JSON.stringify(cleanedProduct, null, 2));
  
  const [result] = await db.insert(products).values(cleanedProduct);
  return Number(result.insertId);
}

export async function updateProduct(id: number, product: Partial<InsertProduct>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(products).set(product).where(eq(products.id, id));
}

// ============ INVENTORY MANAGEMENT ============
export async function getAllInventory() {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    inventory: inventory,
    product: products,
    location: locations
  })
    .from(inventory)
    .leftJoin(products, eq(inventory.productId, products.id))
    .leftJoin(locations, eq(inventory.locationId, locations.id));
}

export async function getInventoryByLocation(locationId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    inventory: inventory,
    product: products,
    category: productCategories
  }).from(inventory)
    .leftJoin(products, eq(inventory.productId, products.id))
    .leftJoin(productCategories, eq(products.categoryId, productCategories.id))
    .where(eq(inventory.locationId, locationId))
    .orderBy(asc(products.name));
}

export async function getInventoryByProduct(productId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    inventory: inventory,
    location: locations
  }).from(inventory)
    .leftJoin(locations, eq(inventory.locationId, locations.id))
    .where(eq(inventory.productId, productId))
    .orderBy(asc(locations.name));
}

export async function getLowStockProducts() {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select({
    product: products,
    totalStock: sql<number>`SUM(${inventory.quantity})`.as('totalStock')
  }).from(products)
    .leftJoin(inventory, eq(products.id, inventory.productId))
    .where(eq(products.isActive, true))
    .groupBy(products.id)
    .having(sql`SUM(${inventory.quantity}) <= ${products.reorderPoint}`);
  
  return result;
}

export async function getExpiringProducts(daysThreshold: number = 30) {
  const db = await getDb();
  if (!db) return [];
  
  const thresholdDate = new Date();
  thresholdDate.setDate(thresholdDate.getDate() + daysThreshold);
  
  return db.select({
    inventory: inventory,
    product: products,
    location: locations
  }).from(inventory)
    .leftJoin(products, eq(inventory.productId, products.id))
    .leftJoin(locations, eq(inventory.locationId, locations.id))
    .where(
      and(
        sql`${inventory.expiryDate} <= ${thresholdDate.toISOString().split('T')[0]}`,
        gte(inventory.quantity, 1)
      )
    )
    .orderBy(asc(inventory.expiryDate));
}

export async function createInventory(inv: InsertInventory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(inventory).values(inv);
  return Number(result.insertId);
}

export async function updateInventory(id: number, inv: Partial<InsertInventory>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(inventory).set(inv).where(eq(inventory.id, id));
}

export async function adjustInventoryQuantity(id: number, quantityChange: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(inventory)
    .set({ quantity: sql`${inventory.quantity} + ${quantityChange}` })
    .where(eq(inventory.id, id));
}

export async function getInventoryByProductAndLocation(productId: number, locationId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select({
    inventory: inventory,
    product: products,
    location: locations
  })
    .from(inventory)
    .leftJoin(products, eq(inventory.productId, products.id))
    .leftJoin(locations, eq(inventory.locationId, locations.id))
    .where(and(eq(inventory.productId, productId), eq(inventory.locationId, locationId)))
    .limit(1);
  return result.length > 0 ? result[0] : null;
}

// ============ PURCHASE ORDER MANAGEMENT ============
export async function getAllPurchaseOrders() {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    purchaseOrder: purchaseOrders,
    supplier: suppliers,
    location: locations
  }).from(purchaseOrders)
    .leftJoin(suppliers, eq(purchaseOrders.supplierId, suppliers.id))
    .leftJoin(locations, eq(purchaseOrders.locationId, locations.id))
    .orderBy(desc(purchaseOrders.orderDate));
}

export async function getPurchaseOrderById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select({
    purchaseOrder: purchaseOrders,
    supplier: suppliers,
    location: locations
  }).from(purchaseOrders)
    .leftJoin(suppliers, eq(purchaseOrders.supplierId, suppliers.id))
    .leftJoin(locations, eq(purchaseOrders.locationId, locations.id))
    .where(eq(purchaseOrders.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getPurchaseOrderItems(purchaseOrderId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    item: purchaseOrderItems,
    product: products
  }).from(purchaseOrderItems)
    .leftJoin(products, eq(purchaseOrderItems.productId, products.id))
    .where(eq(purchaseOrderItems.purchaseOrderId, purchaseOrderId));
}

export async function createPurchaseOrder(po: InsertPurchaseOrder) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(purchaseOrders).values(po);
  return Number(result.insertId);
}

export async function createPurchaseOrderItem(item: InsertPurchaseOrderItem) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(purchaseOrderItems).values(item);
  return Number(result.insertId);
}

export async function updatePurchaseOrder(id: number, po: Partial<InsertPurchaseOrder>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(purchaseOrders).set(po).where(eq(purchaseOrders.id, id));
}

// ============ SALES MANAGEMENT ============
export async function getAllSales(locationId?: number) {
  const db = await getDb();
  if (!db) return [];
  
  const saleLocations = alias(locations, 'saleLocations');
  
  let query = db.select({
    sale: sales,
    location: saleLocations
  }).from(sales)
    .leftJoin(saleLocations, eq(sales.locationId, saleLocations.id));
  
  if (locationId) {
    query = query.where(eq(sales.locationId, locationId)) as any;
  }
  
  return query.orderBy(desc(sales.saleDate));
}

export async function getSaleById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const saleLocations = alias(locations, 'saleLocations');
  const result = await db.select({
    sale: sales,
    location: saleLocations
  }).from(sales)
    .leftJoin(saleLocations, eq(sales.locationId, saleLocations.id))
    .where(eq(sales.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getSaleItems(saleId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    item: saleItems,
    product: products
  }).from(saleItems)
    .leftJoin(products, eq(saleItems.productId, products.id))
    .where(eq(saleItems.saleId, saleId));
}

export async function createSale(sale: InsertSale) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(sales).values(sale);
  return Number(result.insertId);
}

export async function createSaleItem(item: InsertSaleItem) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(saleItems).values(item);
  return Number(result.insertId);
}

// ============ STOCK TRANSFER MANAGEMENT ============
export async function getAllStockTransfers() {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    transfer: stockTransfers,
    fromLocation: locations,
    toLocation: locations
  }).from(stockTransfers)
    .leftJoin(locations, eq(stockTransfers.fromLocationId, locations.id))
    .leftJoin(locations, eq(stockTransfers.toLocationId, locations.id))
    .orderBy(desc(stockTransfers.transferDate));
}

export async function getStockTransferById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(stockTransfers).where(eq(stockTransfers.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getStockTransferItems(transferId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    item: stockTransferItems,
    product: products
  }).from(stockTransferItems)
    .leftJoin(products, eq(stockTransferItems.productId, products.id))
    .where(eq(stockTransferItems.stockTransferId, transferId));
}

export async function createStockTransfer(transfer: InsertStockTransfer) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(stockTransfers).values(transfer);
  return Number(result.insertId);
}

export async function createStockTransferItem(item: InsertStockTransferItem) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(stockTransferItems).values(item);
  return Number(result.insertId);
}

export async function updateStockTransfer(id: number, transfer: Partial<InsertStockTransfer>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(stockTransfers).set(transfer).where(eq(stockTransfers.id, id));
}

// ============ DASHBOARD STATISTICS ============
export async function getDashboardStats() {
  const db = await getDb();
  if (!db) return null;
  
  const [employeeCount] = await db.select({
    count: sql<number>`COUNT(*)`.as('count')
  }).from(employees).where(eq(employees.isActive, true));
  
  const [totalProducts] = await db.select({
    count: sql<number>`COUNT(*)`.as('count')
  }).from(products).where(eq(products.isActive, true));
  
  const [totalInventory] = await db.select({
    total: sql<number>`SUM(${inventory.quantity})`.as('total')
  }).from(inventory);
  
  const lowStockCount = await getLowStockProducts();
  const expiringCount = await getExpiringProducts(30);
  
  return {
    employeeCount: employeeCount?.count || 0,
    totalProducts: totalProducts?.count || 0,
    totalInventory: totalInventory?.total || 0,
    lowStockCount: lowStockCount.length,
    expiringProductsCount: expiringCount.length
  };
}


// ============ AUDIT LOGS ============
export async function getAllAuditLogs() {
  const db = await getDb();
  if (!db) return [];
  
  // Use raw SQL to completely avoid Drizzle's automatic join resolution
  // which causes "locations" alias conflicts due to foreign key relationships
  try {
    const result = await db.execute(sql`
      SELECT id, userId, userName, action, entityType, entityId, details, ipAddress, createdAt
      FROM audit_logs
      ORDER BY createdAt DESC
      LIMIT 1000
    `);
    return result as any[];
  } catch (error) {
    console.error("[Database] Error fetching audit logs:", error);
    return [];
  }
}


// ============ EMAIL RECIPIENTS ============
export async function getAllEmailRecipients() {
  const db = await getDb();
  if (!db) return [];
  
  return db.select()
    .from(emailRecipients)
    .orderBy(emailRecipients.name);
}

export async function getActiveEmailRecipients(reportType: string) {
  const db = await getDb();
  if (!db) return [];
  
  const recipients = await db.select()
    .from(emailRecipients)
    .where(eq(emailRecipients.active, "yes"));
  
  // Filter by report type
  return recipients.filter(recipient => {
    try {
      const types = JSON.parse(recipient.reportTypes);
      return Array.isArray(types) && types.includes(reportType);
    } catch {
      return false;
    }
  });
}

export async function createEmailRecipient(recipient: InsertEmailRecipient) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(emailRecipients).values(recipient) as any;
  return Number(result.insertId);
}

export async function updateEmailRecipient(id: number, recipient: Partial<InsertEmailRecipient>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(emailRecipients).set(recipient).where(eq(emailRecipients.id, id));
}

export async function deleteEmailRecipient(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(emailRecipients).where(eq(emailRecipients.id, id));
}


// ============ SETTINGS MANAGEMENT ============
export async function getSetting(key: string): Promise<string | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db
      .select()
      .from(settings)
      .where(eq(settings.key, key))
      .limit(1);
    
    return result[0]?.value || null;
  } catch (error) {
    console.error("[Database] Error getting setting:", error);
    return null;
  }
}

export async function setSetting(key: string, value: string, description?: string): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot set setting: database not available");
    return;
  }

  try {
    const existing = await db
      .select()
      .from(settings)
      .where(eq(settings.key, key))
      .limit(1);

    if (existing.length > 0) {
      // Update existing
      await db
        .update(settings)
        .set({ value, updatedAt: new Date() })
        .where(eq(settings.key, key));
    } else {
      // Insert new
      await db.insert(settings).values({
        key,
        value,
        description: description || null,
      });
    }
  } catch (error) {
    console.error("[Database] Error setting value:", error);
    throw error;
  }
}

export async function getMainPin(): Promise<string> {
  const pin = await getSetting('main_pin');
  return pin || '2384'; // Default fallback
}

export async function getDocPin(): Promise<string> {
  const pin = await getSetting('doc_pin');
  return pin || '0222'; // Default fallback
}

export async function setMainPin(newPin: string): Promise<void> {
  await setSetting('main_pin', newPin, 'Main system access PIN');
}

export async function setDocPin(newPin: string): Promise<void> {
  await setSetting('doc_pin', newPin, 'Documentation access PIN');
}

export async function getNotificationPin(): Promise<string> {
  const pin = await getSetting('notification_pin');
  return pin || '0823'; // Default fallback
}

export async function setNotificationPin(newPin: string): Promise<void> {
  await setSetting('notification_pin', newPin, 'Notification access PIN');
}

// Initialize default PINs if they don't exist
export async function initializeDefaultPins(): Promise<void> {
  const mainPin = await getSetting('main_pin');
  const docPin = await getSetting('doc_pin');
  const notificationPin = await getSetting('notification_pin');

  if (!mainPin) {
    await setMainPin('2384');
    console.log('[Database] Initialized default main PIN');
  }

  if (!docPin) {
    await setDocPin('0222');
    console.log('[Database] Initialized default documentation PIN');
  }

  if (!notificationPin) {
    await setNotificationPin('0823');
    console.log('[Database] Initialized default notification PIN');
  }
}


// ============ VERIFICATION CODE MANAGEMENT ============
export function generateVerificationCode(): string {
  // Generate 4-digit random code
  return Math.floor(1000 + Math.random() * 9000).toString();
}

export async function createVerificationCode(
  username: string,
  purpose: string
): Promise<string> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const code = generateVerificationCode();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

  try {
    await db.insert(verificationCodes).values({
      username,
      code,
      purpose,
      expiresAt,
      used: false,
    });

    return code;
  } catch (error) {
    console.error("[Database] Error creating verification code:", error);
    throw error;
  }
}

export async function verifyCode(
  username: string,
  code: string,
  purpose: string
): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  try {
    const result = await db
      .select()
      .from(verificationCodes)
      .where(
        and(
          eq(verificationCodes.username, username),
          eq(verificationCodes.code, code),
          eq(verificationCodes.purpose, purpose),
          eq(verificationCodes.used, false)
        )
      )
      .orderBy(desc(verificationCodes.createdAt))
      .limit(1);

    if (result.length === 0) {
      return false;
    }

    const verificationCode = result[0];

    // Check if expired
    if (new Date() > verificationCode.expiresAt) {
      return false;
    }

    // Mark as used
    await db
      .update(verificationCodes)
      .set({ used: true })
      .where(eq(verificationCodes.id, verificationCode.id));

    return true;
  } catch (error) {
    console.error("[Database] Error verifying code:", error);
    return false;
  }
}

export async function cleanupExpiredCodes(): Promise<void> {
  const db = await getDb();
  if (!db) return;

  try {
    const now = new Date();
    await db
      .delete(verificationCodes)
      .where(sql`${verificationCodes.expiresAt} < ${now}`);
  } catch (error) {
    console.error("[Database] Error cleaning up expired codes:", error);
  }
}


// ============ NOTIFICATION MANAGEMENT ============
export async function createNotification(data: InsertNotification) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    const result = await db.insert(notifications).values(data);
    return result;
  } catch (error) {
    console.error("[Database] Error creating notification:", error);
    throw error;
  }
}

export async function getUnreadNotifications() {
  const db = await getDb();
  if (!db) return [];

  try {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.isRead, false))
      .orderBy(desc(notifications.createdAt));
  } catch (error) {
    console.error("[Database] Error fetching unread notifications:", error);
    return [];
  }
}

export async function getAllNotifications(limit: number = 50) {
  const db = await getDb();
  if (!db) return [];

  try {
    return await db
      .select()
      .from(notifications)
      .orderBy(desc(notifications.createdAt))
      .limit(limit);
  } catch (error) {
    console.error("[Database] Error fetching notifications:", error);
    return [];
  }
}

export async function markNotificationAsRead(id: number) {
  const db = await getDb();
  if (!db) return false;

  try {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id));
    return true;
  } catch (error) {
    console.error("[Database] Error marking notification as read:", error);
    return false;
  }
}

export async function markAllNotificationsAsRead() {
  const db = await getDb();
  if (!db) return false;

  try {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.isRead, false));
    return true;
  } catch (error) {
    console.error("[Database] Error marking all notifications as read:", error);
    return false;
  }
}

export async function deleteNotification(id: number) {
  const db = await getDb();
  if (!db) return false;

  try {
    await db.delete(notifications).where(eq(notifications.id, id));
    return true;
  } catch (error) {
    console.error("[Database] Error deleting notification:", error);
    return false;
  }
}


// ============ REPORT SCHEDULES ============
export async function getAllReportSchedules() {
  const db = await getDb();
  if (!db) return [];
  
  try {
    return db.select({
      schedule: reportSchedules,
      location: locations
    }).from(reportSchedules)
      .leftJoin(locations, eq(reportSchedules.locationId, locations.id))
      .orderBy(desc(reportSchedules.createdAt));
  } catch (error) {
    console.error("[Database] Error fetching report schedules:", error);
    return [];
  }
}

export async function getReportScheduleById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  try {
    const result = await db.select({
      schedule: reportSchedules,
      location: locations
    }).from(reportSchedules)
      .leftJoin(locations, eq(reportSchedules.locationId, locations.id))
      .where(eq(reportSchedules.id, id))
      .limit(1);
    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Error fetching report schedule:", error);
    return undefined;
  }
}

export async function createReportSchedule(schedule: InsertReportSchedule) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  try {
    const [result] = await db.insert(reportSchedules).values(schedule);
    return Number(result.insertId);
  } catch (error) {
    console.error("[Database] Error creating report schedule:", error);
    throw error;
  }
}

export async function updateReportSchedule(id: number, schedule: Partial<InsertReportSchedule>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  try {
    await db.update(reportSchedules).set(schedule).where(eq(reportSchedules.id, id));
  } catch (error) {
    console.error("[Database] Error updating report schedule:", error);
    throw error;
  }
}

export async function deleteReportSchedule(id: number) {
  const db = await getDb();
  if (!db) return false;
  
  try {
    await db.delete(reportSchedules).where(eq(reportSchedules.id, id));
    return true;
  } catch (error) {
    console.error("[Database] Error deleting report schedule:", error);
    return false;
  }
}


// ==================== Stock Reception Functions ====================

export async function getAllStockReceipts() {
  const db = await getDb();
  if (!db) return [];
  
  try {
    const result = await db.select({
      receipt: stockReceipts,
      location: locations,
      supplier: suppliers,
      user: users
    }).from(stockReceipts)
      .leftJoin(locations, eq(stockReceipts.locationId, locations.id))
      .leftJoin(suppliers, eq(stockReceipts.supplierId, suppliers.id))
      .leftJoin(users, eq(stockReceipts.userId, users.id))
      .orderBy(desc(stockReceipts.createdAt));
    
    // Add item count for each receipt
    const receiptsWithCount = await Promise.all(result.map(async (r) => {
      const items = await db.select({ count: sql<number>`count(*)` })
        .from(stockReceiptItems)
        .where(eq(stockReceiptItems.receiptId, r.receipt.id));
      return {
        ...r,
        itemCount: items[0]?.count || 0
      };
    }));
    
    return receiptsWithCount;
  } catch (error) {
    console.error("[Database] Error fetching stock receipts:", error);
    return [];
  }
}

export async function getStockReceiptById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  try {
    const result = await db.select({
      receipt: stockReceipts,
      location: locations,
      supplier: suppliers,
      user: users
    }).from(stockReceipts)
      .leftJoin(locations, eq(stockReceipts.locationId, locations.id))
      .leftJoin(suppliers, eq(stockReceipts.supplierId, suppliers.id))
      .leftJoin(users, eq(stockReceipts.userId, users.id))
      .where(eq(stockReceipts.id, id))
      .limit(1);
    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Error fetching stock receipt:", error);
    return undefined;
  }
}

export async function getStockReceiptItems(receiptId: number) {
  const db = await getDb();
  if (!db) return [];
  
  try {
    const result = await db.select({
      item: stockReceiptItems,
      product: products
    }).from(stockReceiptItems)
      .leftJoin(products, eq(stockReceiptItems.productId, products.id))
      .where(eq(stockReceiptItems.receiptId, receiptId));
    return result;
  } catch (error) {
    console.error("[Database] Error fetching stock receipt items:", error);
    return [];
  }
}

export async function createStockReceipt(receipt: InsertStockReceipt, items: Omit<InsertStockReceiptItem, 'receiptId'>[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  try {
    // Insert receipt
    const [receiptResult] = await db.insert(stockReceipts).values(receipt);
    const receiptId = Number(receiptResult.insertId);
    
    // Insert items
    const itemsWithReceiptId = items.map(item => ({
      ...item,
      receiptId
    }));
    await db.insert(stockReceiptItems).values(itemsWithReceiptId);
    
    // Update inventory for each item
    for (const item of items) {
      const existingInventory = await db.select()
        .from(inventory)
        .where(and(
          eq(inventory.productId, item.productId),
          eq(inventory.locationId, receipt.locationId)
        ))
        .limit(1);
      
      if (existingInventory.length > 0) {
        // Update existing inventory
        await db.update(inventory)
          .set({
            quantity: sql`${inventory.quantity} + ${item.quantity}`
          })
          .where(and(
            eq(inventory.productId, item.productId),
            eq(inventory.locationId, receipt.locationId)
          ));
      } else {
        // Create new inventory record
        await db.insert(inventory).values({
          productId: item.productId,
          locationId: receipt.locationId,
          quantity: item.quantity,
          batchNumber: item.batchNumber || null,
          expiryDate: item.expiryDate || null
        });
      }
      
      // Create stock adjustment record
      await db.insert(stockAdjustments).values({
        adjustmentNumber: `ADJ-${Date.now()}-${item.productId}`,
        productId: item.productId,
        locationId: receipt.locationId,
        adjustmentType: "receipt",
        quantity: item.quantity,
        reason: `Stock reception: ${receipt.receiptNumber}`,
        referenceId: receiptId,
        userId: receipt.userId
      });
    }
    
    return receiptId;
  } catch (error) {
    console.error("[Database] Error creating stock receipt:", error);
    throw error;
  }
}

export async function updateStockReceiptStatus(receiptId: number, status: 'pending' | 'received' | 'cancelled') {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  try {
    await db.update(stockReceipts)
      .set({ status })
      .where(eq(stockReceipts.id, receiptId));
  } catch (error) {
    console.error("[Database] Error updating stock receipt status:", error);
    throw error;
  }
}

// ==================== Inventory Session Functions ====================

export async function getAllInventorySessions() {
  const db = await getDb();
  if (!db) return [];
  
  try {
    const result = await db.select({
      session: inventorySessions,
      location: locations,
      user: users
    }).from(inventorySessions)
      .leftJoin(locations, eq(inventorySessions.locationId, locations.id))
      .leftJoin(users, eq(inventorySessions.userId, users.id))
      .orderBy(desc(inventorySessions.createdAt));
    return result;
  } catch (error) {
    console.error("[Database] Error fetching inventory sessions:", error);
    return [];
  }
}

export async function getInventorySessionById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  try {
    const result = await db.select({
      session: inventorySessions,
      location: locations,
      user: users
    }).from(inventorySessions)
      .leftJoin(locations, eq(inventorySessions.locationId, locations.id))
      .leftJoin(users, eq(inventorySessions.userId, users.id))
      .where(eq(inventorySessions.id, id))
      .limit(1);
    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Error fetching inventory session:", error);
    return undefined;
  }
}

export async function getInventoryCounts(sessionId: number) {
  const db = await getDb();
  if (!db) return [];
  
  try {
    const result = await db.select({
      count: inventoryCounts,
      product: products
    }).from(inventoryCounts)
      .leftJoin(products, eq(inventoryCounts.productId, products.id))
      .where(eq(inventoryCounts.sessionId, sessionId));
    return result;
  } catch (error) {
    console.error("[Database] Error fetching inventory counts:", error);
    return [];
  }
}

export async function createInventorySession(session: InsertInventorySession) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  try {
    const [result] = await db.insert(inventorySessions).values(session);
    return Number(result.insertId);
  } catch (error) {
    console.error("[Database] Error creating inventory session:", error);
    throw error;
  }
}

export async function addInventoryCount(count: InsertInventoryCount) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  try {
    const [result] = await db.insert(inventoryCounts).values(count);
    return Number(result.insertId);
  } catch (error) {
    console.error("[Database] Error adding inventory count:", error);
    throw error;
  }
}

export async function completeInventorySession(sessionId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  try {
    // Get session details
    const session = await getInventorySessionById(sessionId);
    if (!session) throw new Error("Session not found");
    
    // Get all counts for this session
    const counts = await getInventoryCounts(sessionId);
    
    // Apply adjustments for each count with variance
    for (const { count, product } of counts) {
      if (count && count.variance !== 0) {
        // Update inventory
        await db.update(inventory)
          .set({
            quantity: count.physicalQty
          })
          .where(and(
            eq(inventory.productId, count.productId),
            eq(inventory.locationId, session.session.locationId)
          ));
        
        // Create stock adjustment record
        await db.insert(stockAdjustments).values({
          adjustmentNumber: `ADJ-INV-${Date.now()}-${count.productId}`,
          productId: count.productId,
          locationId: session.session.locationId,
          adjustmentType: "inventory",
          quantity: count.variance,
          reason: count.adjustmentReason || `Inventory adjustment from session ${session.session.sessionNumber}`,
          referenceId: sessionId,
          userId
        });
      }
    }
    
    // Mark session as completed
    await db.update(inventorySessions)
      .set({
        status: "completed",
        completedAt: new Date()
      })
      .where(eq(inventorySessions.id, sessionId));
    
    return true;
  } catch (error) {
    console.error("[Database] Error completing inventory session:", error);
    throw error;
  }
}

export async function updateInventorySessionStatus(sessionId: number, status: 'in_progress' | 'completed' | 'cancelled') {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  try {
    await db.update(inventorySessions)
      .set({ status })
      .where(eq(inventorySessions.id, sessionId));
  } catch (error) {
    console.error("[Database] Error updating inventory session status:", error);
    throw error;
  }
}

// ==================== Stock Adjustment Functions ====================

export async function getAllStockAdjustments() {
  const db = await getDb();
  if (!db) return [];
  
  try {
    const result = await db.select({
      adjustment: stockAdjustments,
      product: products,
      location: locations,
      user: users
    }).from(stockAdjustments)
      .leftJoin(products, eq(stockAdjustments.productId, products.id))
      .leftJoin(locations, eq(stockAdjustments.locationId, locations.id))
      .leftJoin(users, eq(stockAdjustments.userId, users.id))
      .orderBy(desc(stockAdjustments.createdAt));
    return result;
  } catch (error) {
    console.error("[Database] Error fetching stock adjustments:", error);
    return [];
  }
}

export async function getStockAdjustmentsByProduct(productId: number) {
  const db = await getDb();
  if (!db) return [];
  
  try {
    const result = await db.select({
      adjustment: stockAdjustments,
      location: locations,
      user: users
    }).from(stockAdjustments)
      .leftJoin(locations, eq(stockAdjustments.locationId, locations.id))
      .leftJoin(users, eq(stockAdjustments.userId, users.id))
      .where(eq(stockAdjustments.productId, productId))
      .orderBy(desc(stockAdjustments.createdAt));
    return result;
  } catch (error) {
    console.error("[Database] Error fetching stock adjustments by product:", error);
    return [];
  }
}

export async function createStockAdjustment(adjustment: InsertStockAdjustment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  try {
    const [result] = await db.insert(stockAdjustments).values(adjustment);
    
    // Update inventory
    const existingInventory = await db.select()
      .from(inventory)
      .where(and(
        eq(inventory.productId, adjustment.productId),
        eq(inventory.locationId, adjustment.locationId)
      ))
      .limit(1);
    
    if (existingInventory.length > 0) {
      await db.update(inventory)
        .set({
          quantity: sql`${inventory.quantity} + ${adjustment.quantity}`
        })
        .where(and(
          eq(inventory.productId, adjustment.productId),
          eq(inventory.locationId, adjustment.locationId)
        ));
    }
    
    return Number(result.insertId);
  } catch (error) {
    console.error("[Database] Error creating stock adjustment:", error);
    throw error;
  }
}

// ==================== Barcode Lookup Function ====================

export async function getProductByBarcode(barcode: string) {
  const db = await getDb();
  if (!db) return undefined;
  
  try {
    const result = await db.select({
      product: products,
      category: productCategories
    }).from(products)
      .leftJoin(productCategories, eq(products.categoryId, productCategories.id))
      .where(eq(products.barcode, barcode))
      .limit(1);
    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Error fetching product by barcode:", error);
    return undefined;
  }
}

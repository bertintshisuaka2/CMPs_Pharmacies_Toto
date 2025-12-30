import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, date, boolean } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Pharmacy locations table (4 pharmacies)
 */
export const locations = mysqlTable("locations", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  address: text("address"),
  phone: varchar("phone", { length: 50 }),
  operatingHours: text("operatingHours"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Location = typeof locations.$inferSelect;
export type InsertLocation = typeof locations.$inferInsert;

/**
 * Employee profiles with role and location assignments
 */
export const employees = mysqlTable("employees", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").references(() => users.id),
  firstName: varchar("firstName", { length: 255 }).notNull(),
  lastName: varchar("lastName", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 50 }),
  role: mysqlEnum("role", ["owner", "responsible_pharmacist", "assistant", "staff"]).notNull(),
  locationId: int("locationId").references(() => locations.id),
  isActive: boolean("isActive").default(true).notNull(),
  hireDate: date("hireDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Employee = typeof employees.$inferSelect;
export type InsertEmployee = typeof employees.$inferInsert;

/**
 * Suppliers with categorization
 */
export const suppliers = mysqlTable("suppliers", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  category: mysqlEnum("category", ["local", "kinshasa", "south_africa", "europe"]).notNull(),
  contactPerson: varchar("contactPerson", { length: 255 }),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 50 }),
  address: text("address"),
  paymentTerms: varchar("paymentTerms", { length: 255 }),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Supplier = typeof suppliers.$inferSelect;
export type InsertSupplier = typeof suppliers.$inferInsert;

/**
 * Product categories
 */
export const productCategories = mysqlTable("product_categories", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ProductCategory = typeof productCategories.$inferSelect;
export type InsertProductCategory = typeof productCategories.$inferInsert;

/**
 * Products with batch/lot tracking
 */
export const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  categoryId: int("categoryId").references(() => productCategories.id),
  supplierId: int("supplierId").references(() => suppliers.id),
  sku: varchar("sku", { length: 100 }).unique(),
  barcode: varchar("barcode", { length: 100 }),
  unitPrice: decimal("unitPrice", { precision: 10, scale: 2 }).notNull(),
  reorderPoint: int("reorderPoint").default(10).notNull(),
  requiresBatchTracking: boolean("requiresBatchTracking").default(true).notNull(),
  requiresExpiryTracking: boolean("requiresExpiryTracking").default(true).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

/**
 * Inventory tracking by location with batch/lot and expiry
 */
export const inventory = mysqlTable("inventory", {
  id: int("id").autoincrement().primaryKey(),
  productId: int("productId").references(() => products.id).notNull(),
  locationId: int("locationId").references(() => locations.id).notNull(),
  batchNumber: varchar("batchNumber", { length: 100 }),
  lotNumber: varchar("lotNumber", { length: 100 }),
  quantity: int("quantity").default(0).notNull(),
  expiryDate: date("expiryDate"),
  manufacturingDate: date("manufacturingDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Inventory = typeof inventory.$inferSelect;
export type InsertInventory = typeof inventory.$inferInsert;

/**
 * Purchase orders
 */
export const purchaseOrders = mysqlTable("purchase_orders", {
  id: int("id").autoincrement().primaryKey(),
  orderNumber: varchar("orderNumber", { length: 100 }).unique().notNull(),
  supplierId: int("supplierId").references(() => suppliers.id).notNull(),
  locationId: int("locationId").references(() => locations.id).notNull(),
  orderDate: timestamp("orderDate").defaultNow().notNull(),
  expectedDeliveryDate: date("expectedDeliveryDate"),
  actualDeliveryDate: date("actualDeliveryDate"),
  status: mysqlEnum("status", ["pending", "approved", "received", "cancelled"]).default("pending").notNull(),
  totalAmount: decimal("totalAmount", { precision: 10, scale: 2 }),
  notes: text("notes"),
  createdById: int("createdById").references(() => employees.id),
  approvedById: int("approvedById").references(() => employees.id),
  receivedById: int("receivedById").references(() => employees.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PurchaseOrder = typeof purchaseOrders.$inferSelect;
export type InsertPurchaseOrder = typeof purchaseOrders.$inferInsert;

/**
 * Purchase order line items
 */
export const purchaseOrderItems = mysqlTable("purchase_order_items", {
  id: int("id").autoincrement().primaryKey(),
  purchaseOrderId: int("purchaseOrderId").references(() => purchaseOrders.id).notNull(),
  productId: int("productId").references(() => products.id).notNull(),
  quantity: int("quantity").notNull(),
  unitPrice: decimal("unitPrice", { precision: 10, scale: 2 }).notNull(),
  batchNumber: varchar("batchNumber", { length: 100 }),
  lotNumber: varchar("lotNumber", { length: 100 }),
  expiryDate: date("expiryDate"),
  manufacturingDate: date("manufacturingDate"),
  receivedQuantity: int("receivedQuantity").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PurchaseOrderItem = typeof purchaseOrderItems.$inferSelect;
export type InsertPurchaseOrderItem = typeof purchaseOrderItems.$inferInsert;

/**
 * Sales transactions
 */
export const sales = mysqlTable("sales", {
  id: int("id").autoincrement().primaryKey(),
  saleNumber: varchar("saleNumber", { length: 100 }).unique().notNull(),
  locationId: int("locationId").references(() => locations.id).notNull(),
  saleDate: timestamp("saleDate").defaultNow().notNull(),
  totalAmount: decimal("totalAmount", { precision: 10, scale: 2 }).notNull(),
  paymentMethod: mysqlEnum("paymentMethod", ["cash", "card", "mobile_money"]).default("cash").notNull(),
  customerName: varchar("customerName", { length: 255 }),
  customerPhone: varchar("customerPhone", { length: 50 }),
  notes: text("notes"),
  soldById: int("soldById").references(() => employees.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Sale = typeof sales.$inferSelect;
export type InsertSale = typeof sales.$inferInsert;

/**
 * Sales line items
 */
export const saleItems = mysqlTable("sale_items", {
  id: int("id").autoincrement().primaryKey(),
  saleId: int("saleId").references(() => sales.id).notNull(),
  productId: int("productId").references(() => products.id).notNull(),
  inventoryId: int("inventoryId").references(() => inventory.id),
  quantity: int("quantity").notNull(),
  unitPrice: decimal("unitPrice", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SaleItem = typeof saleItems.$inferSelect;
export type InsertSaleItem = typeof saleItems.$inferInsert;

/**
 * Stock transfers between locations
 */
export const stockTransfers = mysqlTable("stock_transfers", {
  id: int("id").autoincrement().primaryKey(),
  transferNumber: varchar("transferNumber", { length: 100 }).unique().notNull(),
  fromLocationId: int("fromLocationId").references(() => locations.id).notNull(),
  toLocationId: int("toLocationId").references(() => locations.id).notNull(),
  transferDate: timestamp("transferDate").defaultNow().notNull(),
  status: mysqlEnum("status", ["pending", "approved", "in_transit", "completed", "cancelled"]).default("pending").notNull(),
  notes: text("notes"),
  requestedById: int("requestedById").references(() => employees.id),
  approvedById: int("approvedById").references(() => employees.id),
  completedById: int("completedById").references(() => employees.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type StockTransfer = typeof stockTransfers.$inferSelect;
export type InsertStockTransfer = typeof stockTransfers.$inferInsert;

/**
 * Stock transfer line items
 */
export const stockTransferItems = mysqlTable("stock_transfer_items", {
  id: int("id").autoincrement().primaryKey(),
  stockTransferId: int("stockTransferId").references(() => stockTransfers.id).notNull(),
  productId: int("productId").references(() => products.id).notNull(),
  inventoryId: int("inventoryId").references(() => inventory.id),
  quantity: int("quantity").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type StockTransferItem = typeof stockTransferItems.$inferSelect;
export type InsertStockTransferItem = typeof stockTransferItems.$inferInsert;

/**
 * Audit logs table for tracking all critical operations
 */
export const auditLogs = mysqlTable("audit_logs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").references(() => users.id),
  userName: varchar("userName", { length: 255 }),
  action: varchar("action", { length: 100 }).notNull(), // e.g., "CREATE_SALE", "UPDATE_INVENTORY", "APPROVE_PO"
  entityType: varchar("entityType", { length: 50 }).notNull(), // e.g., "sale", "inventory", "purchase_order"
  entityId: int("entityId"), // ID of the affected record
  description: text("description").notNull(), // Human-readable description
  beforeData: text("beforeData"), // JSON string of data before change
  afterData: text("afterData"), // JSON string of data after change
  ipAddress: varchar("ipAddress", { length: 45 }), // IPv4 or IPv6
  userAgent: text("userAgent"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = typeof auditLogs.$inferInsert;


/**
 * Email recipients for automated report distribution
 */
export const emailRecipients = mysqlTable("email_recipients", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  reportTypes: text("reportTypes").notNull(), // JSON array of report types: ["sales", "inventory", "expiring"]
  active: mysqlEnum("active", ["yes", "no"]).default("yes").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type EmailRecipient = typeof emailRecipients.$inferSelect;
export type InsertEmailRecipient = typeof emailRecipients.$inferInsert;


/**
 * System settings table for storing configurable values like PINs
 */
export const settings = mysqlTable("settings", {
  id: int("id").autoincrement().primaryKey(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: text("value").notNull(),
  description: text("description"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Setting = typeof settings.$inferSelect;
export type InsertSetting = typeof settings.$inferInsert;


/**
 * Verification codes table for 2FA authentication
 */
export const verificationCodes = mysqlTable("verification_codes", {
  id: int("id").autoincrement().primaryKey(),
  username: varchar("username", { length: 50 }).notNull(),
  code: varchar("code", { length: 4 }).notNull(),
  purpose: varchar("purpose", { length: 50 }).notNull(), // 'settings_access', etc.
  expiresAt: timestamp("expiresAt").notNull(),
  used: boolean("used").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type VerificationCode = typeof verificationCodes.$inferSelect;
export type InsertVerificationCode = typeof verificationCodes.$inferInsert;


/**
 * In-app notifications table
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  type: varchar("type", { length: 50 }).default("info").notNull(), // 'info', 'success', 'warning', 'error', 'verification'
  isRead: boolean("isRead").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;


/**
 * Report schedules table for automated report generation
 */
export const reportSchedules = mysqlTable("report_schedules", {
  id: int("id").autoincrement().primaryKey(),
  reportType: varchar("reportType", { length: 50 }).notNull(), // 'sales', 'inventory', 'expiring', 'product_sales'
  frequency: mysqlEnum("frequency", ["daily", "weekly", "monthly"]).notNull(),
  locationId: int("locationId").references(() => locations.id), // null means all locations
  isActive: boolean("isActive").default(true).notNull(),
  lastRunAt: timestamp("lastRunAt"),
  nextRunAt: timestamp("nextRunAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ReportSchedule = typeof reportSchedules.$inferSelect;
export type InsertReportSchedule = typeof reportSchedules.$inferInsert;


/**
 * Stock receipts table for tracking incoming inventory
 */
export const stockReceipts = mysqlTable("stock_receipts", {
  id: int("id").autoincrement().primaryKey(),
  receiptNumber: varchar("receiptNumber", { length: 50 }).notNull().unique(),
  locationId: int("locationId").references(() => locations.id).notNull(),
  supplierId: int("supplierId"), // Optional: can add suppliers table later
  supplierName: varchar("supplierName", { length: 255 }),
  receiptDate: timestamp("receiptDate").notNull(),
  totalAmount: decimal("totalAmount", { precision: 10, scale: 2 }).default("0.00").notNull(),
  status: mysqlEnum("status", ["pending", "received", "cancelled"]).default("pending").notNull(),
  notes: text("notes"),
  userId: int("userId").references(() => users.id).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type StockReceipt = typeof stockReceipts.$inferSelect;
export type InsertStockReceipt = typeof stockReceipts.$inferInsert;


/**
 * Stock receipt items table for detailed line items
 */
export const stockReceiptItems = mysqlTable("stock_receipt_items", {
  id: int("id").autoincrement().primaryKey(),
  receiptId: int("receiptId").references(() => stockReceipts.id).notNull(),
  productId: int("productId").references(() => products.id).notNull(),
  quantity: int("quantity").notNull(),
  unitCost: decimal("unitCost", { precision: 10, scale: 2 }).notNull(),
  expiryDate: date("expiryDate"),
  batchNumber: varchar("batchNumber", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type StockReceiptItem = typeof stockReceiptItems.$inferSelect;
export type InsertStockReceiptItem = typeof stockReceiptItems.$inferInsert;


/**
 * Inventory sessions table for physical inventory counting
 */
export const inventorySessions = mysqlTable("inventory_sessions", {
  id: int("id").autoincrement().primaryKey(),
  sessionNumber: varchar("sessionNumber", { length: 50 }).notNull().unique(),
  locationId: int("locationId").references(() => locations.id).notNull(),
  sessionDate: timestamp("sessionDate").notNull(),
  status: mysqlEnum("status", ["in_progress", "completed", "cancelled"]).default("in_progress").notNull(),
  zone: varchar("zone", { length: 100 }), // Optional: aisle A, B, C, etc.
  notes: text("notes"),
  userId: int("userId").references(() => users.id).notNull(),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type InventorySession = typeof inventorySessions.$inferSelect;
export type InsertInventorySession = typeof inventorySessions.$inferInsert;


/**
 * Inventory counts table for recording physical counts
 */
export const inventoryCounts = mysqlTable("inventory_counts", {
  id: int("id").autoincrement().primaryKey(),
  sessionId: int("sessionId").references(() => inventorySessions.id).notNull(),
  productId: int("productId").references(() => products.id).notNull(),
  theoreticalQty: int("theoreticalQty").notNull(), // System stock
  physicalQty: int("physicalQty").notNull(), // Counted stock
  variance: int("variance").notNull(), // physicalQty - theoreticalQty
  variancePercentage: decimal("variancePercentage", { precision: 5, scale: 2 }),
  adjustmentReason: text("adjustmentReason"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type InventoryCount = typeof inventoryCounts.$inferSelect;
export type InsertInventoryCount = typeof inventoryCounts.$inferInsert;


/**
 * Stock adjustments table for tracking all stock changes
 */
export const stockAdjustments = mysqlTable("stock_adjustments", {
  id: int("id").autoincrement().primaryKey(),
  adjustmentNumber: varchar("adjustmentNumber", { length: 50 }).notNull().unique(),
  productId: int("productId").references(() => products.id).notNull(),
  locationId: int("locationId").references(() => locations.id).notNull(),
  adjustmentType: mysqlEnum("adjustmentType", [
    "receipt", // From stock reception
    "inventory", // From physical inventory
    "damage", // Damaged goods
    "expiry", // Expired products
    "theft", // Stolen items
    "return", // Customer returns
    "transfer", // Transfer between locations
    "correction" // Manual correction
  ]).notNull(),
  quantity: int("quantity").notNull(), // Positive for increase, negative for decrease
  reason: text("reason"),
  referenceId: int("referenceId"), // Links to receipt, inventory session, etc.
  userId: int("userId").references(() => users.id).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type StockAdjustment = typeof stockAdjustments.$inferSelect;
export type InsertStockAdjustment = typeof stockAdjustments.$inferInsert;

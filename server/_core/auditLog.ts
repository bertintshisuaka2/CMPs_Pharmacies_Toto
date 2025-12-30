import { getDb } from "../db";
import { auditLogs, InsertAuditLog } from "../../drizzle/schema";

export type AuditAction =
  | "CREATE_SALE"
  | "UPDATE_SALE"
  | "DELETE_SALE"
  | "CREATE_INVENTORY"
  | "UPDATE_INVENTORY"
  | "ADJUST_INVENTORY"
  | "DELETE_INVENTORY"
  | "CREATE_PURCHASE_ORDER"
  | "UPDATE_PURCHASE_ORDER"
  | "APPROVE_PURCHASE_ORDER"
  | "RECEIVE_PURCHASE_ORDER"
  | "CANCEL_PURCHASE_ORDER"
  | "CREATE_STOCK_TRANSFER"
  | "APPROVE_STOCK_TRANSFER"
  | "COMPLETE_STOCK_TRANSFER"
  | "CANCEL_STOCK_TRANSFER"
  | "CREATE_PRODUCT"
  | "UPDATE_PRODUCT"
  | "DELETE_PRODUCT"
  | "CREATE_EMPLOYEE"
  | "UPDATE_EMPLOYEE"
  | "DELETE_EMPLOYEE"
  | "CREATE_SUPPLIER"
  | "UPDATE_SUPPLIER"
  | "DELETE_SUPPLIER"
  | "CREATE_LOCATION"
  | "UPDATE_LOCATION"
  | "DELETE_LOCATION"
  | "CREATE"
  | "UPDATE"
  | "DELETE";

export type AuditEntityType =
  | "sale"
  | "inventory"
  | "purchase_order"
  | "stock_transfer"
  | "product"
  | "employee"
  | "supplier"
  | "location"
  | "report_schedule"
  | "stock_receipt"
  | "inventory_session"
  | "stock_adjustment";

export interface AuditLogData {
  action: AuditAction;
  entityType: AuditEntityType;
  entityId?: number;
  description: string;
  beforeData?: any;
  afterData?: any;
  userName?: string;
  ipAddress?: string;
  userAgent?: string;
}

/**
 * Create an audit log entry for tracking critical operations
 */
export async function createAuditLog(data: AuditLogData): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[AuditLog] Cannot create audit log: database not available");
    return;
  }

  try {
    const logEntry: InsertAuditLog = {
      userId: null, // Since auth is disabled, we don't have userId
      userName: data.userName || "Système",
      action: data.action,
      entityType: data.entityType,
      entityId: data.entityId,
      description: data.description,
      beforeData: data.beforeData ? JSON.stringify(data.beforeData) : null,
      afterData: data.afterData ? JSON.stringify(data.afterData) : null,
      ipAddress: data.ipAddress,
      userAgent: data.userAgent,
    };

    await db.insert(auditLogs).values(logEntry);
    console.log(`[AuditLog] ${data.action} - ${data.description}`);
  } catch (error) {
    console.error("[AuditLog] Failed to create audit log:", error);
  }
}

/**
 * Get all audit logs with optional filtering
 */
export async function getAuditLogs(options?: {
  entityType?: AuditEntityType;
  entityId?: number;
  action?: AuditAction;
  limit?: number;
}) {
  const db = await getDb();
  if (!db) return [];

  let query = db.select().from(auditLogs);

  // Apply filters if provided
  // Note: For simplicity, we're not implementing complex filtering here
  // In production, you'd use drizzle's where() with proper conditions

  return query.orderBy(auditLogs.createdAt).limit(options?.limit || 100);
}

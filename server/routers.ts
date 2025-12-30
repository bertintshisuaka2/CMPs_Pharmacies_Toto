import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { createAuditLog } from "./_core/auditLog";
import { notifyOwner } from "./_core/notification";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";



export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
    getMainPin: publicProcedure.query(async () => {
      const pin = await db.getMainPin();
      return { pin };
    }),
    getDocPin: publicProcedure.query(async () => {
      const pin = await db.getDocPin();
      return { pin };
    }),
  }),

  // ============ LOCATION MANAGEMENT ============
  locations: router({
    list: publicProcedure.query(async () => {
      return await db.getAllLocations();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getLocationById(input.id);
      }),
    
    create: publicProcedure
      .input(z.object({
        name: z.string().min(1, "Le nom est requis"),
        address: z.string().optional(),
        phone: z.string().optional(),
        operatingHours: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createLocation(input);
        return { id, success: true };
      }),
    
    update: publicProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        address: z.string().optional(),
        phone: z.string().optional(),
        operatingHours: z.string().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateLocation(id, data);
        return { success: true };
      }),
  }),

  // ============ EMPLOYEE MANAGEMENT ============
  employees: router({
    list: publicProcedure.query(async () => {
      return await db.getAllEmployees();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getEmployeeById(input.id);
      }),
    
    getByLocation: publicProcedure
      .input(z.object({ locationId: z.number() }))
      .query(async ({ input }) => {
        return await db.getEmployeesByLocation(input.locationId);
      }),
    
    create: publicProcedure
      .input(z.object({
        firstName: z.string().min(1, "Le prénom est requis"),
        lastName: z.string().min(1, "Le nom est requis"),
        email: z.string().email().optional(),
        phone: z.string().optional(),
        role: z.enum(["owner", "responsible_pharmacist", "assistant", "staff"]),
        locationId: z.number().optional(),
        hireDate: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createEmployee(input as any);
        return { id, success: true };
      }),
    
    update: publicProcedure
      .input(z.object({
        id: z.number(),
        firstName: z.string().min(1).optional(),
        lastName: z.string().min(1).optional(),
        email: z.string().email().optional(),
        phone: z.string().optional(),
        role: z.enum(["owner", "responsible_pharmacist", "assistant", "staff"]).optional(),
        locationId: z.number().nullable().optional(),
        isActive: z.boolean().optional(),
        hireDate: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateEmployee(id, data as any);
        return { success: true };
      }),
  }),

  // ============ SUPPLIER MANAGEMENT ============
  suppliers: router({
    list: publicProcedure.query(async () => {
      return await db.getAllSuppliers();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getSupplierById(input.id);
      }),
    
    create: publicProcedure
      .input(z.object({
        name: z.string().min(1, "Le nom est requis"),
        category: z.enum(["local", "kinshasa", "south_africa", "europe"]),
        contactPerson: z.string().optional(),
        email: z.string().email().optional(),
        phone: z.string().optional(),
        address: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createSupplier(input);
        return { id, success: true };
      }),
    
    update: publicProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        category: z.enum(["local", "kinshasa", "south_africa", "europe"]).optional(),
        contactPerson: z.string().optional(),
        email: z.string().email().optional(),
        phone: z.string().optional(),
        address: z.string().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateSupplier(id, data);
        return { success: true };
      }),
  }),

  // ============ PRODUCT CATEGORY MANAGEMENT ============
  productCategories: router({
    list: publicProcedure.query(async () => {
      return await db.getAllProductCategories();
    }),
    
    create: publicProcedure
      .input(z.object({
        name: z.string().min(1, "Le nom est requis"),
        description: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createProductCategory(input);
        return { id, success: true };
      }),
  }),

  // ============ PRODUCT MANAGEMENT ============
  products: router({
    list: publicProcedure
      .input(z.object({ searchTerm: z.string().optional() }).optional())
      .query(async ({ input }) => {
        return await db.getAllProducts(input?.searchTerm);
      }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getProductById(input.id);
      }),
    
    create: publicProcedure
      .input(z.object({
        name: z.string().min(1, "Le nom est requis"),
        description: z.string().optional(),
        categoryId: z.number().optional(),
        supplierId: z.number().optional(),
        sku: z.string().optional(),
        barcode: z.string().optional(),
        unitPrice: z.string(),
        reorderPoint: z.number().default(10),
        requiresBatchTracking: z.boolean().default(true),
        requiresExpiryTracking: z.boolean().default(true),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createProduct(input);
        return { id, success: true };
      }),
    
    update: publicProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        description: z.string().optional(),
        categoryId: z.number().nullable().optional(),
        supplierId: z.number().nullable().optional(),
        sku: z.string().optional(),
        barcode: z.string().optional(),
        unitPrice: z.string().optional(),
        reorderPoint: z.number().optional(),
        requiresBatchTracking: z.boolean().optional(),
        requiresExpiryTracking: z.boolean().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateProduct(id, data);
        return { success: true };
      }),
  }),

  // ============ INVENTORY MANAGEMENT ============
  inventory: router({
    list: publicProcedure.query(async () => {
      return await db.getAllInventory();
    }),
    
    byLocation: publicProcedure
      .input(z.object({ locationId: z.number() }))
      .query(async ({ input }) => {
        return await db.getInventoryByLocation(input.locationId);
      }),
    
    byProduct: publicProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ input }) => {
        return await db.getInventoryByProduct(input.productId);
      }),
    
    lowStock: publicProcedure.query(async () => {
      return await db.getLowStockProducts();
    }),
    
    expiring: publicProcedure
      .input(z.object({ daysThreshold: z.number().default(30) }).optional())
      .query(async ({ input }) => {
        return await db.getExpiringProducts(input?.daysThreshold || 30);
      }),
    
    create: publicProcedure
      .input(z.object({
        productId: z.number(),
        locationId: z.number(),
        batchNumber: z.string().optional(),
        lotNumber: z.string().optional(),
        quantity: z.number(),
        expiryDate: z.string().optional(),
        manufacturingDate: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createInventory(input as any);
        return { id, success: true };
      }),
    
    update: publicProcedure
      .input(z.object({
        id: z.number(),
        quantity: z.number().optional(),
        batchNumber: z.string().optional(),
        lotNumber: z.string().optional(),
        expiryDate: z.string().optional(),
        manufacturingDate: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateInventory(id, data as any);
        return { success: true };
      }),
    
    adjust: publicProcedure
      .input(z.object({
        productId: z.number(),
        locationId: z.number(),
        quantity: z.number(),
        batchNumber: z.string().optional(),
        expiryDate: z.string().optional(),
        adjustmentType: z.enum(["add", "remove"]),
      }))
      .mutation(async ({ input }) => {
        // Find or create inventory record
        const existing = await db.getInventoryByProductAndLocation(input.productId, input.locationId);
        
        if (existing) {
          // Update existing inventory
          const quantityChange = input.adjustmentType === "add" ? input.quantity : -input.quantity;
          await db.adjustInventoryQuantity(existing.inventory.id, quantityChange);
          
          // Update batch and expiry if provided
          if (input.batchNumber || input.expiryDate) {
            await db.updateInventory(existing.inventory.id, {
              batchNumber: input.batchNumber,
              expiryDate: input.expiryDate,
            } as any);
          }
        } else {
          // Create new inventory record
          if (input.adjustmentType === "remove") {
            throw new TRPCError({ code: 'BAD_REQUEST', message: 'Cannot remove from non-existent inventory' });
          }
          await db.createInventory({
            productId: input.productId,
            locationId: input.locationId,
            quantity: input.quantity,
            batchNumber: input.batchNumber,
            expiryDate: input.expiryDate,
          } as any);
        }
        
        return { success: true };
      }),
  }),

  // ============ PURCHASE ORDER MANAGEMENT ============
  purchaseOrders: router({
    list: publicProcedure.query(async () => {
      return await db.getAllPurchaseOrders();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const po = await db.getPurchaseOrderById(input.id);
        if (!po) throw new TRPCError({ code: 'NOT_FOUND' });
        const items = await db.getPurchaseOrderItems(input.id);
        return { ...po, items };
      }),
    
    create: publicProcedure
      .input(z.object({
        orderNumber: z.string().min(1),
        supplierId: z.number(),
        locationId: z.number(),
        expectedDeliveryDate: z.string().optional(),
        notes: z.string().optional(),
        items: z.array(z.object({
          productId: z.number(),
          quantity: z.number(),
          unitPrice: z.string(),
          batchNumber: z.string().optional(),
          lotNumber: z.string().optional(),
          expiryDate: z.string().optional(),
          manufacturingDate: z.string().optional(),
        })),
      }))
      .mutation(async ({ input, ctx }) => {
        const { items, ...poData } = input;
        
        // Validate items array is not empty
        if (items.length === 0) {
          throw new TRPCError({ 
            code: 'BAD_REQUEST', 
            message: 'Purchase order must have at least one item' 
          });
        }
        
        // Calculate total
        const totalAmount = items.reduce((sum, item) => 
          sum + (parseFloat(item.unitPrice) * item.quantity), 0
        ).toFixed(2);
        
        const poId = await db.createPurchaseOrder({
          ...poData,
          totalAmount,
          createdById: 1, // Default user since auth is disabled
        } as any);
        
        // Create line items
        for (const item of items) {
          await db.createPurchaseOrderItem({
            purchaseOrderId: poId,
            ...item,
          } as any);
        }
        
        return { id: poId, success: true };
      }),
    
    updateStatus: publicProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["pending", "approved", "received", "cancelled"]),
      }))
      .mutation(async ({ input, ctx }) => {
        const { id, status } = input;
        const updateData: any = { status };
        
        // If receiving order, update inventory
        if (status === "received") {
          const items = await db.getPurchaseOrderItems(id);
          const po = await db.getPurchaseOrderById(id);
          
          if (po) {
            for (const { item, product } of items) {
              if (item && product) {
                await db.createInventory({
                  productId: item.productId,
                  locationId: po.purchaseOrder.locationId,
                  batchNumber: item.batchNumber || undefined,
                  lotNumber: item.lotNumber || undefined,
                  quantity: item.quantity,
                } as any);
              }
            }
          }
          
          updateData.receivedById = 1; // Default user since auth is disabled
          updateData.actualDeliveryDate = new Date().toISOString().split('T')[0];
        }
        
        await db.updatePurchaseOrder(id, updateData);
        return { success: true };
      }),
  }),

  // ============ SALES MANAGEMENT ============
  sales: router({
    list: publicProcedure
      .input(z.object({ locationId: z.number().optional() }).optional())
      .query(async ({ input }) => {
        return await db.getAllSales(input?.locationId);
      }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const sale = await db.getSaleById(input.id);
        if (!sale) throw new TRPCError({ code: 'NOT_FOUND' });
        const items = await db.getSaleItems(input.id);
        return { ...sale, items };
      }),
    
    create: publicProcedure
      .input(z.object({
        saleNumber: z.string().min(1),
        locationId: z.number(),
        paymentMethod: z.enum(["cash", "card", "mobile_money"]).default("cash"),
        customerName: z.string().optional(),
        customerPhone: z.string().optional(),
        notes: z.string().optional(),
        items: z.array(z.object({
          productId: z.number(),
          inventoryId: z.number().optional(),
          quantity: z.number(),
          unitPrice: z.string(),
        })),
      }))
      .mutation(async ({ input, ctx }) => {
        const { items, ...saleData } = input;
        
        // Validate items array is not empty
        if (items.length === 0) {
          throw new TRPCError({ 
            code: 'BAD_REQUEST', 
            message: 'Sale must have at least one item' 
          });
        }
        
        // Calculate total
        const totalAmount = items.reduce((sum, item) => 
          sum + (parseFloat(item.unitPrice) * item.quantity), 0
        ).toFixed(2);
        
        const saleId = await db.createSale({
          ...saleData,
          totalAmount,
          soldById: 1, // Default user since auth is disabled
        });
        
        // Create line items and deduct inventory
        for (const item of items) {
          await db.createSaleItem({
            saleId,
            ...item,
          });
          
          // Deduct from inventory if inventoryId provided
          if (item.inventoryId) {
            await db.adjustInventoryQuantity(item.inventoryId, -item.quantity);
          }
        }
        
        // Audit log
        await createAuditLog({
          action: "CREATE_SALE",
          entityType: "sale",
          entityId: saleId,
          description: `Vente créée: ${input.saleNumber} - ${items.length} articles - Total: ${totalAmount} FC`,
          afterData: { saleNumber: input.saleNumber, locationId: input.locationId, totalAmount, itemCount: items.length },
          userName: "Système",
        });
        
        return { id: saleId, success: true };
      }),
  }),

  // ============ STOCK TRANSFER MANAGEMENT ============
  stockTransfers: router({
    list: publicProcedure.query(async () => {
      return await db.getAllStockTransfers();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const transfer = await db.getStockTransferById(input.id);
        if (!transfer) throw new TRPCError({ code: 'NOT_FOUND' });
        const items = await db.getStockTransferItems(input.id);
        return { transfer, items };
      }),
    
    create: publicProcedure
      .input(z.object({
        transferNumber: z.string().min(1),
        fromLocationId: z.number(),
        toLocationId: z.number(),
        notes: z.string().optional(),
        items: z.array(z.object({
          productId: z.number(),
          inventoryId: z.number(),
          quantity: z.number(),
        })),
      }))
      .mutation(async ({ input, ctx }) => {
        const { items, ...transferData } = input;
        
        if (transferData.fromLocationId === transferData.toLocationId) {
          throw new TRPCError({ 
            code: 'BAD_REQUEST',
            message: 'Les emplacements source et destination doivent être différents'
          });
        }
        
        const transferId = await db.createStockTransfer({
          ...transferData,
          requestedById: 1, // Default user since auth is disabled
        });
        
        // Create line items
        for (const item of items) {
          await db.createStockTransferItem({
            stockTransferId: transferId,
            ...item,
          });
        }
        
        return { id: transferId, success: true };
      }),
    
    updateStatus: publicProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["pending", "approved", "in_transit", "completed", "cancelled"]),
      }))
      .mutation(async ({ input, ctx }) => {
        const { id, status } = input;
        const updateData: any = { status };
        
        // Handle status-specific logic
        if (status === "approved") {
          updateData.approvedById = 1; // Default user since auth is disabled
        } else if (status === "completed") {
          updateData.completedById = 1; // Default user since auth is disabled
          
          // Transfer inventory
          const transfer = await db.getStockTransferById(id);
          const items = await db.getStockTransferItems(id);
          
          if (transfer) {
            for (const { item, product } of items) {
              if (item && product) {
                // Deduct from source location
                if (item.inventoryId) {
                  await db.adjustInventoryQuantity(item.inventoryId, -item.quantity);
                }
                
                // Add to destination location
                const sourceInv = await db.getInventoryByProduct(item.productId);
                const sourceItem = sourceInv.find(inv => inv.inventory.id === item.inventoryId);
                
                await db.createInventory({
                  productId: item.productId,
                  locationId: transfer.toLocationId,
                  batchNumber: sourceItem?.inventory.batchNumber || undefined,
                  lotNumber: sourceItem?.inventory.lotNumber || undefined,
                  quantity: item.quantity,
                } as any);
              }
            }
          }
        }
        
        await db.updateStockTransfer(id, updateData);
        return { success: true };
      }),
  }),

  // ============ DASHBOARD STATISTICS ============
  dashboard: router({
    stats: publicProcedure.query(async () => {
      return await db.getDashboardStats();
    }),
  }),

  // ============ AUDIT LOGS ============
  auditLogs: router({
    list: publicProcedure.query(async () => {
      return await db.getAllAuditLogs();
    }),
  }),

  // ============ EMAIL RECIPIENTS ============
  emailRecipients: router({
    list: publicProcedure.query(async () => {
      return await db.getAllEmailRecipients();
    }),
    
    getActive: publicProcedure
      .input(z.object({ reportType: z.string() }))
      .query(async ({ input }) => {
        return await db.getActiveEmailRecipients(input.reportType);
      }),
    
    create: publicProcedure
      .input(z.object({
        name: z.string(),
        email: z.string().email(),
        reportTypes: z.string(), // JSON string array
        active: z.enum(["yes", "no"]).default("yes"),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createEmailRecipient(input);
        return { id, success: true };
      }),
    
    update: publicProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        email: z.string().email().optional(),
        reportTypes: z.string().optional(),
        active: z.enum(["yes", "no"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateEmailRecipient(id, data);
        return { success: true };
      }),
    
    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteEmailRecipient(input.id);
        return { success: true };
      }),
    
    notifyReportGenerated: publicProcedure
      .input(z.object({
        reportType: z.string(),
        reportName: z.string(),
      }))
      .mutation(async ({ input }) => {
        const recipients = await db.getActiveEmailRecipients(input.reportType);
        const recipientList = recipients.map(r => r.email).join(", ");
        
        // Notify owner about report generation
        await notifyOwner({
          title: `Rapport généré: ${input.reportName}`,
          content: `Un rapport "${input.reportName}" a été généré et devrait être envoyé à: ${recipientList || "Aucun destinataire configuré"}`
        });
        
        return { success: true, recipientCount: recipients.length };
      }),
  }),

  // ============ SETTINGS ============
  settings: router({
    updateMainPin: publicProcedure
      .input(z.object({
        currentPin: z.string().length(4, "Le PIN doit contenir 4 chiffres"),
        newPin: z.string().length(4, "Le nouveau PIN doit contenir 4 chiffres"),
      }))
      .mutation(async ({ input }) => {
        // Verify current PIN
        const currentMainPin = await db.getMainPin();
        if (input.currentPin !== currentMainPin) {
          throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'PIN actuel incorrect',
          });
        }

        // Update PIN in database
        await db.setMainPin(input.newPin);
        
        await createAuditLog({
          action: 'UPDATE_LOCATION',
          entityType: 'location',
          entityId: 0,
          description: `Paramètres: PIN principal du système modifié de ${currentMainPin} à ${input.newPin}`,
          userName: 'Admin',
        });

        return { 
          success: true, 
          message: 'Le PIN principal a été mis à jour avec succès! Le nouveau PIN est actif immédiatement.',
          newPin: input.newPin
        };
      }),

    updateDocPin: publicProcedure
      .input(z.object({
        currentPin: z.string().length(4, "Le PIN doit contenir 4 chiffres"),
        newPin: z.string().length(4, "Le nouveau PIN doit contenir 4 chiffres"),
      }))
      .mutation(async ({ input }) => {
        // Verify current PIN
        const currentDocPin = await db.getDocPin();
        if (input.currentPin !== currentDocPin) {
          throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'PIN actuel incorrect',
          });
        }

        // Update PIN in database
        await db.setDocPin(input.newPin);
        
        await createAuditLog({
          action: 'UPDATE_LOCATION',
          entityType: 'location',
          entityId: 0,
          description: `Paramètres: PIN de documentation modifié de ${currentDocPin} à ${input.newPin}`,
          userName: 'Admin',
        });

        return { 
          success: true, 
          message: 'Le PIN de documentation a été mis à jour avec succès! Le nouveau PIN est actif immédiatement.',
          newPin: input.newPin
        };
      }),

    updateNotificationPin: publicProcedure
      .input(z.object({
        currentPin: z.string().length(4, "Le PIN doit contenir 4 chiffres"),
        newPin: z.string().length(4, "Le nouveau PIN doit contenir 4 chiffres"),
      }))
      .mutation(async ({ input }) => {
        // Verify current PIN
        const currentNotificationPin = await db.getNotificationPin();
        if (input.currentPin !== currentNotificationPin) {
          throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'PIN actuel incorrect',
          });
        }

        // Update PIN in database
        await db.setNotificationPin(input.newPin);
        
        await createAuditLog({
          action: 'UPDATE_LOCATION',
          entityType: 'location',
          entityId: 0,
          description: `Paramètres: PIN de notification modifié de ${currentNotificationPin} à ${input.newPin}`,
          userName: 'Admin',
        });

        return { 
          success: true, 
          message: 'Le PIN de notification a été mis à jour avec succès! Le nouveau PIN est actif immédiatement.',
          newPin: input.newPin
        };
      }),

    getNotificationPin: publicProcedure
      .query(async () => {
        return await db.getNotificationPin();
      }),
  }),

  // ============ VERIFICATION ============
  verification: router({
    requestCode: publicProcedure
      .input(z.object({
        username: z.string(),
        purpose: z.string(),
      }))
      .mutation(async ({ input }) => {
        // Verify username
        if (input.username !== '6789796811') {
          throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'Nom d\'utilisateur non autorisé',
          });
        }

        // Generate and store code
        const code = await db.createVerificationCode(input.username, input.purpose);

        // Create in-app notification with code
        const phone = '+1-678-979-6811';
        const message = `Votre code de vérification: ${code}\n\nValide pendant 5 minutes.\nNe partagez pas ce code.`;
        
        try {
          await db.createNotification({
            title: `🔐 Code de Vérification: ${code}`,
            message,
            type: 'verification',
            isRead: false,
          });
        } catch (error) {
          console.error('[Verification] Failed to create notification:', error);
          // Continue anyway - code is still valid
        }

        return {
          success: true,
          phone,
          message: 'Code envoyé avec succès',
        };
      }),

    verifyCode: publicProcedure
      .input(z.object({
        username: z.string(),
        code: z.string().length(4),
        purpose: z.string(),
      }))
      .mutation(async ({ input }) => {
        const valid = await db.verifyCode(input.username, input.code, input.purpose);

        if (valid) {
          await createAuditLog({
            action: 'UPDATE_LOCATION',
            entityType: 'location',
            entityId: 0,
            description: `Accès aux paramètres autorisé pour l'utilisateur ${input.username}`,
            userName: input.username,
          });
        }

        return { valid };
      }),
  }),

  // ============ NOTIFICATIONS ============
  notifications: router({
    getAll: publicProcedure.query(async () => {
      return await db.getAllNotifications(50);
    }),

    getUnread: publicProcedure.query(async () => {
      return await db.getUnreadNotifications();
    }),

    markAsRead: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const success = await db.markNotificationAsRead(input.id);
        return { success };
      }),

    markAllAsRead: publicProcedure.mutation(async () => {
      const success = await db.markAllNotificationsAsRead();
      return { success };
    }),

    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const success = await db.deleteNotification(input.id);
        return { success };
      }),
  }),

  // ============ REPORT SCHEDULES ============
  reportSchedules: router({    
    list: publicProcedure.query(async () => {
      return await db.getAllReportSchedules();
    }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getReportScheduleById(input.id);
      }),

    create: publicProcedure
      .input(z.object({
        reportType: z.enum(["sales", "inventory", "expiring", "product_sales"]),
        frequency: z.enum(["daily", "weekly", "monthly"]),
        locationId: z.number().nullable(),
        nextRunAt: z.date(),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createReportSchedule({
          reportType: input.reportType,
          frequency: input.frequency,
          locationId: input.locationId,
          isActive: true,
          nextRunAt: input.nextRunAt,
        });

        await createAuditLog({
          action: 'CREATE',
          entityType: 'report_schedule',
          entityId: id,
          description: `Planification de rapport créée: ${input.reportType} (${input.frequency})`,
          userName: 'system',
        });

        return { id };
      }),

    update: publicProcedure
      .input(z.object({
        id: z.number(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        await db.updateReportSchedule(id, updates);

        await createAuditLog({
          action: 'UPDATE',
          entityType: 'report_schedule',
          entityId: id,
          description: `Planification de rapport mise à jour`,
          userName: 'system',
        });

        return { success: true };
      }),

    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const success = await db.deleteReportSchedule(input.id);

        if (success) {
          await createAuditLog({
            action: 'DELETE',
            entityType: 'report_schedule',
            entityId: input.id,
            description: `Planification de rapport supprimée`,
            userName: 'system',
          });
        }

        return { success };
      }),

    toggleActive: publicProcedure
      .input(z.object({ 
        id: z.number(),
        isActive: z.boolean()
      }))
      .mutation(async ({ input }) => {
        await db.updateReportSchedule(input.id, { isActive: input.isActive });

        await createAuditLog({
          action: 'UPDATE',
          entityType: 'report_schedule',
          entityId: input.id,
          description: `Planification de rapport ${input.isActive ? 'activée' : 'désactivée'}`,
          userName: 'system',
        });

        return { success: true };
      }),
  }),

  // ============ STOCK RECEPTION ============
  stockReception: router({
    list: publicProcedure.query(async () => {
      return await db.getAllStockReceipts();
    }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const receipt = await db.getStockReceiptById(input.id);
        const items = await db.getStockReceiptItems(input.id);
        return { receipt, items };
      }),

    create: publicProcedure
      .input(z.object({
        receiptNumber: z.string(),
        locationId: z.number(),
        supplierName: z.string().optional(),
        receiptDate: z.date(),
        totalAmount: z.string(),
        notes: z.string().optional(),
        userId: z.number(),
        items: z.array(z.object({
          productId: z.number(),
          quantity: z.number(),
          unitCost: z.string(),
          expiryDate: z.date().optional(),
          batchNumber: z.string().optional(),
        })),
      }))
      .mutation(async ({ input }) => {
        const { items, ...receiptData } = input;
        const id = await db.createStockReceipt(receiptData, items);

        await createAuditLog({
          action: 'CREATE',
          entityType: 'stock_receipt',
          entityId: id,
          description: `Réception de stock créée: ${input.receiptNumber}`,
          userName: 'system',
        });

        return { id };
      }),

    updateStatus: publicProcedure
      .input(z.object({
        receiptId: z.number(),
        status: z.enum(['pending', 'received', 'cancelled']),
      }))
      .mutation(async ({ input }) => {
        await db.updateStockReceiptStatus(input.receiptId, input.status);

        // If status is 'received', update inventory
        if (input.status === 'received') {
          const receipt = await db.getStockReceiptById(input.receiptId);
          const items = await db.getStockReceiptItems(input.receiptId);
          
          // Inventory is already updated in createStockReceipt
          // No need to adjust again here
        }

        await createAuditLog({
          action: 'UPDATE',
          entityType: 'stock_receipt',
          entityId: input.receiptId,
          description: `Statut de réception mis à jour: ${input.status}`,
          userName: 'system',
        });

        return { success: true };
      }),
  }),

  // ============ INVENTORY SESSIONS ============
  inventorySessions: router({
    list: publicProcedure.query(async () => {
      return await db.getAllInventorySessions();
    }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const session = await db.getInventorySessionById(input.id);
        const counts = await db.getInventoryCounts(input.id);
        return { session, counts };
      }),

    create: publicProcedure
      .input(z.object({
        sessionNumber: z.string(),
        locationId: z.number(),
        sessionDate: z.date(),
        zone: z.string().optional(),
        notes: z.string().optional(),
        userId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createInventorySession({
          ...input,
          status: 'in_progress',
        });

        await createAuditLog({
          action: 'CREATE',
          entityType: 'inventory_session',
          entityId: id,
          description: `Session d'inventaire créée: ${input.sessionNumber}`,
          userName: 'system',
        });

        return { id };
      }),

    addCount: publicProcedure
      .input(z.object({
        sessionId: z.number(),
        productId: z.number(),
        theoreticalQty: z.number(),
        physicalQty: z.number(),
        adjustmentReason: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const variance = input.physicalQty - input.theoreticalQty;
        const variancePercentage = input.theoreticalQty > 0 
          ? ((variance / input.theoreticalQty) * 100).toFixed(2)
          : '0.00';

        const id = await db.addInventoryCount({
          ...input,
          variance,
          variancePercentage,
        });

        return { id };
      }),

    complete: publicProcedure
      .input(z.object({
        sessionId: z.number(),
        userId: z.number(),
      }))
      .mutation(async ({ input }) => {
        await db.completeInventorySession(input.sessionId, input.userId);

        await createAuditLog({
          action: 'UPDATE',
          entityType: 'inventory_session',
          entityId: input.sessionId,
          description: `Session d'inventaire complétée`,
          userName: 'system',
        });

        return { success: true };
      }),

    updateStatus: publicProcedure
      .input(z.object({
        sessionId: z.number(),
        status: z.enum(['in_progress', 'completed', 'cancelled']),
      }))
      .mutation(async ({ input }) => {
        await db.updateInventorySessionStatus(input.sessionId, input.status);

        await createAuditLog({
          action: 'UPDATE',
          entityType: 'inventory_session',
          entityId: input.sessionId,
          description: `Statut de session mis à jour: ${input.status}`,
          userName: 'system',
        });

        return { success: true };
      }),

    recordCount: publicProcedure
      .input(z.object({
        sessionId: z.number(),
        productId: z.number(),
        physicalCount: z.number(),
      }))
      .mutation(async ({ input }) => {
        // Get theoretical count from inventory
        const inventory = await db.getInventoryByProductAndLocation(input.productId, 0);
        const theoreticalCount = inventory?.inventory.quantity || 0;
        const variance = input.physicalCount - theoreticalCount;

        const id = await db.addInventoryCount({
          sessionId: input.sessionId,
          productId: input.productId,
          theoreticalQty: theoreticalCount,
          physicalQty: input.physicalCount,
          variance,
          variancePercentage: theoreticalCount > 0 
            ? ((variance / theoreticalCount) * 100).toFixed(2)
            : '0.00',
        });

        return { id };
      }),
  }),

  // ============ STOCK ADJUSTMENTS ============
  stockAdjustments: router({
    list: publicProcedure.query(async () => {
      return await db.getAllStockAdjustments();
    }),

    getByProduct: publicProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ input }) => {
        return await db.getStockAdjustmentsByProduct(input.productId);
      }),

    create: publicProcedure
      .input(z.object({
        adjustmentNumber: z.string(),
        productId: z.number(),
        locationId: z.number(),
        adjustmentType: z.enum(['receipt', 'inventory', 'damage', 'expiry', 'theft', 'return', 'transfer', 'correction']),
        quantity: z.number(),
        reason: z.string().optional(),
        referenceId: z.number().optional(),
        userId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createStockAdjustment(input);

        await createAuditLog({
          action: 'CREATE',
          entityType: 'stock_adjustment',
          entityId: id,
          description: `Ajustement de stock créé: ${input.adjustmentNumber}`,
          userName: 'system',
        });

        return { id };
      }),
  }),

  // ============ BARCODE LOOKUP ============
  barcode: router({
    lookup: publicProcedure
      .input(z.object({ barcode: z.string() }))
      .query(async ({ input }) => {
        return await db.getProductByBarcode(input.barcode);
      }),
  }),
});

export type AppRouter = typeof appRouter;

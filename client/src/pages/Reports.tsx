import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { addDays, addWeeks, addMonths } from "date-fns";
import { FileText, Download, Calendar, TrendingUp, Package, AlertTriangle, Mail, Settings, BarChart3, Clock, Trash2, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import ExcelJS from "exceljs";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { PageBanner } from "@/components/PageBanner";

export default function Reports() {
  const [reportType, setReportType] = useState<string>("sales");
  const [dateRange, setDateRange] = useState<string>("today");
  const [selectedLocationId, setSelectedLocationId] = useState<string>("all");
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [scheduleFrequency, setScheduleFrequency] = useState<string>("daily");
  
  const { data: allSales = [] } = trpc.sales.list.useQuery();
  const { data: allInventory = [] } = trpc.inventory.list.useQuery();
  
  // Filter data by selected location
  const sales = selectedLocationId === "all" 
    ? allSales 
    : allSales.filter(s => s.sale.locationId === parseInt(selectedLocationId));
  
  const inventory = selectedLocationId === "all"
    ? allInventory
    : allInventory.filter(i => i.inventory.locationId === parseInt(selectedLocationId));
  const { data: products = [] } = trpc.products.list.useQuery();
  const { data: locations = [] } = trpc.locations.list.useQuery();
  const { data: emailRecipients = [] } = trpc.emailRecipients.list.useQuery();
  const { data: schedules = [] } = trpc.reportSchedules.list.useQuery();
  
  const notifyReportMutation = trpc.emailRecipients.notifyReportGenerated.useMutation();
  const createScheduleMutation = trpc.reportSchedules.create.useMutation();
  const deleteScheduleMutation = trpc.reportSchedules.delete.useMutation();
  const toggleScheduleMutation = trpc.reportSchedules.toggleActive.useMutation();
  const utils = trpc.useUtils();

  const generateSalesSummaryPDF = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFillColor(51, 65, 85); // slate-800
    doc.rect(0, 0, 210, 40, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text("CMPS - Pharmacie", 105, 15, { align: "center" });
    doc.setFontSize(12);
    doc.text("Rapport des Ventes", 105, 25, { align: "center" });
    doc.text(format(new Date(), "dd MMMM yyyy", { locale: fr }), 105, 32, { align: "center" });

    // Reset text color
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);

    // Calculate totals
    const totalSales = sales.length;
    const totalRevenue = sales.reduce((sum, sale) => sum + parseFloat(sale.sale.totalAmount), 0);
    const cashSales = sales.filter(s => s.sale.paymentMethod === "cash").length;
    const cardSales = sales.filter(s => s.sale.paymentMethod === "card").length;
    const mobileSales = sales.filter(s => s.sale.paymentMethod === "mobile_money").length;

    // Summary section
    doc.setFontSize(14);
    doc.text("Résumé", 14, 50);
    doc.setFontSize(10);
    doc.text(`Nombre total de ventes: ${totalSales}`, 14, 60);
    doc.text(`Revenu total: ${totalRevenue.toFixed(2)} FC`, 14, 67);
    doc.text(`Ventes en espèces: ${cashSales}`, 14, 74);
    doc.text(`Ventes par carte: ${cardSales}`, 14, 81);
    doc.text(`Ventes mobile money: ${mobileSales}`, 14, 88);

    // Sales table
    const tableData = sales.slice(0, 20).map(sale => [
      sale.sale.saleNumber,
      sale.location?.name || "N/A",
      sale.sale.customerName || "N/A",
      sale.sale.paymentMethod === "cash" ? "Espèces" : 
        sale.sale.paymentMethod === "card" ? "Carte" : "Mobile Money",
      `${parseFloat(sale.sale.totalAmount).toFixed(2)} FC`,
      format(new Date(sale.sale.saleDate), "dd/MM/yyyy HH:mm")
    ]);

    autoTable(doc, {
      startY: 95,
      head: [["N° Vente", "Emplacement", "Client", "Paiement", "Montant", "Date"]],
      body: tableData,
      theme: "striped",
      headStyles: { fillColor: [51, 65, 85] },
      styles: { fontSize: 8 },
    });

    // Footer
    const pageCount = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(128);
      doc.text(
        `Page ${i} sur ${pageCount} - Généré le ${format(new Date(), "dd/MM/yyyy HH:mm")}`,
        105,
        290,
        { align: "center" }
      );
    }

    doc.save(`rapport-ventes-${format(new Date(), "yyyy-MM-dd")}.pdf`);
    
    // Notify recipients
    notifyReportMutation.mutate({
      reportType: "sales",
      reportName: "Résumé des Ventes"
    }, {
      onSuccess: (data) => {
        toast.success(`Rapport généré et notification envoyée à ${data.recipientCount} destinataire(s)`);
      },
      onError: () => {
        toast.success("Rapport des ventes généré avec succès");
      }
    });
  };

  const generateInventoryValuationPDF = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFillColor(51, 65, 85);
    doc.rect(0, 0, 210, 40, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text("CMPS - Pharmacie", 105, 15, { align: "center" });
    doc.setFontSize(12);
    doc.text("Rapport de Valorisation des Stocks", 105, 25, { align: "center" });
    doc.text(format(new Date(), "dd MMMM yyyy", { locale: fr }), 105, 32, { align: "center" });

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);

    // Calculate totals
    const totalItems = inventory.length;
    const totalQuantity = inventory.reduce((sum, item) => sum + item.inventory.quantity, 0);
    const totalValue = inventory.reduce((sum, item) => {
      const product = products.find(p => p.product.id === item.inventory.productId);
      const unitPrice = product ? parseFloat(product.product.unitPrice) : 0;
      return sum + (item.inventory.quantity * unitPrice);
    }, 0);

    // Summary
    doc.setFontSize(14);
    doc.text("Résumé", 14, 50);
    doc.setFontSize(10);
    doc.text(`Nombre total d'articles: ${totalItems}`, 14, 60);
    doc.text(`Quantité totale: ${totalQuantity} unités`, 14, 67);
    doc.text(`Valeur totale: ${totalValue.toFixed(2)} FC`, 14, 74);

    // Inventory by location
    const locationSummary: { [key: string]: { quantity: number; value: number } } = {};
    inventory.forEach(item => {
      const locationName = item.location?.name || "N/A";
      const product = products.find(p => p.product.id === item.inventory.productId);
      const unitPrice = product ? parseFloat(product.product.unitPrice) : 0;
      const value = item.inventory.quantity * unitPrice;
      
      if (!locationSummary[locationName]) {
        locationSummary[locationName] = { quantity: 0, value: 0 };
      }
      locationSummary[locationName].quantity += item.inventory.quantity;
      locationSummary[locationName].value += value;
    });

    doc.setFontSize(14);
    doc.text("Par Emplacement", 14, 85);
    
    const locationData = Object.entries(locationSummary).map(([location, data]) => [
      location,
      `${data.quantity} unités`,
      `${data.value.toFixed(2)} FC`
    ]);

    autoTable(doc, {
      startY: 90,
      head: [["Emplacement", "Quantité", "Valeur"]],
      body: locationData,
      theme: "striped",
      headStyles: { fillColor: [51, 65, 85] },
      styles: { fontSize: 10 },
    });

    // Detailed inventory table
    const tableData = inventory.slice(0, 30).map(item => {
      const product = products.find(p => p.product.id === item.inventory.productId);
      const unitPrice = product ? parseFloat(product.product.unitPrice) : 0;
      const totalValue = item.inventory.quantity * unitPrice;
      
      return [
        product?.product.name || "N/A",
        product?.product.sku || "N/A",
        item.location?.name || "N/A",
        item.inventory.quantity.toString(),
        `${unitPrice.toFixed(2)} FC`,
        `${totalValue.toFixed(2)} FC`
      ];
    });

    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 10,
      head: [["Produit", "SKU", "Emplacement", "Quantité", "Prix Unit.", "Valeur"]],
      body: tableData,
      theme: "striped",
      headStyles: { fillColor: [51, 65, 85] },
      styles: { fontSize: 8 },
    });

    // Footer
    const pageCount = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(128);
      doc.text(
        `Page ${i} sur ${pageCount} - Généré le ${format(new Date(), "dd/MM/yyyy HH:mm")}`,
        105,
        290,
        { align: "center" }
      );
    }

    doc.save(`rapport-valorisation-stocks-${format(new Date(), "yyyy-MM-dd")}.pdf`);
    toast.success("Rapport de valorisation généré avec succès");
  };

  const generateExpiringProductsPDF = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFillColor(51, 65, 85);
    doc.rect(0, 0, 210, 40, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text("CMPS - Pharmacie", 105, 15, { align: "center" });
    doc.setFontSize(12);
    doc.text("Rapport des Produits Expirants", 105, 25, { align: "center" });
    doc.text(format(new Date(), "dd MMMM yyyy", { locale: fr }), 105, 32, { align: "center" });

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);

    const now = new Date();
    const thirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const sixtyDays = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);
    const ninetyDays = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

    const expiringInventory = inventory.filter(item => {
      if (!item.inventory.expiryDate) return false;
      const expiryDate = new Date(item.inventory.expiryDate);
      return expiryDate <= ninetyDays;
    }).sort((a, b) => {
      const dateA = new Date(a.inventory.expiryDate!).getTime();
      const dateB = new Date(b.inventory.expiryDate!).getTime();
      return dateA - dateB;
    });

    const expired = expiringInventory.filter(item => new Date(item.inventory.expiryDate!) < now);
    const expiring30 = expiringInventory.filter(item => {
      const date = new Date(item.inventory.expiryDate!);
      return date >= now && date <= thirtyDays;
    });
    const expiring60 = expiringInventory.filter(item => {
      const date = new Date(item.inventory.expiryDate!);
      return date > thirtyDays && date <= sixtyDays;
    });
    const expiring90 = expiringInventory.filter(item => {
      const date = new Date(item.inventory.expiryDate!);
      return date > sixtyDays && date <= ninetyDays;
    });

    // Summary
    doc.setFontSize(14);
    doc.text("Résumé", 14, 50);
    doc.setFontSize(10);
    doc.setTextColor(220, 38, 38); // red
    doc.text(`Produits expirés: ${expired.length}`, 14, 60);
    doc.setTextColor(234, 88, 12); // orange
    doc.text(`Expirant dans 0-30 jours: ${expiring30.length}`, 14, 67);
    doc.setTextColor(234, 179, 8); // yellow
    doc.text(`Expirant dans 31-60 jours: ${expiring60.length}`, 14, 74);
    doc.setTextColor(34, 197, 94); // green
    doc.text(`Expirant dans 61-90 jours: ${expiring90.length}`, 14, 81);
    doc.setTextColor(0, 0, 0);

    // Table data
    const tableData = expiringInventory.map(item => {
      const product = products.find(p => p.product.id === item.inventory.productId);
      const expiryDate = new Date(item.inventory.expiryDate!);
      const daysUntilExpiry = Math.floor((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      
      let status = "";
      if (daysUntilExpiry < 0) status = "Expiré";
      else if (daysUntilExpiry <= 30) status = "0-30 jours";
      else if (daysUntilExpiry <= 60) status = "31-60 jours";
      else status = "61-90 jours";

      return [
        product?.product.name || "N/A",
        product?.product.sku || "N/A",
        item.location?.name || "N/A",
        item.inventory.batchNumber || "N/A",
        item.inventory.quantity.toString(),
        format(expiryDate, "dd/MM/yyyy"),
        status
      ];
    });

    autoTable(doc, {
      startY: 90,
      head: [["Produit", "SKU", "Emplacement", "Lot", "Quantité", "Expiration", "Statut"]],
      body: tableData,
      theme: "striped",
      headStyles: { fillColor: [51, 65, 85] },
      styles: { fontSize: 8 },
      didParseCell: (data) => {
        if (data.column.index === 6 && data.section === "body") {
          const status = data.cell.text[0];
          if (status === "Expiré") {
            data.cell.styles.textColor = [220, 38, 38];
            data.cell.styles.fontStyle = "bold";
          } else if (status === "0-30 jours") {
            data.cell.styles.textColor = [234, 88, 12];
          } else if (status === "31-60 jours") {
            data.cell.styles.textColor = [234, 179, 8];
          }
        }
      }
    });

    // Footer
    const pageCount = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(128);
      doc.text(
        `Page ${i} sur ${pageCount} - Généré le ${format(new Date(), "dd/MM/yyyy HH:mm")}`,
        105,
        290,
        { align: "center" }
      );
    }

    doc.save(`rapport-produits-expirants-${format(new Date(), "yyyy-MM-dd")}.pdf`);
    toast.success("Rapport des produits expirants généré avec succès");
  };

  const generateProductSalesAnalysisPDF = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFillColor(51, 65, 85);
    doc.rect(0, 0, 210, 40, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text("CMPS - Pharmacie", 105, 15, { align: "center" });
    doc.setFontSize(12);
    doc.text("Analyse des Ventes par Produit", 105, 25, { align: "center" });
    doc.text(format(new Date(), "dd MMMM yyyy", { locale: fr }), 105, 32, { align: "center" });

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);

    // Calculate product sales statistics from inventory data
    const productSalesMap = new Map<number, { 
      product: any, 
      totalQuantity: number, 
      totalRevenue: number, 
      salesCount: number 
    }>();

    // Aggregate inventory data by product
    products.forEach(productData => {
      const product = productData.product;
      const productInventory = inventory.filter(inv => inv.inventory.productId === product.id);
      
      if (productInventory.length > 0) {
        const totalQuantity = productInventory.reduce((sum, inv) => sum + inv.inventory.quantity, 0);
        const estimatedRevenue = totalQuantity * parseFloat(product.unitPrice);
        
        productSalesMap.set(product.id, {
          product: product,
          totalQuantity: totalQuantity,
          totalRevenue: estimatedRevenue,
          salesCount: productInventory.length
        });
      }
    });

    // Convert to array and sort by revenue
    const productStats = Array.from(productSalesMap.values())
      .sort((a, b) => b.totalRevenue - a.totalRevenue);

    // Summary section
    doc.setFontSize(14);
    doc.text("Résumé", 14, 50);
    doc.setFontSize(10);
    doc.text(`Nombre total de produits: ${productStats.length}`, 14, 60);
    doc.text(`Revenu estimé total: ${productStats.reduce((sum, p) => sum + p.totalRevenue, 0).toFixed(2)} FC`, 14, 67);
    doc.text(`Quantité totale en stock: ${productStats.reduce((sum, p) => sum + p.totalQuantity, 0)} unités`, 14, 74);

    // Top 10 products
    doc.setFontSize(12);
    doc.text("Top 10 Produits (Par Valeur de Stock)", 14, 85);

    const top10Data = productStats.slice(0, 10).map((stat, index) => [
      (index + 1).toString(),
      stat.product.name,
      stat.product.sku || "N/A",
      stat.totalQuantity.toString(),
      stat.salesCount.toString(),
      stat.totalRevenue.toFixed(2) + " FC",
      parseFloat(stat.product.unitPrice).toFixed(2) + " FC"
    ]);

    autoTable(doc, {
      startY: 90,
      head: [["#", "Produit", "SKU", "Qté Stock", "Emplacements", "Valeur Totale", "Prix Unitaire"]],
      body: top10Data,
      theme: "striped",
      headStyles: { fillColor: [51, 65, 85] },
      styles: { fontSize: 9 },
    });

    // Low stock products section
    const finalY = (doc as any).lastAutoTable.finalY || 90;
    doc.setFontSize(12);
    doc.text("Produits à Faible Stock", 14, finalY + 15);

    const lowStock = productStats.filter(s => s.totalQuantity < 50).slice(0, 10);
    const lowStockData = lowStock.map((stat) => [
      stat.product.name,
      stat.product.sku || "N/A",
      stat.totalQuantity.toString(),
      stat.product.reorderPoint?.toString() || "N/A",
      stat.totalRevenue.toFixed(2) + " FC"
    ]);

    autoTable(doc, {
      startY: finalY + 20,
      head: [["Produit", "SKU", "Qté Stock", "Seuil Réappro", "Valeur"]],
      body: lowStockData,
      theme: "striped",
      headStyles: { fillColor: [220, 38, 38] },
      styles: { fontSize: 9 },
    });

    // Footer
    const pageCount = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(128);
      doc.text(
        `Page ${i} sur ${pageCount} - Généré le ${format(new Date(), "dd/MM/yyyy HH:mm")}`,
        105,
        290,
        { align: "center" }
      );
    }

    doc.save(`rapport-analyse-produits-${format(new Date(), "yyyy-MM-dd")}.pdf`);
    toast.success("Rapport d'analyse des produits généré avec succès");
  };

  const handleGenerateReport = () => {
    switch (reportType) {
      case "sales":
        generateSalesSummaryPDF();
        break;
      case "inventory":
        generateInventoryValuationPDF();
        break;
      case "expiring":
        generateExpiringProductsPDF();
        break;
      case "product_sales":
        generateProductSalesAnalysisPDF();
        break;
      default:
        toast.error("Type de rapport non reconnu");
    }
  };

  const handleCreateSchedule = async () => {
    try {
      let nextRunAt: Date;
      const now = new Date();
      
      switch (scheduleFrequency) {
        case "daily":
          nextRunAt = addDays(now, 1);
          break;
        case "weekly":
          nextRunAt = addWeeks(now, 1);
          break;
        case "monthly":
          nextRunAt = addMonths(now, 1);
          break;
        default:
          nextRunAt = addDays(now, 1);
      }

      await createScheduleMutation.mutateAsync({
        reportType: reportType as "sales" | "inventory" | "expiring" | "product_sales",
        frequency: scheduleFrequency as "daily" | "weekly" | "monthly",
        locationId: selectedLocationId === "all" ? null : parseInt(selectedLocationId),
        nextRunAt: nextRunAt,
      });

      await utils.reportSchedules.list.invalidate();
      setShowScheduleDialog(false);
      toast.success("Planification créée avec succès");
    } catch (error) {
      toast.error("Erreur lors de la création de la planification");
    }
  };

  const handleDeleteSchedule = async (id: number) => {
    try {
      await deleteScheduleMutation.mutateAsync({ id });
      await utils.reportSchedules.list.invalidate();
      toast.success("Planification supprimée");
    } catch (error) {
      toast.error("Erreur lors de la suppression");
    }
  };

  const handleToggleSchedule = async (id: number, isActive: boolean) => {
    try {
      await toggleScheduleMutation.mutateAsync({ id, isActive });
      await utils.reportSchedules.list.invalidate();
      toast.success(isActive ? "Planification activée" : "Planification désactivée");
    } catch (error) {
      toast.error("Erreur lors de la modification");
    }
  };

  // ============ EXCEL EXPORT FUNCTIONS ============
  const exportSalesSummaryToExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'CMPS - Pharmacie';
    workbook.created = new Date();
    
    // Sales data sheet
    const salesSheet = workbook.addWorksheet('Ventes');
    salesSheet.columns = [
      { header: 'ID', key: 'id', width: 8 },
      { header: 'Numéro de Vente', key: 'saleNumber', width: 18 },
      { header: 'Date', key: 'date', width: 18 },
      { header: 'Emplacement', key: 'location', width: 25 },
      { header: 'Total (FC)', key: 'total', width: 15 },
      { header: 'Mode de Paiement', key: 'payment', width: 18 },
      { header: 'Client', key: 'customer', width: 20 },
      { header: 'Téléphone', key: 'phone', width: 15 },
      { header: 'Notes', key: 'notes', width: 30 }
    ];
    
    // Style header
    salesSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    salesSheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF334155' }
    };
    
    // Add data
    sales.forEach(s => {
      salesSheet.addRow({
        id: s.sale.id,
        saleNumber: s.sale.saleNumber,
        date: format(new Date(s.sale.saleDate), "dd/MM/yyyy HH:mm", { locale: fr }),
        location: s.location?.name || 'N/A',
        total: parseFloat(s.sale.totalAmount),
        payment: s.sale.paymentMethod === 'cash' ? 'Espèces' : s.sale.paymentMethod === 'card' ? 'Carte' : 'Mobile Money',
        customer: s.sale.customerName || 'N/A',
        phone: s.sale.customerPhone || 'N/A',
        notes: s.sale.notes || ''
      });
    });
    
    // Summary sheet with chart
    const summarySheet = workbook.addWorksheet('Résumé & Graphique');
    const totalRevenue = sales.reduce((sum, s) => sum + parseFloat(s.sale.totalAmount), 0);
    
    summarySheet.columns = [
      { header: 'Métrique', key: 'metric', width: 30 },
      { header: 'Valeur', key: 'value', width: 20 }
    ];
    
    summarySheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    summarySheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF334155' }
    };
    
    summarySheet.addRow({ metric: 'Nombre total de ventes', value: sales.length });
    summarySheet.addRow({ metric: 'Revenu total (FC)', value: totalRevenue.toFixed(2) });
    summarySheet.addRow({ metric: 'Vente moyenne (FC)', value: sales.length > 0 ? (totalRevenue / sales.length).toFixed(2) : '0' });
    summarySheet.addRow({ metric: 'Date du rapport', value: format(new Date(), "dd/MM/yyyy HH:mm", { locale: fr }) });
    
    // Add sales by location data for chart
    summarySheet.addRow([]);
    summarySheet.addRow(['Ventes par Emplacement']);
    summarySheet.getCell('A7').font = { bold: true, size: 14, color: { argb: 'FF2563EB' } };
    
    const locationSales = new Map<string, number>();
    sales.forEach(s => {
      const locName = s.location?.name || 'Non spécifié';
      locationSales.set(locName, (locationSales.get(locName) || 0) + parseFloat(s.sale.totalAmount));
    });
    
    summarySheet.addRow(['Emplacement', 'Revenu (FC)']);
    summarySheet.getRow(8).font = { bold: true };
    summarySheet.getRow(8).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE5E7EB' }
    };
    
    let chartStartRow = 9;
    Array.from(locationSales.entries()).forEach(([loc, revenue]) => {
      summarySheet.addRow([loc, revenue]);
    });
    
    // Add instructions for creating chart
    summarySheet.addRow([]);
    summarySheet.addRow([]);
    summarySheet.addRow(['📊 Créer un Graphique']);
    summarySheet.getCell(`A${chartStartRow + locationSales.size + 3}`).font = { bold: true, size: 13, color: { argb: 'FF059669' } };
    
    summarySheet.addRow(['1. Sélectionnez les données ci-dessus (lignes 8 à ' + (chartStartRow + locationSales.size - 1) + ')']);
    summarySheet.addRow(['2. Allez dans Insertion > Graphiques > Graphique à barres']);
    summarySheet.addRow(['3. Le graphique sera automatiquement créé avec vos données']);
    summarySheet.addRow(['']);
    summarySheet.addRow(['Astuce: Vous pouvez aussi utiliser un graphique en colonnes ou circulaire selon vos préférences.']);
    
    // Style instructions
    const instructionStartRow = chartStartRow + locationSales.size + 4;
    for (let i = 0; i < 4; i++) {
      summarySheet.getRow(instructionStartRow + i).font = { italic: true, color: { argb: 'FF6B7280' } };
    }
    
    // Generate file
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rapport-ventes-${format(new Date(), "yyyy-MM-dd")}.xlsx`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    toast.success("Rapport Excel des ventes généré avec succès");
  };

  const exportInventoryValuationToExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'CMPS - Pharmacie';
    workbook.created = new Date();
    
    // Inventory data
    const inventoryData = inventory.map(inv => ({
      'Produit': inv.product?.name || 'N/A',
      'SKU': inv.product?.sku || 'N/A',
      'Emplacement': inv.location?.name || 'N/A',
      'Quantité': inv.inventory.quantity,
      'Prix Unitaire (FC)': inv.product ? parseFloat(inv.product.unitPrice) : 0,
      'Valeur Totale (FC)': inv.product ? (inv.inventory.quantity * parseFloat(inv.product.unitPrice)).toFixed(2) : '0',
      'Lot': inv.inventory.batchNumber || 'N/A',
      'Expiration': inv.inventory.expiryDate ? format(new Date(inv.inventory.expiryDate), "dd/MM/yyyy", { locale: fr }) : 'N/A'
    }));
    
    const inventorySheet = workbook.addWorksheet('Inventaire');
    inventorySheet.columns = [
      { header: 'Produit', key: 'product', width: 30 },
      { header: 'SKU', key: 'sku', width: 15 },
      { header: 'Emplacement', key: 'location', width: 25 },
      { header: 'Quantité', key: 'quantity', width: 12 },
      { header: 'Prix Unitaire (FC)', key: 'unitPrice', width: 18 },
      { header: 'Valeur Totale (FC)', key: 'totalValue', width: 18 },
      { header: 'Lot', key: 'batch', width: 15 },
      { header: 'Expiration', key: 'expiry', width: 15 }
    ];
    
    inventorySheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    inventorySheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF334155' }
    };
    
    inventory.forEach(inv => {
      inventorySheet.addRow({
        product: inv.product?.name || 'N/A',
        sku: inv.product?.sku || 'N/A',
        location: inv.location?.name || 'N/A',
        quantity: inv.inventory.quantity,
        unitPrice: inv.product ? parseFloat(inv.product.unitPrice) : 0,
        totalValue: inv.product ? (inv.inventory.quantity * parseFloat(inv.product.unitPrice)).toFixed(2) : '0',
        batch: inv.inventory.batchNumber || 'N/A',
        expiry: inv.inventory.expiryDate ? format(new Date(inv.inventory.expiryDate), "dd/MM/yyyy", { locale: fr }) : 'N/A'
      });
    });
    
    // Summary by location
    const locationMap = new Map<string, { quantity: number, value: number }>();
    inventory.forEach(inv => {
      const locName = inv.location?.name || 'N/A';
      const value = inv.product ? inv.inventory.quantity * parseFloat(inv.product.unitPrice) : 0;
      const existing = locationMap.get(locName) || { quantity: 0, value: 0 };
      locationMap.set(locName, {
        quantity: existing.quantity + inv.inventory.quantity,
        value: existing.value + value
      });
    });
    
    const locationSummary = Array.from(locationMap.entries()).map(([name, data]) => ({
      'Emplacement': name,
      'Quantité Totale': data.quantity,
      'Valeur Totale (FC)': data.value.toFixed(2)
    }));
    
    const locationSheet = workbook.addWorksheet('Par Emplacement');
    locationSheet.columns = [
      { header: 'Emplacement', key: 'location', width: 30 },
      { header: 'Quantité Totale', key: 'quantity', width: 18 },
      { header: 'Valeur Totale (FC)', key: 'value', width: 20 }
    ];
    
    locationSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    locationSheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF334155' }
    };
    
    Array.from(locationMap.entries()).forEach(([name, data]) => {
      locationSheet.addRow({
        location: name,
        quantity: data.quantity,
        value: data.value.toFixed(2)
      });
    });
    
    // Add chart instructions
    locationSheet.addRow([]);
    locationSheet.addRow([]);
    locationSheet.addRow(['📊 Créer un Graphique Circulaire']);
    locationSheet.getCell(`A${locationMap.size + 5}`).font = { bold: true, size: 13, color: { argb: 'FF059669' } };
    
    locationSheet.addRow(['1. Sélectionnez les données ci-dessus (lignes 1 à ' + (locationMap.size + 1) + ')']);
    locationSheet.addRow(['2. Allez dans Insertion > Graphiques > Graphique circulaire']);
    locationSheet.addRow(['3. Le graphique montrera la distribution de la valeur par emplacement']);
    
    for (let i = 0; i < 3; i++) {
      locationSheet.getRow(locationMap.size + 6 + i).font = { italic: true, color: { argb: 'FF6B7280' } };
    }
    
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rapport-inventaire-${format(new Date(), "yyyy-MM-dd")}.xlsx`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Rapport Excel de l'inventaire généré avec succès");
  };

  const exportExpiringProductsToExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'CMPS - Pharmacie';
    workbook.created = new Date();
    
    const today = new Date();
    const in90Days = new Date(today.getTime() + 90 * 24 * 60 * 60 * 1000);
    
    const expiringItems = inventory.filter(inv => {
      if (!inv.inventory.expiryDate) return false;
      const expiryDate = new Date(inv.inventory.expiryDate);
      return expiryDate >= today && expiryDate <= in90Days;
    });
    
    const expiringSheet = workbook.addWorksheet('Produits Expirants');
    expiringSheet.columns = [
      { header: 'Produit', key: 'product', width: 30 },
      { header: 'SKU', key: 'sku', width: 15 },
      { header: 'Emplacement', key: 'location', width: 25 },
      { header: 'Quantité', key: 'quantity', width: 12 },
      { header: 'Lot', key: 'batch', width: 15 },
      { header: 'Date Expiration', key: 'expiry', width: 18 },
      { header: 'Jours Restants', key: 'daysLeft', width: 15 },
      { header: 'Statut', key: 'status', width: 15 },
      { header: 'Valeur (FC)', key: 'value', width: 15 }
    ];
    
    expiringSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    expiringSheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF334155' }
    };
    
    expiringItems.forEach(inv => {
      const expiryDate = new Date(inv.inventory.expiryDate!);
      const daysUntilExpiry = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      const status = daysUntilExpiry <= 30 ? 'Urgent' : daysUntilExpiry <= 60 ? 'Attention' : 'À surveiller';
      
      const row = expiringSheet.addRow({
        product: inv.product?.name || 'N/A',
        sku: inv.product?.sku || 'N/A',
        location: inv.location?.name || 'N/A',
        quantity: inv.inventory.quantity,
        batch: inv.inventory.batchNumber || 'N/A',
        expiry: format(expiryDate, "dd/MM/yyyy", { locale: fr }),
        daysLeft: daysUntilExpiry,
        status: status,
        value: inv.product ? (inv.inventory.quantity * parseFloat(inv.product.unitPrice)).toFixed(2) : '0'
      });
      
      // Color code by urgency
      if (daysUntilExpiry <= 30) {
        row.getCell('status').fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFEF4444' }
        };
      } else if (daysUntilExpiry <= 60) {
        row.getCell('status').fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF59E0B' }
        };
      }
    });
    
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rapport-produits-expirants-${format(new Date(), "yyyy-MM-dd")}.xlsx`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Rapport Excel des produits expirants généré avec succès");
  };

  const exportProductSalesAnalysisToExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'CMPS - Pharmacie';
    workbook.created = new Date();
    
    // Calculate product statistics
    const productSalesMap = new Map<number, { 
      product: any, 
      totalQuantity: number, 
      totalRevenue: number, 
      salesCount: number 
    }>();

    products.forEach(productData => {
      const product = productData.product;
      const productInventory = inventory.filter(inv => inv.inventory.productId === product.id);
      
      if (productInventory.length > 0) {
        const totalQuantity = productInventory.reduce((sum, inv) => sum + inv.inventory.quantity, 0);
        const estimatedRevenue = totalQuantity * parseFloat(product.unitPrice);
        
        productSalesMap.set(product.id, {
          product: product,
          totalQuantity: totalQuantity,
          totalRevenue: estimatedRevenue,
          salesCount: productInventory.length
        });
      }
    });

    const productStats = Array.from(productSalesMap.values())
      .sort((a, b) => b.totalRevenue - a.totalRevenue);

    // Top products sheet
    const topProductsSheet = workbook.addWorksheet('Tous les Produits');
    topProductsSheet.columns = [
      { header: 'Rang', key: 'rank', width: 8 },
      { header: 'Produit', key: 'product', width: 30 },
      { header: 'SKU', key: 'sku', width: 15 },
      { header: 'Catégorie', key: 'category', width: 20 },
      { header: 'Quantité en Stock', key: 'quantity', width: 18 },
      { header: 'Nombre d\'Emplacements', key: 'locations', width: 20 },
      { header: 'Prix Unitaire (FC)', key: 'unitPrice', width: 18 },
      { header: 'Valeur Totale (FC)', key: 'totalValue', width: 18 }
    ];
    
    topProductsSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    topProductsSheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF334155' }
    };
    
    productStats.forEach((stat, index) => {
      topProductsSheet.addRow({
        rank: index + 1,
        product: stat.product.name,
        sku: stat.product.sku || 'N/A',
        category: stat.product.category || 'N/A',
        quantity: stat.totalQuantity,
        locations: stat.salesCount,
        unitPrice: parseFloat(stat.product.unitPrice).toFixed(2),
        totalValue: stat.totalRevenue.toFixed(2)
      });
    });
    
    // Low stock products
    const lowStock = productStats.filter(s => s.totalQuantity < 50);
    const lowStockSheet = workbook.addWorksheet('Stock Faible');
    lowStockSheet.columns = [
      { header: 'Produit', key: 'product', width: 30 },
      { header: 'SKU', key: 'sku', width: 15 },
      { header: 'Quantité en Stock', key: 'quantity', width: 18 },
      { header: 'Seuil Réappro', key: 'reorder', width: 15 },
      { header: 'Valeur (FC)', key: 'value', width: 15 },
      { header: 'Statut', key: 'status', width: 15 }
    ];
    
    lowStockSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    lowStockSheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF334155' }
    };
    
    lowStock.forEach(stat => {
      const status = stat.totalQuantity < 20 ? 'Critique' : 'Faible';
      const row = lowStockSheet.addRow({
        product: stat.product.name,
        sku: stat.product.sku || 'N/A',
        quantity: stat.totalQuantity,
        reorder: stat.product.reorderPoint || 'N/A',
        value: stat.totalRevenue.toFixed(2),
        status: status
      });
      
      if (stat.totalQuantity < 20) {
        row.getCell('status').fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFEF4444' }
        };
      }
    });
    
    // Summary
    const totalProducts = productStats.length;
    const totalRevenue = productStats.reduce((sum, p) => sum + p.totalRevenue, 0);
    const totalQuantity = productStats.reduce((sum, p) => sum + p.totalQuantity, 0);
    
    const summarySheet = workbook.addWorksheet('Résumé');
    summarySheet.columns = [
      { header: 'Métrique', key: 'metric', width: 30 },
      { header: 'Valeur', key: 'value', width: 20 }
    ];
    
    summarySheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    summarySheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF334155' }
    };
    
    summarySheet.addRow({ metric: 'Nombre total de produits', value: totalProducts });
    summarySheet.addRow({ metric: 'Valeur totale du stock (FC)', value: totalRevenue.toFixed(2) });
    summarySheet.addRow({ metric: 'Quantité totale en stock', value: totalQuantity });
    summarySheet.addRow({ metric: 'Produits à faible stock', value: lowStock.length });
    summarySheet.addRow({ metric: 'Date du rapport', value: format(new Date(), "dd/MM/yyyy HH:mm", { locale: fr }) });
    
    // Add chart instructions
    summarySheet.addRow([]);
    summarySheet.addRow([]);
    summarySheet.addRow(['📊 Créer un Graphique']);
    summarySheet.getCell('A8').font = { bold: true, size: 13, color: { argb: 'FF059669' } };
    
    summarySheet.addRow(['Pour visualiser les top produits:']);
    summarySheet.addRow(['1. Allez dans l\'onglet "Top Produits"']);
    summarySheet.addRow(['2. Sélectionnez les colonnes "Produit" et "Valeur Totale"']);
    summarySheet.addRow(['3. Insertion > Graphiques > Graphique à barres horizontales']);
    
    for (let i = 0; i < 4; i++) {
      summarySheet.getRow(9 + i).font = { italic: true, color: { argb: 'FF6B7280' } };
    }
    
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rapport-analyse-produits-${format(new Date(), "yyyy-MM-dd")}.xlsx`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Rapport Excel d'analyse des produits généré avec succès");
  };

  const handleExportToExcel = () => {
    switch (reportType) {
      case "sales":
        exportSalesSummaryToExcel();
        break;
      case "inventory":
        exportInventoryValuationToExcel();
        break;
      case "expiring":
        exportExpiringProductsToExcel();
        break;
      case "product_sales":
        exportProductSalesAnalysisToExcel();
        break;
      default:
        toast.error("Type de rapport non reconnu");
    }
  };

  const reportTypes = [
    {
      value: "sales",
      label: "Résumé des Ventes",
      description: "Rapport détaillé des ventes par emplacement et méthode de paiement",
      icon: TrendingUp,
      color: "text-blue-600"
    },
    {
      value: "inventory",
      label: "Valorisation des Stocks",
      description: "Valeur totale des stocks par emplacement et catégorie",
      icon: Package,
      color: "text-green-600"
    },
    {
      value: "expiring",
      label: "Produits Expirants",
      description: "Liste des produits expirant dans les 90 prochains jours",
      icon: AlertTriangle,
      color: "text-orange-600"
    },
    {
      value: "product_sales",
      label: "Analyse des Ventes par Produit",
      description: "Produits les plus vendus et analyse de performance",
      icon: BarChart3,
      color: "text-purple-600"
    }
  ];

  const selectedReport = reportTypes.find(r => r.value === reportType);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Hero Section */}
      <div className="relative h-64 bg-gradient-to-r from-slate-800 to-slate-900 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/images/pharmacy-reports.jpg"
            alt="CMPS Reports"
            className="w-full h-full object-cover opacity-30"
          />
        </div>
        <div className="relative h-full flex items-center justify-center text-center px-4">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Rapports PDF
            </h1>
            <p className="text-xl text-slate-200 max-w-2xl mx-auto">
              Générez et téléchargez des rapports professionnels pour votre pharmacie
            </p>
          </div>
        </div>
      </div>

      <div className="p-8 max-w-7xl mx-auto space-y-8">
        <PageBanner imageSrc="/reports-banner.jpg" alt="Page Banner" />
        {/* Report Type Selection */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reportTypes.map((type) => {
            const Icon = type.icon;
            return (
              <Card
                key={type.value}
                className={`cursor-pointer transition-all hover:shadow-lg ${
                  reportType === type.value ? "ring-2 ring-slate-800 shadow-lg" : ""
                }`}
                onClick={() => setReportType(type.value)}
              >
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-lg bg-slate-100 ${type.color}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <CardTitle className="text-lg">{type.label}</CardTitle>
                  </div>
                  <CardDescription className="mt-2">{type.description}</CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>

        {/* Report Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Configuration du Rapport
            </CardTitle>
            <CardDescription>
              Sélectionnez les paramètres pour générer votre rapport
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label>Emplacement</Label>
                <Select value={selectedLocationId} onValueChange={setSelectedLocationId}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les emplacements</SelectItem>
                    {locations.map((location) => (
                      <SelectItem key={location.id} value={location.id.toString()}>
                        {location.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Type de Rapport</Label>
                <Select value={reportType} onValueChange={setReportType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {reportTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Période</Label>
                <Select value={dateRange} onValueChange={setDateRange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="today">Aujourd'hui</SelectItem>
                    <SelectItem value="week">Cette semaine</SelectItem>
                    <SelectItem value="month">Ce mois</SelectItem>
                    <SelectItem value="year">Cette année</SelectItem>
                    <SelectItem value="all">Toutes les données</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {selectedReport && (
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                <div className="flex items-start gap-3">
                  {selectedReport.icon && (
                    <selectedReport.icon className={`h-5 w-5 mt-0.5 ${selectedReport.color}`} />
                  )}
                  <div>
                    <h4 className="font-medium text-slate-900">{selectedReport.label}</h4>
                    <p className="text-sm text-slate-600 mt-1">{selectedReport.description}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-3 pt-4">
              <div className="flex gap-3">
                <Button onClick={handleGenerateReport} className="flex-1" size="lg">
                  <Download className="mr-2 h-4 w-4" />
                  Télécharger PDF
                </Button>
                <Button onClick={handleExportToExcel} variant="outline" className="flex-1" size="lg">
                  <FileSpreadsheet className="mr-2 h-4 w-4" />
                  Exporter vers Excel
                </Button>
              </div>
              <Button 
                onClick={() => setShowScheduleDialog(true)} 
                variant="outline" 
                size="lg"
                className="w-full"
              >
                <Calendar className="mr-2 h-4 w-4" />
                Planifier l'envoi automatique
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total des Ventes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{sales.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Transactions enregistrées</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Articles en Stock
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{inventory.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Entrées d'inventaire</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Emplacements
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{locations.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Pharmacies CMPS</p>
            </CardContent>
          </Card>
        </div>

        {/* Active Schedules */}
        {schedules.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Planifications Actives
              </CardTitle>
              <CardDescription>
                Rapports programmés pour envoi automatique
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type de Rapport</TableHead>
                    <TableHead>Fréquence</TableHead>
                    <TableHead>Emplacement</TableHead>
                    <TableHead>Prochaine Exécution</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {schedules.map((schedule) => {
                    const reportTypeLabel = reportTypes.find(t => t.value === schedule.schedule.reportType)?.label || schedule.schedule.reportType;
                    const frequencyLabel = {
                      daily: "Quotidien",
                      weekly: "Hebdomadaire",
                      monthly: "Mensuel"
                    }[schedule.schedule.frequency];
                    
                    return (
                      <TableRow key={schedule.schedule.id}>
                        <TableCell className="font-medium">{reportTypeLabel}</TableCell>
                        <TableCell>{frequencyLabel}</TableCell>
                        <TableCell>{schedule.location?.name || "Tous"}</TableCell>
                        <TableCell>
                          {schedule.schedule.nextRunAt 
                            ? format(new Date(schedule.schedule.nextRunAt), "dd/MM/yyyy HH:mm", { locale: fr })
                            : "N/A"
                          }
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={schedule.schedule.isActive}
                              onCheckedChange={(checked) => handleToggleSchedule(schedule.schedule.id, checked)}
                            />
                            <span className="text-sm">
                              {schedule.schedule.isActive ? "Actif" : "Inactif"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteSchedule(schedule.schedule.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Schedule Dialog */}
      <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Planifier l'Envoi Automatique</DialogTitle>
            <DialogDescription>
              Configurez l'envoi automatique de ce rapport par email
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Type de Rapport</Label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {reportTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Fréquence</Label>
              <Select value={scheduleFrequency} onValueChange={setScheduleFrequency}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Quotidien</SelectItem>
                  <SelectItem value="weekly">Hebdomadaire</SelectItem>
                  <SelectItem value="monthly">Mensuel</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Emplacement</Label>
              <Select value={selectedLocationId} onValueChange={setSelectedLocationId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les emplacements</SelectItem>
                  {locations.map((location) => (
                    <SelectItem key={location.id} value={location.id.toString()}>
                      {location.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-900">
                <strong>Note:</strong> Les rapports seront envoyés automatiquement aux destinataires configurés dans la section "Destinataires des Rapports".
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowScheduleDialog(false)}>
              Annuler
            </Button>
            <Button onClick={handleCreateSchedule}>
              Créer la Planification
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

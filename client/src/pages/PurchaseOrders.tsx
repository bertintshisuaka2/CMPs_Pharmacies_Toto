import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Plus, ShoppingCart, Eye, CheckCircle2, Clock, Package, Trash2, FileText, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { PageBanner } from "@/components/PageBanner";

type POItem = {
  productId: number;
  quantity: number;
  unitPrice: string;
};

type POFormData = {
  orderNumber: string;
  supplierId: number;
  locationId: number;
  expectedDeliveryDate?: string;
  notes?: string;
  items: POItem[];
};

const STATUS_COLORS = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  approved: "bg-blue-100 text-blue-800 border-blue-200",
  received: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
};

const STATUS_LABELS = {
  pending: "En attente",
  approved: "Approuvé",
  received: "Reçu",
  cancelled: "Annulé",
};

const STATUS_ICONS = {
  pending: Clock,
  approved: CheckCircle2,
  received: Package,
  cancelled: Trash2,
};

export default function PurchaseOrders() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [viewingPO, setViewingPO] = useState<any>(null);
  const [formData, setFormData] = useState<POFormData>({
    orderNumber: `PO-${Date.now()}`,
    supplierId: 0,
    locationId: 0,
    expectedDeliveryDate: "",
    notes: "",
    items: [],
  });
  const [currentItem, setCurrentItem] = useState<POItem>({
    productId: 0,
    quantity: 1,
    unitPrice: "0.00",
  });

  const utils = trpc.useUtils();
  const { data: purchaseOrders = [], isLoading } = trpc.purchaseOrders.list.useQuery();
  const { data: suppliers = [] } = trpc.suppliers.list.useQuery();
  const { data: locations = [] } = trpc.locations.list.useQuery();
  const { data: products = [] } = trpc.products.list.useQuery();

  const createMutation = trpc.purchaseOrders.create.useMutation({
    onSuccess: () => {
      utils.purchaseOrders.list.invalidate();
      setIsCreateOpen(false);
      resetForm();
      toast.success("Bon de commande créé avec succès");
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const updateStatusMutation = trpc.purchaseOrders.updateStatus.useMutation({
    onSuccess: () => {
      utils.purchaseOrders.list.invalidate();
      utils.inventory.list.invalidate();
      setViewingPO(null);
      toast.success("Statut mis à jour avec succès");
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const resetForm = () => {
    setFormData({
      orderNumber: `PO-${Date.now()}`,
      supplierId: 0,
      locationId: 0,
      expectedDeliveryDate: "",
      notes: "",
      items: [],
    });
    setCurrentItem({
      productId: 0,
      quantity: 1,
      unitPrice: "0.00",
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.items.length === 0) {
      toast.error("Veuillez ajouter au moins un produit");
      return;
    }
    createMutation.mutate(formData);
  };

  const handleAddItem = () => {
    if (currentItem.productId === 0) {
      toast.error("Veuillez sélectionner un produit");
      return;
    }
    setFormData({
      ...formData,
      items: [...formData.items, currentItem],
    });
    setCurrentItem({
      productId: 0,
      quantity: 1,
      unitPrice: "0.00",
    });
  };

  const handleRemoveItem = (index: number) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    });
  };

  const handleProductChange = (productId: number) => {
    const product = products.find((p: any) => p.product.id === productId);
    if (product) {
      setCurrentItem({
        productId,
        quantity: 1,
        unitPrice: product.product.unitPrice,
      });
    }
  };

  const calculateTotal = () => {
    return formData.items.reduce((sum, item) => {
      return sum + parseFloat(item.unitPrice) * item.quantity;
    }, 0);
  };

  const handleStatusUpdate = (id: number, status: "pending" | "approved" | "received" | "cancelled") => {
    updateStatusMutation.mutate({ id, status });
  };

  const pendingOrders = purchaseOrders.filter((po: any) => po.purchaseOrder.status === "pending").length;
  const approvedOrders = purchaseOrders.filter((po: any) => po.purchaseOrder.status === "approved").length;
  const totalValue = purchaseOrders.reduce((sum: number, po: any) => sum + parseFloat(po.purchaseOrder.totalAmount || "0"), 0);

  return (
    <div className="space-y-0">
      {/* Hero Section */}
      <div className="relative h-64 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: "url(/images/pharmacy-supply.jpg)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 to-slate-800/70" />
        <div className="relative h-full flex flex-col justify-center px-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
              <ShoppingCart className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white tracking-tight">
                Bons de Commande
              </h1>
              <p className="text-slate-300 text-lg mt-1">
                Gestion des achats et approvisionnements
              </p>
            </div>
          </div>
          <div className="flex gap-6 mt-4">
            <div className="flex items-center gap-2 text-white/90">
              <FileText className="h-5 w-5" />
              <span className="font-medium">{purchaseOrders.length} commandes totales</span>
            </div>
            <div className="flex items-center gap-2 text-yellow-300">
              <Clock className="h-5 w-5" />
              <span className="font-medium">{pendingOrders} en attente</span>
            </div>
            <div className="flex items-center gap-2 text-blue-300">
              <CheckCircle2 className="h-5 w-5" />
              <span className="font-medium">{approvedOrders} approuvés</span>
            </div>
            <div className="flex items-center gap-2 text-green-300">
              <TrendingUp className="h-5 w-5" />
              <span className="font-medium">{totalValue.toLocaleString("fr-FR")} FC total</span>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-8 bg-slate-50 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <PageBanner imageSrc="/purchase-orders-banner.jpg" alt="Purchase Orders Management" />
          {/* Actions */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Liste des commandes</h2>
                <p className="text-slate-600 text-sm mt-1">
                  Suivi des bons de commande et réceptions
                </p>
              </div>
              <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <Button
                  onClick={() => {
                    resetForm();
                    setIsCreateOpen(true);
                  }}
                  className="bg-slate-900 hover:bg-slate-800 text-white shadow-md"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nouvelle Commande
                </Button>
                <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Nouveau bon de commande</DialogTitle>
                    <DialogDescription>
                      Créer une commande auprès d'un fournisseur
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSubmit}>
                    <div className="grid gap-4 py-4">
                      {/* Order Info */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="orderNumber">N° de commande</Label>
                          <Input
                            id="orderNumber"
                            value={formData.orderNumber}
                            onChange={(e) =>
                              setFormData({ ...formData, orderNumber: e.target.value })
                            }
                            readOnly
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="expectedDeliveryDate">Date de livraison prévue</Label>
                          <Input
                            id="expectedDeliveryDate"
                            type="date"
                            value={formData.expectedDeliveryDate}
                            onChange={(e) =>
                              setFormData({ ...formData, expectedDeliveryDate: e.target.value })
                            }
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="supplierId">Fournisseur *</Label>
                          <Select
                            value={formData.supplierId.toString()}
                            onValueChange={(value) =>
                              setFormData({ ...formData, supplierId: parseInt(value) })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Sélectionner..." />
                            </SelectTrigger>
                            <SelectContent>
                              {suppliers.map((supplier: any) => (
                                <SelectItem key={supplier.id} value={supplier.id.toString()}>
                                  {supplier.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="locationId">Emplacement de livraison *</Label>
                          <Select
                            value={formData.locationId.toString()}
                            onValueChange={(value) =>
                              setFormData({ ...formData, locationId: parseInt(value) })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Sélectionner..." />
                            </SelectTrigger>
                            <SelectContent>
                              {locations.map((location: any) => (
                                <SelectItem key={location.id} value={location.id.toString()}>
                                  {location.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="notes">Notes</Label>
                        <Textarea
                          id="notes"
                          value={formData.notes}
                          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                          rows={2}
                        />
                      </div>

                      {/* Add Items Section */}
                      <div className="border-t pt-4">
                        <h3 className="font-semibold text-slate-900 mb-3">Ajouter des produits</h3>
                        <div className="grid grid-cols-12 gap-3 items-end">
                          <div className="col-span-5 space-y-2">
                            <Label htmlFor="productId">Produit</Label>
                            <Select
                              value={currentItem.productId.toString()}
                              onValueChange={(value) => handleProductChange(parseInt(value))}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Sélectionner..." />
                              </SelectTrigger>
                              <SelectContent>
                                {products.map((product: any) => (
                                  <SelectItem
                                    key={product.product.id}
                                    value={product.product.id.toString()}
                                  >
                                    {product.product.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="col-span-2 space-y-2">
                            <Label htmlFor="quantity">Qté</Label>
                            <Input
                              id="quantity"
                              type="number"
                              min="1"
                              value={currentItem.quantity}
                              onChange={(e) =>
                                setCurrentItem({
                                  ...currentItem,
                                  quantity: parseInt(e.target.value),
                                })
                              }
                            />
                          </div>
                          <div className="col-span-3 space-y-2">
                            <Label htmlFor="unitPrice">Prix unitaire</Label>
                            <Input
                              id="unitPrice"
                              type="number"
                              step="0.01"
                              value={currentItem.unitPrice}
                              onChange={(e) =>
                                setCurrentItem({ ...currentItem, unitPrice: e.target.value })
                              }
                            />
                          </div>
                          <div className="col-span-2">
                            <Button
                              type="button"
                              onClick={handleAddItem}
                              variant="outline"
                              className="w-full"
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* Items List */}
                      {formData.items.length > 0 && (
                        <div className="border rounded-lg p-4 bg-slate-50">
                          <h3 className="font-semibold text-slate-900 mb-3">
                            Produits ({formData.items.length})
                          </h3>
                          <div className="space-y-2">
                            {formData.items.map((item, index) => {
                              const product = products.find(
                                (p: any) => p.product.id === item.productId
                              );
                              const subtotal = parseFloat(item.unitPrice) * item.quantity;
                              return (
                                <div
                                  key={index}
                                  className="flex items-center justify-between bg-white p-3 rounded-lg border"
                                >
                                  <div className="flex-1">
                                    <p className="font-medium text-slate-900">
                                      {product?.product.name}
                                    </p>
                                    <p className="text-sm text-slate-600">
                                      {item.quantity} × {parseFloat(item.unitPrice).toLocaleString("fr-FR")} FC
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-3">
                                    <p className="font-semibold text-slate-900">
                                      {subtotal.toLocaleString("fr-FR")} FC
                                    </p>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleRemoveItem(index)}
                                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          <div className="mt-4 pt-4 border-t flex justify-between items-center">
                            <span className="text-lg font-semibold text-slate-900">Total</span>
                            <span className="text-2xl font-bold text-slate-900">
                              {calculateTotal().toLocaleString("fr-FR")} FC
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                    <DialogFooter>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setIsCreateOpen(false);
                          resetForm();
                        }}
                      >
                        Annuler
                      </Button>
                      <Button
                        type="submit"
                        disabled={createMutation.isPending}
                        className="bg-slate-900 hover:bg-slate-800"
                      >
                        Créer la commande
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="font-semibold text-slate-700">N° Commande</TableHead>
                  <TableHead className="font-semibold text-slate-700">Date</TableHead>
                  <TableHead className="font-semibold text-slate-700">Fournisseur</TableHead>
                  <TableHead className="font-semibold text-slate-700">Emplacement</TableHead>
                  <TableHead className="font-semibold text-slate-700">Statut</TableHead>
                  <TableHead className="font-semibold text-slate-700 text-right">Montant total</TableHead>
                  <TableHead className="font-semibold text-slate-700">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-slate-500">
                      Chargement...
                    </TableCell>
                  </TableRow>
                ) : purchaseOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-slate-500">
                      Aucun bon de commande trouvé
                    </TableCell>
                  </TableRow>
                ) : (
                  purchaseOrders.map((po: any) => {
                    const StatusIcon = STATUS_ICONS[po.purchaseOrder.status as keyof typeof STATUS_ICONS];
                    return (
                      <TableRow key={po.purchaseOrder.id} className="hover:bg-slate-50">
                        <TableCell className="font-mono text-sm text-slate-600">
                          {po.purchaseOrder.orderNumber}
                        </TableCell>
                        <TableCell className="text-slate-700">
                          {format(new Date(po.purchaseOrder.createdAt), "dd/MM/yyyy")}
                        </TableCell>
                        <TableCell className="text-slate-700">
                          {po.supplier?.name || "-"}
                        </TableCell>
                        <TableCell className="text-slate-700">
                          {po.location?.name || "-"}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={STATUS_COLORS[po.purchaseOrder.status as keyof typeof STATUS_COLORS]}
                          >
                            <StatusIcon className="h-3 w-3 mr-1" />
                            {STATUS_LABELS[po.purchaseOrder.status as keyof typeof STATUS_LABELS]}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-semibold text-slate-900">
                          {parseFloat(po.purchaseOrder.totalAmount).toLocaleString("fr-FR")} FC
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setViewingPO(po)}
                            className="text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          {/* View Dialog */}
          <Dialog open={!!viewingPO} onOpenChange={() => setViewingPO(null)}>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>Détails de la commande</DialogTitle>
                <DialogDescription>
                  {viewingPO?.purchaseOrder.orderNumber}
                </DialogDescription>
              </DialogHeader>
              {viewingPO && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-slate-600">Fournisseur</p>
                      <p className="font-medium text-slate-900">{viewingPO.supplier?.name}</p>
                    </div>
                    <div>
                      <p className="text-slate-600">Emplacement</p>
                      <p className="font-medium text-slate-900">{viewingPO.location?.name}</p>
                    </div>
                    <div>
                      <p className="text-slate-600">Date de création</p>
                      <p className="font-medium text-slate-900">
                        {format(new Date(viewingPO.purchaseOrder.createdAt), "dd/MM/yyyy")}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-600">Statut</p>
                      <Badge
                        variant="outline"
                        className={STATUS_COLORS[viewingPO.purchaseOrder.status as keyof typeof STATUS_COLORS]}
                      >
                        {STATUS_LABELS[viewingPO.purchaseOrder.status as keyof typeof STATUS_LABELS]}
                      </Badge>
                    </div>
                  </div>
                  <div className="border-t pt-4">
                    <h3 className="font-semibold text-slate-900 mb-3">Produits commandés</h3>
                    <div className="space-y-2">
                      {viewingPO.items?.map((item: any, index: number) => (
                        <div key={index} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                          <div>
                            <p className="font-medium text-slate-900">{item.product?.name}</p>
                            <p className="text-sm text-slate-600">
                              {item.quantity} × {parseFloat(item.unitPrice).toLocaleString("fr-FR")} FC
                            </p>
                          </div>
                          <p className="font-semibold text-slate-900">
                            {(parseFloat(item.unitPrice) * item.quantity).toLocaleString("fr-FR")} FC
                          </p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 pt-4 border-t flex justify-between items-center">
                      <span className="text-lg font-semibold text-slate-900">Total</span>
                      <span className="text-2xl font-bold text-slate-900">
                        {parseFloat(viewingPO.purchaseOrder.totalAmount).toLocaleString("fr-FR")} FC
                      </span>
                    </div>
                  </div>
                  {viewingPO.purchaseOrder.status !== "received" && viewingPO.purchaseOrder.status !== "cancelled" && (
                    <div className="border-t pt-4 flex gap-2">
                      {viewingPO.purchaseOrder.status === "pending" && (
                        <Button
                          onClick={() => handleStatusUpdate(viewingPO.purchaseOrder.id, "approved")}
                          className="flex-1 bg-blue-600 hover:bg-blue-700"
                        >
                          <CheckCircle2 className="h-4 w-4 mr-2" />
                          Approuver
                        </Button>
                      )}
                      {viewingPO.purchaseOrder.status === "approved" && (
                        <Button
                          onClick={() => handleStatusUpdate(viewingPO.purchaseOrder.id, "received")}
                          className="flex-1 bg-green-600 hover:bg-green-700"
                        >
                          <Package className="h-4 w-4 mr-2" />
                          Marquer comme reçu
                        </Button>
                      )}
                      <Button
                        onClick={() => handleStatusUpdate(viewingPO.purchaseOrder.id, "cancelled")}
                        variant="destructive"
                        className="flex-1"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Annuler
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}

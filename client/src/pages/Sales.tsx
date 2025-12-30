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
  DialogTrigger,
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
import { Plus, ShoppingBag, Trash2, CreditCard, Banknote, Smartphone, DollarSign, TrendingUp, Camera } from "lucide-react";
import { toast } from "sonner";
import { BarcodeScanner, useBarcodeScanner } from "@/components/BarcodeScanner";
import { format } from "date-fns";
import { PageBanner } from "@/components/PageBanner";

type SaleItem = {
  productId: number;
  quantity: number;
  unitPrice: string;
};

type SaleFormData = {
  locationId: number;
  customerName?: string;
  customerPhone?: string;
  paymentMethod: "cash" | "card" | "mobile_money";
  items: SaleItem[];
};

export default function Sales() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [formData, setFormData] = useState<SaleFormData>({
    locationId: 0,
    customerName: "",
    customerPhone: "",
    paymentMethod: "cash",
    items: [],
  });
  const [currentItem, setCurrentItem] = useState<SaleItem>({
    productId: 0,
    quantity: 1,
    unitPrice: "0.00",
  });

  const utils = trpc.useUtils();

  // Handle barcode scan - find product and add to cart
  const handleBarcodeScan = (barcode: string) => {
    const product = products.find(
      (p) => p.product.sku === barcode || p.product.name.toLowerCase().includes(barcode.toLowerCase())
    );
    
    if (product) {
      // Check if location is selected
      if (formData.locationId === 0) {
        toast.error("Veuillez d'abord sélectionner un emplacement");
        return;
      }
      
      // Check stock availability
      const stock = inventory.find(
        (inv) => inv.inventory.productId === product.product.id && inv.inventory.locationId === formData.locationId
      );
      
      if (!stock || stock.inventory.quantity === 0) {
        toast.error(`Produit ${product.product.name} non disponible à cet emplacement`);
        return;
      }
      
      // Add product to cart
      setFormData({
        ...formData,
        items: [
          ...formData.items,
          {
            productId: product.product.id,
            quantity: 1,
            unitPrice: product.product.unitPrice,
          },
        ],
      });
      toast.success(`${product.product.name} ajouté au panier`);
    } else {
      toast.error(`Produit non trouvé: ${barcode}`);
    }
  };

  // USB barcode scanner support (only when dialog is open)
  useBarcodeScanner(handleBarcodeScan, isCreateOpen && !showScanner);
  const { data: sales = [], isLoading } = trpc.sales.list.useQuery();
  const { data: locations = [] } = trpc.locations.list.useQuery();
  const { data: products = [] } = trpc.products.list.useQuery();
  const { data: inventory = [] } = trpc.inventory.list.useQuery();

  const createMutation = trpc.sales.create.useMutation({
    onSuccess: () => {
      utils.sales.list.invalidate();
      utils.inventory.list.invalidate();
      utils.dashboard.stats.invalidate();
      setIsCreateOpen(false);
      resetForm();
      toast.success("Vente enregistrée avec succès");
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const resetForm = () => {
    setFormData({
      locationId: 0,
      customerName: "",
      customerPhone: "",
      paymentMethod: "cash",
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
    const saleNumber = `SALE-${Date.now()}`;
    createMutation.mutate({ ...formData, saleNumber });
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

  const getAvailableStock = (productId: number, locationId: number) => {
    const stock = inventory.find(
      (item: any) => item.inventory?.productId === productId && item.inventory?.locationId === locationId
    );
    return stock?.inventory?.quantity || 0;
  };

  const calculateTotal = () => {
    return formData.items.reduce((sum, item) => {
      return sum + parseFloat(item.unitPrice) * item.quantity;
    }, 0);
  };

  const totalSales = sales.reduce((sum: number, sale: any) => sum + parseFloat(sale.sale.totalAmount || "0"), 0);
  const todaySales = sales.filter((sale: any) => {
    const saleDate = new Date(sale.sale.createdAt);
    const today = new Date();
    return saleDate.toDateString() === today.toDateString();
  }).length;

  const paymentMethodIcons = {
    cash: <Banknote className="h-4 w-4" />,
    card: <CreditCard className="h-4 w-4" />,
    mobile_money: <Smartphone className="h-4 w-4" />,
  };

  const paymentMethodLabels = {
    cash: "Espèces",
    card: "Carte",
    mobile_money: "Mobile Money",
  };

  return (
    <div className="space-y-0">
      {/* Hero Section */}
      <div className="relative h-64 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: "url(/images/pharmacy-counter.jpg)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 to-slate-800/70" />
        <div className="relative h-full flex flex-col justify-center px-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
              <ShoppingBag className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white tracking-tight">
                Point de Vente
              </h1>
              <p className="text-slate-300 text-lg mt-1">
                Enregistrement des transactions et suivi des ventes
              </p>
            </div>
          </div>
          <div className="flex gap-6 mt-4">
            <div className="flex items-center gap-2 text-white/90">
              <TrendingUp className="h-5 w-5" />
              <span className="font-medium">{sales.length} ventes totales</span>
            </div>
            <div className="flex items-center gap-2 text-white/90">
              <ShoppingBag className="h-5 w-5" />
              <span className="font-medium">{todaySales} ventes aujourd'hui</span>
            </div>
            <div className="flex items-center gap-2 text-green-300">
              <DollarSign className="h-5 w-5" />
              <span className="font-medium">{totalSales.toLocaleString("fr-FR")} FC total</span>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-8 bg-slate-50 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <PageBanner imageSrc="/sales-banner.jpg" alt="Sales Management" />
          {/* Actions */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Historique des transactions</h2>
                <p className="text-slate-600 text-sm mt-1">
                  Toutes les ventes enregistrées dans le système
                </p>
              </div>
              <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogTrigger asChild>
                  <Button
                    onClick={() => {
                      resetForm();
                      setIsCreateOpen(true);
                    }}
                    className="bg-slate-900 hover:bg-slate-800 text-white shadow-md"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Nouvelle Vente
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Nouvelle vente</DialogTitle>
                    <DialogDescription>
                      Enregistrer une nouvelle transaction de vente
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSubmit}>
                    <div className="grid gap-4 py-4">
                      {/* Location and Customer Info */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="locationId">Emplacement *</Label>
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
                        <div className="space-y-2">
                          <Label htmlFor="paymentMethod">Mode de paiement *</Label>
                          <Select
                            value={formData.paymentMethod}
                            onValueChange={(value: "cash" | "card" | "mobile_money") =>
                              setFormData({ ...formData, paymentMethod: value })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="cash">
                                <div className="flex items-center gap-2">
                                  <Banknote className="h-4 w-4" />
                                  Espèces
                                </div>
                              </SelectItem>
                              <SelectItem value="card">
                                <div className="flex items-center gap-2">
                                  <CreditCard className="h-4 w-4" />
                                  Carte
                                </div>
                              </SelectItem>
                              <SelectItem value="mobile_money">
                                <div className="flex items-center gap-2">
                                  <Smartphone className="h-4 w-4" />
                                  Mobile Money
                                </div>
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="customerName">Nom du client</Label>
                          <Input
                            id="customerName"
                            value={formData.customerName}
                            onChange={(e) =>
                              setFormData({ ...formData, customerName: e.target.value })
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="customerPhone">Téléphone du client</Label>
                          <Input
                            id="customerPhone"
                            value={formData.customerPhone}
                            onChange={(e) =>
                              setFormData({ ...formData, customerPhone: e.target.value })
                            }
                          />
                        </div>
                      </div>

                      {/* Add Items Section */}
                      <div className="border-t pt-4">
                        <h3 className="font-semibold text-slate-900 mb-3">Ajouter des produits</h3>
                        <div className="grid grid-cols-12 gap-3 items-end">
                          <div className="col-span-5 space-y-2">
                            <div className="flex items-end gap-2">
                              <div className="flex-1 space-y-2">
                                <Label htmlFor="productId">Produit</Label>
                                <Select
                                  value={currentItem.productId === 0 ? "" : currentItem.productId.toString()}
                                  onValueChange={(value) => {
                                    if (formData.locationId === 0) {
                                      toast.error("Veuillez d'abord sélectionner un emplacement");
                                      return;
                                    }
                                    handleProductChange(parseInt(value));
                                  }}
                                  disabled={formData.locationId === 0}
                                >
                                  <SelectTrigger>
                                    <SelectValue placeholder={formData.locationId === 0 ? "Sélectionnez d'abord un emplacement" : "Sélectionner..."} />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {products.map((product: any) => {
                                      const stock = getAvailableStock(
                                        product.product.id,
                                        formData.locationId
                                      );
                                      return (
                                        <SelectItem
                                          key={product.product.id}
                                          value={product.product.id.toString()}
                                          disabled={stock === 0}
                                        >
                                          {product.product.name} (Stock: {stock})
                                        </SelectItem>
                                      );
                                    })}
                                  </SelectContent>
                                </Select>
                              </div>
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={() => setShowScanner(true)}
                                title="Scanner avec caméra"
                                className="flex-shrink-0"
                              >
                                <Camera className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          <div className="col-span-2 space-y-2">
                            <Label htmlFor="quantity">Qté</Label>
                            <Input
                              id="quantity"
                              type="number"
                              min="1"
                              value={currentItem.quantity}
                              onChange={(e) => {
                                const newQty = parseInt(e.target.value) || 1;
                                const availableStock = getAvailableStock(currentItem.productId, formData.locationId);
                                
                                if (newQty > availableStock && availableStock > 0) {
                                  toast.warning(`Stock disponible: ${availableStock} unités`);
                                }
                                
                                setCurrentItem({
                                  ...currentItem,
                                  quantity: newQty,
                                });
                              }}
                              className={currentItem.productId > 0 && currentItem.quantity > getAvailableStock(currentItem.productId, formData.locationId) ? "border-orange-500 focus-visible:ring-orange-500" : ""}
                            />
                            {currentItem.productId > 0 && (
                              <p className="text-xs text-slate-600">
                                Stock: {getAvailableStock(currentItem.productId, formData.locationId)} unités
                              </p>
                            )}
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
                        Enregistrer la vente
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
                  <TableHead className="font-semibold text-slate-700">N° Vente</TableHead>
                  <TableHead className="font-semibold text-slate-700">Date</TableHead>
                  <TableHead className="font-semibold text-slate-700">Emplacement</TableHead>
                  <TableHead className="font-semibold text-slate-700">Client</TableHead>
                  <TableHead className="font-semibold text-slate-700">Mode de paiement</TableHead>
                  <TableHead className="font-semibold text-slate-700 text-right">Montant total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12 text-slate-500">
                      Chargement...
                    </TableCell>
                  </TableRow>
                ) : sales.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12 text-slate-500">
                      Aucune vente enregistrée
                    </TableCell>
                  </TableRow>
                ) : (
                  sales.map((sale: any) => (
                    <TableRow key={sale.sale.id} className="hover:bg-slate-50">
                      <TableCell className="font-mono text-sm text-slate-600">
                        {sale.sale.saleNumber}
                      </TableCell>
                      <TableCell className="text-slate-700">
                        {format(new Date(sale.sale.createdAt), "dd/MM/yyyy HH:mm")}
                      </TableCell>
                      <TableCell className="text-slate-700">
                        {sale.location?.name || "-"}
                      </TableCell>
                      <TableCell className="text-slate-700">
                        {sale.sale.customerName || "Client anonyme"}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-slate-50 text-slate-700 border-slate-200">
                          {paymentMethodIcons[sale.sale.paymentMethod as keyof typeof paymentMethodIcons]}
                          <span className="ml-1">
                            {paymentMethodLabels[sale.sale.paymentMethod as keyof typeof paymentMethodLabels]}
                          </span>
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-semibold text-slate-900">
                        {parseFloat(sale.sale.totalAmount).toLocaleString("fr-FR")} FC
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      {/* Camera Barcode Scanner */}
      <BarcodeScanner
        onScan={handleBarcodeScan}
        open={showScanner}
        onOpenChange={setShowScanner}
      />
    </div>
  );
}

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
import { Plus, Minus, Package, AlertTriangle, Calendar, Search, Warehouse, Camera } from "lucide-react";
import { toast } from "sonner";
import { BarcodeScanner, useBarcodeScanner } from "@/components/BarcodeScanner";
import { format } from "date-fns";
import { PageBanner } from "@/components/PageBanner";

type StockAdjustmentFormData = {
  productId: number;
  locationId: number;
  quantity: number;
  batchNumber?: string;
  expiryDate?: string;
  adjustmentType: "add" | "remove";
};

export default function Inventory() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showScanner, setShowScanner] = useState(false);
  const [filterLocation, setFilterLocation] = useState<string>("all");
  const [filterProduct, setFilterProduct] = useState<string>("all");
  const [filterExpiry, setFilterExpiry] = useState<string>("all");
  const [isAdjustOpen, setIsAdjustOpen] = useState(false);
  const [formData, setFormData] = useState<StockAdjustmentFormData>({
    productId: 0,
    locationId: 0,
    quantity: 0,
    batchNumber: "",
    expiryDate: "",
    adjustmentType: "add",
  });

  const utils = trpc.useUtils();

  // Handle barcode scan - search for product in inventory
  const handleBarcodeScan = (barcode: string) => {
    setSearchTerm(barcode);
    toast.success(`Code-barres scanné: ${barcode}`);
  };

  // USB barcode scanner support
  useBarcodeScanner(handleBarcodeScan, !showScanner);
  const { data: inventory = [], isLoading } = trpc.inventory.list.useQuery();
  const { data: products = [] } = trpc.products.list.useQuery();
  const { data: locations = [] } = trpc.locations.list.useQuery();

  const adjustStockMutation = trpc.inventory.adjust.useMutation({
    onSuccess: () => {
      utils.inventory.list.invalidate();
      utils.dashboard.stats.invalidate();
      setIsAdjustOpen(false);
      resetForm();
      toast.success("Stock ajusté avec succès");
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const resetForm = () => {
    setFormData({
      productId: 0,
      locationId: 0,
      quantity: 0,
      batchNumber: "",
      expiryDate: "",
      adjustmentType: "add",
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    adjustStockMutation.mutate(formData);
  };

  const getExpiryStatus = (expiryDate: Date | null) => {
    if (!expiryDate) return { label: "N/A", color: "bg-slate-100 text-slate-600" };
    const now = new Date();
    const expiry = new Date(expiryDate);
    const daysUntilExpiry = Math.floor((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (daysUntilExpiry < 0) return { label: "Expiré", color: "bg-red-100 text-red-700" };
    if (daysUntilExpiry <= 30) return { label: `${daysUntilExpiry}j`, color: "bg-orange-100 text-orange-700" };
    if (daysUntilExpiry <= 90) return { label: `${daysUntilExpiry}j`, color: "bg-yellow-100 text-yellow-700" };
    return { label: `${daysUntilExpiry}j`, color: "bg-green-100 text-green-700" };
  };

  const filteredInventory = inventory.filter((item: any) => {
    const matchesSearch =
      item.product?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.product?.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.batchNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLocation =
      filterLocation === "all" || item.locationId?.toString() === filterLocation;
    const matchesProduct =
      filterProduct === "all" || item.productId?.toString() === filterProduct;
    
    let matchesExpiry = true;
    if (filterExpiry !== "all" && item.expiryDate) {
      const daysUntilExpiry = Math.floor(
        (new Date(item.expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
      );
      if (filterExpiry === "expired") matchesExpiry = daysUntilExpiry < 0;
      else if (filterExpiry === "30") matchesExpiry = daysUntilExpiry >= 0 && daysUntilExpiry <= 30;
      else if (filterExpiry === "90") matchesExpiry = daysUntilExpiry > 30 && daysUntilExpiry <= 90;
      else if (filterExpiry === "safe") matchesExpiry = daysUntilExpiry > 90;
    }

    return matchesSearch && matchesLocation && matchesProduct && matchesExpiry;
  });

  const totalStock = inventory.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0);
  const lowStockCount = inventory.filter(
    (item: any) => item.quantity < (item.product?.reorderPoint || 10)
  ).length;
  const expiringCount = inventory.filter((item: any) => {
    if (!item.expiryDate) return false;
    const days = Math.floor(
      (new Date(item.expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );
    return days >= 0 && days <= 30;
  }).length;

  return (
    <div className="space-y-0">
      {/* Hero Section */}
      <div className="relative h-64 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: "url(/images/pharmacy-inventory-warehouse.jpg)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 to-slate-800/70" />
        <div className="relative h-full flex flex-col justify-center px-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
              <Warehouse className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white tracking-tight">
                Gestion d'Inventaire
              </h1>
              <p className="text-slate-300 text-lg mt-1">
                Suivi en temps réel des stocks multi-emplacements
              </p>
            </div>
          </div>
          <div className="flex gap-6 mt-4">
            <div className="flex items-center gap-2 text-white/90">
              <Package className="h-5 w-5" />
              <span className="font-medium">{totalStock} unités en stock</span>
            </div>
            <div className="flex items-center gap-2 text-orange-300">
              <AlertTriangle className="h-5 w-5" />
              <span className="font-medium">{lowStockCount} alertes stock faible</span>
            </div>
            <div className="flex items-center gap-2 text-yellow-300">
              <Calendar className="h-5 w-5" />
              <span className="font-medium">{expiringCount} expirent sous 30j</span>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-8 bg-slate-50 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <PageBanner imageSrc="/inventory-banner.jpg" alt="Inventory Management" />
          {/* Filters and Actions */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
              <div className="flex flex-col sm:flex-row gap-3 flex-1 w-full">
                <div className="relative flex-1 flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      placeholder="Rechercher produit, SKU ou lot..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 bg-slate-50 border-slate-200"
                    />
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setShowScanner(true)}
                    title="Scanner avec caméra"
                  >
                    <Camera className="h-4 w-4" />
                  </Button>
                </div>
                <Select value={filterLocation} onValueChange={setFilterLocation}>
                  <SelectTrigger className="w-full sm:w-[180px] bg-slate-50 border-slate-200">
                    <SelectValue placeholder="Emplacement" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les emplacements</SelectItem>
                    {locations.map((location: any) => (
                      <SelectItem key={location.id} value={location.id.toString()}>
                        {location.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={filterProduct} onValueChange={setFilterProduct}>
                  <SelectTrigger className="w-full sm:w-[180px] bg-slate-50 border-slate-200">
                    <SelectValue placeholder="Produit" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les produits</SelectItem>
                    {products.map((product: any) => (
                      <SelectItem key={product.product.id} value={product.product.id.toString()}>
                        {product.product.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={filterExpiry} onValueChange={setFilterExpiry}>
                  <SelectTrigger className="w-full sm:w-[180px] bg-slate-50 border-slate-200">
                    <SelectValue placeholder="Expiration" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les dates</SelectItem>
                    <SelectItem value="expired">Expirés</SelectItem>
                    <SelectItem value="30">Expire sous 30j</SelectItem>
                    <SelectItem value="90">Expire 30-90j</SelectItem>
                    <SelectItem value="safe">Plus de 90j</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Dialog open={isAdjustOpen} onOpenChange={setIsAdjustOpen}>
                <DialogTrigger asChild>
                  <Button
                    onClick={() => {
                      resetForm();
                      setIsAdjustOpen(true);
                    }}
                    className="bg-slate-900 hover:bg-slate-800 text-white shadow-md"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Ajuster Stock
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>Ajustement de stock</DialogTitle>
                    <DialogDescription>
                      Ajouter ou retirer du stock pour un produit
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSubmit}>
                    <div className="grid gap-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="productId">Produit *</Label>
                        <Select
                          value={formData.productId.toString()}
                          onValueChange={(value) =>
                            setFormData({ ...formData, productId: parseInt(value) })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionner un produit..." />
                          </SelectTrigger>
                          <SelectContent>
                            {products.map((product: any) => (
                              <SelectItem
                                key={product.product.id}
                                value={product.product.id.toString()}
                              >
                                {product.product.name} ({product.product.sku || "N/A"})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="locationId">Emplacement *</Label>
                        <Select
                          value={formData.locationId.toString()}
                          onValueChange={(value) =>
                            setFormData({ ...formData, locationId: parseInt(value) })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionner un emplacement..." />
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
                        <Label htmlFor="adjustmentType">Type d'ajustement *</Label>
                        <Select
                          value={formData.adjustmentType}
                          onValueChange={(value: "add" | "remove") =>
                            setFormData({ ...formData, adjustmentType: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="add">
                              <div className="flex items-center gap-2">
                                <Plus className="h-4 w-4" />
                                Ajouter au stock
                              </div>
                            </SelectItem>
                            <SelectItem value="remove">
                              <div className="flex items-center gap-2">
                                <Minus className="h-4 w-4" />
                                Retirer du stock
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="quantity">Quantité *</Label>
                        <Input
                          id="quantity"
                          type="number"
                          min="1"
                          value={formData.quantity}
                          onChange={(e) =>
                            setFormData({ ...formData, quantity: parseInt(e.target.value) })
                          }
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="batchNumber">Numéro de lot</Label>
                        <Input
                          id="batchNumber"
                          value={formData.batchNumber}
                          onChange={(e) =>
                            setFormData({ ...formData, batchNumber: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="expiryDate">Date d'expiration</Label>
                        <Input
                          id="expiryDate"
                          type="date"
                          value={formData.expiryDate}
                          onChange={(e) =>
                            setFormData({ ...formData, expiryDate: e.target.value })
                          }
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setIsAdjustOpen(false);
                          resetForm();
                        }}
                      >
                        Annuler
                      </Button>
                      <Button
                        type="submit"
                        disabled={adjustStockMutation.isPending}
                        className="bg-slate-900 hover:bg-slate-800"
                      >
                        Ajuster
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
                  <TableHead className="font-semibold text-slate-700">Produit</TableHead>
                  <TableHead className="font-semibold text-slate-700">SKU</TableHead>
                  <TableHead className="font-semibold text-slate-700">Emplacement</TableHead>
                  <TableHead className="font-semibold text-slate-700">Quantité</TableHead>
                  <TableHead className="font-semibold text-slate-700">Lot</TableHead>
                  <TableHead className="font-semibold text-slate-700">Expiration</TableHead>
                  <TableHead className="font-semibold text-slate-700">Statut</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-slate-500">
                      Chargement...
                    </TableCell>
                  </TableRow>
                ) : filteredInventory.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-slate-500">
                      Aucun inventaire trouvé
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredInventory.map((item: any) => {
                    const expiryStatus = getExpiryStatus(item.expiryDate);
                    const isLowStock = item.quantity < (item.product?.reorderPoint || 10);
                    return (
                      <TableRow key={item.id} className="hover:bg-slate-50">
                        <TableCell className="font-medium text-slate-900">
                          {item.product?.name || "-"}
                        </TableCell>
                        <TableCell className="font-mono text-sm text-slate-600">
                          {item.product?.sku || "-"}
                        </TableCell>
                        <TableCell className="text-slate-700">
                          {item.location?.name || "-"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-900">{item.quantity}</span>
                            {isLowStock && (
                              <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">
                                <AlertTriangle className="h-3 w-3 mr-1" />
                                Faible
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-sm text-slate-600">
                          {item.batchNumber || "-"}
                        </TableCell>
                        <TableCell className="text-slate-600">
                          {item.expiryDate
                            ? format(new Date(item.expiryDate), "dd/MM/yyyy")
                            : "-"}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={expiryStatus.color}>
                            {expiryStatus.label}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })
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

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
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Package, Tag, DollarSign, Camera, Scan } from "lucide-react";
import { toast } from "sonner";
import { BarcodeScanner, useBarcodeScanner } from "@/components/BarcodeScanner";
import { PageBanner } from "@/components/PageBanner";

type Product = {
  product: {
    id: number;
    name: string;
    sku: string | null;
    description: string | null;
    categoryId: number | null;
    supplierId: number | null;
    unitPrice: string;
    reorderPoint: number | null;
    createdAt: Date;
  };
  category: {
    id: number;
    name: string;
  } | null;
  supplier: {
    id: number;
    name: string;
  } | null;
};

type ProductFormData = {
  name: string;
  sku: string;
  description?: string;
  categoryId: number;
  supplierId: number;
  unitPrice: string;
  reorderPoint?: number;
};

export default function Products() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showScanner, setShowScanner] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterSupplier, setFilterSupplier] = useState<string>("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<ProductFormData>({
    name: "",
    sku: "",
    description: "",
    categoryId: 0,
    supplierId: 0,
    unitPrice: "",
    reorderPoint: 10,
  });

  const utils = trpc.useUtils();

  // Handle barcode scan
  const handleBarcodeScan = (barcode: string) => {
    setSearchTerm(barcode);
    toast.success(`Code-barres scanné: ${barcode}`);
  };

  // USB barcode scanner support
  useBarcodeScanner(handleBarcodeScan, !showScanner);
  const { data: products = [], isLoading } = trpc.products.list.useQuery();
  const { data: categories = [] } = trpc.productCategories.list.useQuery();
  const { data: suppliers = [] } = trpc.suppliers.list.useQuery();

  const createMutation = trpc.products.create.useMutation({
    onSuccess: () => {
      utils.products.list.invalidate();
      utils.dashboard.stats.invalidate();
      setIsDialogOpen(false);
      resetForm();
      toast.success("Produit créé avec succès");
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const updateMutation = trpc.products.update.useMutation({
    onSuccess: () => {
      utils.products.list.invalidate();
      setIsDialogOpen(false);
      setEditingProduct(null);
      resetForm();
      toast.success("Produit mis à jour avec succès");
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const resetForm = () => {
    setFormData({
      name: "",
      sku: "",
      description: "",
      categoryId: 0,
      supplierId: 0,
      unitPrice: "",
      reorderPoint: 10,
    });
    setEditingProduct(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      updateMutation.mutate({ id: editingProduct.product.id, ...formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.product.name,
      sku: product.product.sku || "",
      description: product.product.description || "",
      categoryId: product.product.categoryId || 0,
      supplierId: product.product.supplierId || 0,
      unitPrice: product.product.unitPrice,
      reorderPoint: product.product.reorderPoint || 10,
    });
    setIsDialogOpen(true);
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.product.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.product.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      filterCategory === "all" || product.product.categoryId?.toString() === filterCategory;
    const matchesSupplier =
      filterSupplier === "all" || product.product.supplierId?.toString() === filterSupplier;
    return matchesSearch && matchesCategory && matchesSupplier;
  });

  return (
    <div className="space-y-0">
      {/* Hero Section */}
      <div className="relative h-64 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: "url(/images/inventory-shelves.jpg)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 to-slate-800/70" />
        <div className="relative h-full flex flex-col justify-center px-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
              <Package className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white tracking-tight">
                Catalogue Produits
              </h1>
              <p className="text-slate-300 text-lg mt-1">
                Gestion complète de votre inventaire pharmaceutique
              </p>
            </div>
          </div>
          <div className="flex gap-6 mt-4">
            <div className="flex items-center gap-2 text-white/90">
              <Package className="h-5 w-5" />
              <span className="font-medium">{products.length} produits</span>
            </div>
            <div className="flex items-center gap-2 text-white/90">
              <Tag className="h-5 w-5" />
              <span className="font-medium">{categories.length} catégories</span>
            </div>
            <div className="flex items-center gap-2 text-white/90">
              <DollarSign className="h-5 w-5" />
              <span className="font-medium">{suppliers.length} fournisseurs</span>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-8 bg-slate-50 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <PageBanner imageSrc="/products-banner.jpg" alt="Products Management" />
          {/* Filters and Actions */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
              <div className="flex flex-col sm:flex-row gap-3 flex-1 w-full">
                <div className="relative flex-1 flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      placeholder="Rechercher par nom, SKU ou description..."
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
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger className="w-full sm:w-[200px] bg-slate-50 border-slate-200">
                    <SelectValue placeholder="Catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les catégories</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id.toString()}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={filterSupplier} onValueChange={setFilterSupplier}>
                  <SelectTrigger className="w-full sm:w-[200px] bg-slate-50 border-slate-200">
                    <SelectValue placeholder="Fournisseur" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les fournisseurs</SelectItem>
                    {suppliers.map((supplier) => (
                      <SelectItem key={supplier.id} value={supplier.id.toString()}>
                        {supplier.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-4">
                {searchTerm && (
                  <div className="text-sm text-slate-600">
                    <span className="font-medium">{filteredProducts.length}</span> résultat{filteredProducts.length !== 1 ? 's' : ''}
                  </div>
                )}
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    onClick={() => {
                      resetForm();
                      setIsDialogOpen(true);
                    }}
                    className="bg-slate-900 hover:bg-slate-800 text-white shadow-md"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Nouveau Produit
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[600px]">
                  <DialogHeader>
                    <DialogTitle>
                      {editingProduct ? "Modifier le produit" : "Nouveau produit"}
                    </DialogTitle>
                    <DialogDescription>
                      {editingProduct
                        ? "Modifiez les informations du produit"
                        : "Ajoutez un nouveau produit au catalogue"}
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSubmit}>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="name">Nom du produit *</Label>
                          <Input
                            id="name"
                            value={formData.name}
                            onChange={(e) =>
                              setFormData({ ...formData, name: e.target.value })
                            }
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="sku">SKU</Label>
                          <Input
                            id="sku"
                            value={formData.sku}
                            onChange={(e) =>
                              setFormData({ ...formData, sku: e.target.value })
                            }
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                          id="description"
                          value={formData.description}
                          onChange={(e) =>
                            setFormData({ ...formData, description: e.target.value })
                          }
                          rows={3}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="categoryId">Catégorie *</Label>
                          <Select
                            value={formData.categoryId.toString()}
                            onValueChange={(value) =>
                              setFormData({ ...formData, categoryId: parseInt(value) })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Sélectionner..." />
                            </SelectTrigger>
                            <SelectContent>
                              {categories.map((category) => (
                                <SelectItem key={category.id} value={category.id.toString()}>
                                  {category.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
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
                              {suppliers.map((supplier) => (
                                <SelectItem key={supplier.id} value={supplier.id.toString()}>
                                  {supplier.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="unitPrice">Prix unitaire (FC) *</Label>
                          <Input
                            id="unitPrice"
                            type="number"
                            step="0.01"
                            value={formData.unitPrice}
                            onChange={(e) =>
                              setFormData({ ...formData, unitPrice: e.target.value })
                            }
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="reorderPoint">Point de réapprovisionnement</Label>
                          <Input
                            id="reorderPoint"
                            type="number"
                            value={formData.reorderPoint}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                reorderPoint: parseInt(e.target.value),
                              })
                            }
                          />
                        </div>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setIsDialogOpen(false);
                          resetForm();
                        }}
                      >
                        Annuler
                      </Button>
                      <Button
                        type="submit"
                        disabled={createMutation.isPending || updateMutation.isPending}
                        className="bg-slate-900 hover:bg-slate-800"
                      >
                        {editingProduct ? "Mettre à jour" : "Créer"}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="font-semibold text-slate-700">SKU</TableHead>
                  <TableHead className="font-semibold text-slate-700">Nom</TableHead>
                  <TableHead className="font-semibold text-slate-700">Catégorie</TableHead>
                  <TableHead className="font-semibold text-slate-700">Fournisseur</TableHead>
                  <TableHead className="font-semibold text-slate-700">Prix unitaire</TableHead>
                  <TableHead className="font-semibold text-slate-700">Point de réappro.</TableHead>
                  <TableHead className="font-semibold text-slate-700 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-slate-500">
                      Chargement...
                    </TableCell>
                  </TableRow>
                ) : filteredProducts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-slate-500">
                      Aucun produit trouvé
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredProducts.map((product) => (
                    <TableRow key={product.product.id} className="hover:bg-slate-50">
                      <TableCell className="font-mono text-sm text-slate-600">
                        {product.product.sku || "-"}
                      </TableCell>
                      <TableCell className="font-medium text-slate-900">
                        {product.product.name}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className="bg-blue-50 text-blue-700 border-blue-200"
                        >
                          {product.category?.name || "-"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className="bg-green-50 text-green-700 border-green-200"
                        >
                          {product.supplier?.name || "-"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-slate-900 font-medium">
                        {parseFloat(product.product.unitPrice).toLocaleString("fr-FR")} FC
                      </TableCell>
                      <TableCell className="text-slate-600">
                        {product.product.reorderPoint || "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(product)}
                          className="text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                        >
                          Modifier
                        </Button>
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

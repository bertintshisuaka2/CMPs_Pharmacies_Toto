import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { 
  Plus, 
  ArrowRightLeft, 
  MapPin, 
  Package, 
  Trash2,
  CheckCircle,
  XCircle,
  Truck,
  Clock,
  Eye,
  TrendingUp
} from "lucide-react";
import { format } from "date-fns";
import { PageBanner } from "@/components/PageBanner";

type TransferItem = {
  productId: number;
  inventoryId: number;
  quantity: number;
};

type TransferFormData = {
  transferNumber: string;
  fromLocationId: number;
  toLocationId: number;
  notes: string;
  items: TransferItem[];
};

const STATUS_COLORS = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  approved: "bg-blue-100 text-blue-800 border-blue-200",
  in_transit: "bg-purple-100 text-purple-800 border-purple-200",
  completed: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
};

const STATUS_LABELS = {
  pending: "En attente",
  approved: "Approuvé",
  in_transit: "En transit",
  completed: "Terminé",
  cancelled: "Annulé",
};

const STATUS_ICONS = {
  pending: Clock,
  approved: CheckCircle,
  in_transit: Truck,
  completed: Package,
  cancelled: XCircle,
};

export default function StockTransfers() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [viewingTransfer, setViewingTransfer] = useState<any>(null);
  const [formData, setFormData] = useState<TransferFormData>({
    transferNumber: `TR-${Date.now()}`,
    fromLocationId: 0,
    toLocationId: 0,
    notes: "",
    items: [],
  });
  const [currentItem, setCurrentItem] = useState<TransferItem>({
    productId: 0,
    inventoryId: 0,
    quantity: 1,
  });
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterLocation, setFilterLocation] = useState<string>("all");

  const utils = trpc.useUtils();
  const { data: transfers = [], isLoading } = trpc.stockTransfers.list.useQuery();
  const { data: locations = [] } = trpc.locations.list.useQuery();
  const { data: inventory = [] } = trpc.inventory.list.useQuery();

  const createMutation = trpc.stockTransfers.create.useMutation({
    onSuccess: () => {
      utils.stockTransfers.list.invalidate();
      setIsDialogOpen(false);
      resetForm();
      toast.success("Transfert créé avec succès");
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const updateStatusMutation = trpc.stockTransfers.updateStatus.useMutation({
    onSuccess: () => {
      utils.stockTransfers.list.invalidate();
      utils.inventory.list.invalidate();
      setViewingTransfer(null);
      toast.success("Statut mis à jour avec succès");
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const resetForm = () => {
    setFormData({
      transferNumber: `TR-${Date.now()}`,
      fromLocationId: 0,
      toLocationId: 0,
      notes: "",
      items: [],
    });
    setCurrentItem({
      productId: 0,
      inventoryId: 0,
      quantity: 1,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.items.length === 0) {
      toast.error("Veuillez ajouter au moins un produit");
      return;
    }
    if (formData.fromLocationId === formData.toLocationId) {
      toast.error("Les emplacements source et destination doivent être différents");
      return;
    }
    createMutation.mutate(formData);
  };

  const handleAddItem = () => {
    if (currentItem.productId === 0) {
      toast.error("Veuillez sélectionner un produit");
      return;
    }
    if (currentItem.inventoryId === 0) {
      toast.error("Aucun stock disponible pour ce produit");
      return;
    }
    setFormData({
      ...formData,
      items: [...formData.items, currentItem],
    });
    setCurrentItem({
      productId: 0,
      inventoryId: 0,
      quantity: 1,
    });
  };

  const handleRemoveItem = (index: number) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    });
  };

  const handleProductChange = (productId: number) => {
    const stock = inventory.find(
      (item: any) =>
        item.inventory?.productId === productId &&
        item.inventory?.locationId === formData.fromLocationId
    );
    if (stock) {
      setCurrentItem({
        productId,
        inventoryId: stock.inventory.id,
        quantity: 1,
      });
    } else {
      setCurrentItem({
        productId,
        inventoryId: 0,
        quantity: 1,
      });
    }
  };

  const getAvailableStock = (productId: number) => {
    const stock = inventory.find(
      (item: any) =>
        item.inventory?.productId === productId &&
        item.inventory?.locationId === formData.fromLocationId
    );
    return stock?.inventory?.quantity || 0;
  };

  const handleStatusUpdate = (id: number, status: "pending" | "approved" | "in_transit" | "completed" | "cancelled") => {
    updateStatusMutation.mutate({ id, status });
  };

  const filteredTransfers = transfers.filter((transfer: any) => {
    const matchesStatus = filterStatus === "all" || transfer.transfer.status === filterStatus;
    const matchesLocation =
      filterLocation === "all" ||
      transfer.transfer.fromLocationId === parseInt(filterLocation) ||
      transfer.transfer.toLocationId === parseInt(filterLocation);
    return matchesStatus && matchesLocation;
  });

  const pendingTransfers = transfers.filter((t: any) => t.transfer.status === "pending").length;
  const inTransitTransfers = transfers.filter((t: any) => t.transfer.status === "in_transit").length;
  const completedTransfers = transfers.filter((t: any) => t.transfer.status === "completed").length;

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
              <ArrowRightLeft className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white tracking-tight">
                Transferts de Stock
              </h1>
              <p className="text-slate-300 text-lg mt-1">
                Mouvements inter-pharmacies et logistique
              </p>
            </div>
          </div>
          <div className="flex gap-6 mt-4">
            <div className="flex items-center gap-2 text-white/90">
              <Package className="h-5 w-5" />
              <span className="font-medium">{transfers.length} transferts totaux</span>
            </div>
            <div className="flex items-center gap-2 text-yellow-300">
              <Clock className="h-5 w-5" />
              <span className="font-medium">{pendingTransfers} en attente</span>
            </div>
            <div className="flex items-center gap-2 text-purple-300">
              <Truck className="h-5 w-5" />
              <span className="font-medium">{inTransitTransfers} en transit</span>
            </div>
            <div className="flex items-center gap-2 text-green-300">
              <CheckCircle className="h-5 w-5" />
              <span className="font-medium">{completedTransfers} terminés</span>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-8 bg-slate-50 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <PageBanner imageSrc="/stock-transfers-banner.jpg" alt="Stock Transfers Management" />
          {/* Filters and Actions */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
              <div className="flex-1 flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="sm:w-48">
                    <SelectValue placeholder="Statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les statuts</SelectItem>
                    <SelectItem value="pending">En attente</SelectItem>
                    <SelectItem value="approved">Approuvé</SelectItem>
                    <SelectItem value="in_transit">En transit</SelectItem>
                    <SelectItem value="completed">Terminé</SelectItem>
                    <SelectItem value="cancelled">Annulé</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterLocation} onValueChange={setFilterLocation}>
                  <SelectTrigger className="sm:w-48">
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
              </div>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <Button
                  onClick={() => {
                    resetForm();
                    setIsDialogOpen(true);
                  }}
                  className="bg-slate-900 hover:bg-slate-800 text-white shadow-md whitespace-nowrap"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nouveau Transfert
                </Button>
                <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Nouveau transfert de stock</DialogTitle>
                    <DialogDescription>
                      Transférer des produits entre pharmacies
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSubmit}>
                    <div className="grid gap-4 py-4">
                      {/* Transfer Info */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="fromLocationId">Emplacement source *</Label>
                          <Select
                            value={formData.fromLocationId.toString()}
                            onValueChange={(value) =>
                              setFormData({ ...formData, fromLocationId: parseInt(value), items: [] })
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
                          <Label htmlFor="toLocationId">Emplacement destination *</Label>
                          <Select
                            value={formData.toLocationId.toString()}
                            onValueChange={(value) =>
                              setFormData({ ...formData, toLocationId: parseInt(value) })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Sélectionner..." />
                            </SelectTrigger>
                            <SelectContent>
                              {locations.map((location: any) => (
                                <SelectItem
                                  key={location.id}
                                  value={location.id.toString()}
                                  disabled={location.id === formData.fromLocationId}
                                >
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
                      {formData.fromLocationId > 0 && (
                        <div className="border-t pt-4">
                          <h3 className="font-semibold text-slate-900 mb-3">Ajouter des produits</h3>
                          <div className="grid grid-cols-12 gap-3 items-end">
                            <div className="col-span-7 space-y-2">
                              <Label htmlFor="productId">Produit</Label>
                              <Select
                                value={currentItem.productId.toString()}
                                onValueChange={(value) => handleProductChange(parseInt(value))}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Sélectionner..." />
                                </SelectTrigger>
                                <SelectContent>
                                  {inventory
                                    .filter(
                                      (item: any) =>
                                        item.inventory?.locationId === formData.fromLocationId &&
                                        item.inventory?.quantity > 0
                                    )
                                    .map((item: any) => (
                                      <SelectItem
                                        key={item.inventory.id}
                                        value={item.product?.id.toString()}
                                      >
                                        {item.product?.name} (Stock: {item.inventory?.quantity})
                                      </SelectItem>
                                    ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="col-span-3 space-y-2">
                              <Label htmlFor="quantity">Quantité</Label>
                              <Input
                                id="quantity"
                                type="number"
                                min="1"
                                max={getAvailableStock(currentItem.productId)}
                                value={currentItem.quantity}
                                onChange={(e) =>
                                  setCurrentItem({
                                    ...currentItem,
                                    quantity: parseInt(e.target.value),
                                  })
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
                      )}

                      {/* Items List */}
                      {formData.items.length > 0 && (
                        <div className="border rounded-lg p-4 bg-slate-50">
                          <h3 className="font-semibold text-slate-900 mb-3">
                            Produits à transférer ({formData.items.length})
                          </h3>
                          <div className="space-y-2">
                            {formData.items.map((item, index) => {
                              const inventoryItem = inventory.find(
                                (i: any) => i.inventory?.id === item.inventoryId
                              );
                              return (
                                <div
                                  key={index}
                                  className="flex items-center justify-between bg-white p-3 rounded-lg border"
                                >
                                  <div className="flex-1">
                                    <p className="font-medium text-slate-900">
                                      {inventoryItem?.product?.name}
                                    </p>
                                    <p className="text-sm text-slate-600">
                                      Quantité: {item.quantity}
                                    </p>
                                  </div>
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
                              );
                            })}
                          </div>
                        </div>
                      )}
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
                        disabled={createMutation.isPending}
                        className="bg-slate-900 hover:bg-slate-800"
                      >
                        Créer le transfert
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
                  <TableHead className="font-semibold text-slate-700">N° Transfert</TableHead>
                  <TableHead className="font-semibold text-slate-700">Date</TableHead>
                  <TableHead className="font-semibold text-slate-700">De</TableHead>
                  <TableHead className="font-semibold text-slate-700">Vers</TableHead>
                  <TableHead className="font-semibold text-slate-700">Produits</TableHead>
                  <TableHead className="font-semibold text-slate-700">Statut</TableHead>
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
                ) : filteredTransfers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-slate-500">
                      Aucun transfert trouvé
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTransfers.map((transfer: any) => {
                    const StatusIcon = STATUS_ICONS[transfer.transfer.status as keyof typeof STATUS_ICONS];
                    return (
                      <TableRow key={transfer.transfer.id} className="hover:bg-slate-50">
                        <TableCell className="font-mono text-sm text-slate-600">
                          {transfer.transfer.transferNumber}
                        </TableCell>
                        <TableCell className="text-slate-700">
                          {format(new Date(transfer.transfer.createdAt), "dd/MM/yyyy")}
                        </TableCell>
                        <TableCell className="text-slate-700">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-slate-400" />
                            {transfer.fromLocation?.name || "-"}
                          </div>
                        </TableCell>
                        <TableCell className="text-slate-700">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-slate-400" />
                            {transfer.toLocation?.name || "-"}
                          </div>
                        </TableCell>
                        <TableCell className="text-slate-700">
                          {transfer.items?.length || 0} produit(s)
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={STATUS_COLORS[transfer.transfer.status as keyof typeof STATUS_COLORS]}
                          >
                            <StatusIcon className="h-3 w-3 mr-1" />
                            {STATUS_LABELS[transfer.transfer.status as keyof typeof STATUS_LABELS]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setViewingTransfer(transfer)}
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
          <Dialog open={!!viewingTransfer} onOpenChange={() => setViewingTransfer(null)}>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>Détails du transfert</DialogTitle>
                <DialogDescription>
                  {viewingTransfer?.transfer.transferNumber}
                </DialogDescription>
              </DialogHeader>
              {viewingTransfer && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-slate-600">De</p>
                      <p className="font-medium text-slate-900">{viewingTransfer.fromLocation?.name}</p>
                    </div>
                    <div>
                      <p className="text-slate-600">Vers</p>
                      <p className="font-medium text-slate-900">{viewingTransfer.toLocation?.name}</p>
                    </div>
                    <div>
                      <p className="text-slate-600">Date de création</p>
                      <p className="font-medium text-slate-900">
                        {format(new Date(viewingTransfer.transfer.createdAt), "dd/MM/yyyy")}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-600">Statut</p>
                      <Badge
                        variant="outline"
                        className={STATUS_COLORS[viewingTransfer.transfer.status as keyof typeof STATUS_COLORS]}
                      >
                        {STATUS_LABELS[viewingTransfer.transfer.status as keyof typeof STATUS_LABELS]}
                      </Badge>
                    </div>
                  </div>
                  {viewingTransfer.transfer.notes && (
                    <div>
                      <p className="text-slate-600 text-sm">Notes</p>
                      <p className="text-slate-900">{viewingTransfer.transfer.notes}</p>
                    </div>
                  )}
                  <div className="border-t pt-4">
                    <h3 className="font-semibold text-slate-900 mb-3">Produits transférés</h3>
                    <div className="space-y-2">
                      {viewingTransfer.items?.map((item: any, index: number) => (
                        <div key={index} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                          <div>
                            <p className="font-medium text-slate-900">{item.product?.name}</p>
                            <p className="text-sm text-slate-600">Quantité: {item.quantity}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  {viewingTransfer.transfer.status !== "completed" && viewingTransfer.transfer.status !== "cancelled" && (
                    <div className="border-t pt-4 flex gap-2">
                      {viewingTransfer.transfer.status === "pending" && (
                        <Button
                          onClick={() => handleStatusUpdate(viewingTransfer.transfer.id, "approved")}
                          className="flex-1 bg-blue-600 hover:bg-blue-700"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Approuver
                        </Button>
                      )}
                      {viewingTransfer.transfer.status === "approved" && (
                        <Button
                          onClick={() => handleStatusUpdate(viewingTransfer.transfer.id, "in_transit")}
                          className="flex-1 bg-purple-600 hover:bg-purple-700"
                        >
                          <Truck className="h-4 w-4 mr-2" />
                          En transit
                        </Button>
                      )}
                      {viewingTransfer.transfer.status === "in_transit" && (
                        <Button
                          onClick={() => handleStatusUpdate(viewingTransfer.transfer.id, "completed")}
                          className="flex-1 bg-green-600 hover:bg-green-700"
                        >
                          <Package className="h-4 w-4 mr-2" />
                          Marquer comme terminé
                        </Button>
                      )}
                      <Button
                        onClick={() => handleStatusUpdate(viewingTransfer.transfer.id, "cancelled")}
                        variant="destructive"
                        className="flex-1"
                      >
                        <XCircle className="h-4 w-4 mr-2" />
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

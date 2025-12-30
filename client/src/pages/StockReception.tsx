import { useState } from 'react';
import { Plus, Package, CheckCircle, Clock, XCircle, Eye, Barcode } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { BarcodeScanner } from '@/components/BarcodeScanner';
import { useBarcodeScanner } from '@/hooks/useBarcodeScanner';
import { ScanHistory } from '@/components/ScanHistory';
import { validateBarcode } from '@/lib/barcodeValidator';
import { loadScannerSettings, provideScanFeedback } from '@/lib/scannerSettings';
import { addToScanHistory } from '@/lib/scanHistory';
import { PageBanner } from "@/components/PageBanner";

export default function StockReception() {
  const utils = trpc.useUtils();

  // Fetch data
  const { data: receipts = [], isLoading } = trpc.stockReception.list.useQuery();
  const { data: suppliers = [] } = trpc.suppliers.list.useQuery();
  const { data: locations = [] } = trpc.locations.list.useQuery();
  const { data: products = [] } = trpc.products.list.useQuery();

  // Dialog states
  const [createOpen, setCreateOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<number | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);

  // Form state
  const [supplierId, setSupplierId] = useState<number>(0);
  const [locationId, setLocationId] = useState<number>(0);
  const [expectedDate, setExpectedDate] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<Array<{
    productId: number;
    quantity: number;
    unitCost: string;
    batchNumber: string;
    expiryDate: string;
  }>>([]);

  // Current item being added
  const [currentProductId, setCurrentProductId] = useState<number>(0);
  const [currentQuantity, setCurrentQuantity] = useState<number>(1);
  const [currentUnitCost, setCurrentUnitCost] = useState<string>('0');
  const [currentBatch, setCurrentBatch] = useState('');
  const [currentExpiry, setCurrentExpiry] = useState('');

  // Mutations
  const createMutation = trpc.stockReception.create.useMutation({
    onSuccess: () => {
      toast.success('Réception de stock créée avec succès');
      utils.stockReception.list.invalidate();
      setCreateOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });

  const updateStatusMutation = trpc.stockReception.updateStatus.useMutation({
    onSuccess: () => {
      toast.success('Statut mis à jour avec succès');
      utils.stockReception.list.invalidate();
      utils.inventory.list.invalidate();
      setDetailOpen(false);
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });

  const resetForm = () => {
    setSupplierId(0);
    setLocationId(0);
    setExpectedDate('');
    setNotes('');
    setItems([]);
    setCurrentProductId(0);
    setCurrentQuantity(1);
    setCurrentUnitCost('0');
    setCurrentBatch('');
    setCurrentExpiry('');
  };

  const handleAddItem = () => {
    if (currentProductId === 0) {
      toast.error('Veuillez sélectionner un produit');
      return;
    }
    if (currentQuantity <= 0) {
      toast.error('La quantité doit être supérieure à 0');
      return;
    }
    if (!currentBatch) {
      toast.error('Veuillez entrer un numéro de lot');
      return;
    }
    if (!currentExpiry) {
      toast.error('Veuillez entrer une date d\'expiration');
      return;
    }

    setItems([...items, {
      productId: currentProductId,
      quantity: currentQuantity,
      unitCost: currentUnitCost,
      batchNumber: currentBatch,
      expiryDate: currentExpiry,
    }]);

    // Reset current item
    setCurrentProductId(0);
    setCurrentQuantity(1);
    setCurrentUnitCost('0');
    setCurrentBatch('');
    setCurrentExpiry('');
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleCreate = () => {
    if (supplierId === 0 || locationId === 0 || items.length === 0) {
      toast.error('Veuillez remplir tous les champs requis et ajouter au moins un article');
      return;
    }

    // Calculate total amount
    const totalAmount = items.reduce((sum, item) => sum + (item.quantity * parseFloat(item.unitCost)), 0).toFixed(2);
    const supplier = suppliers.find(s => s.id === supplierId);

    createMutation.mutate({
      receiptNumber: `REC-${Date.now()}`,
      locationId,
      supplierName: supplier?.name,
      receiptDate: expectedDate ? new Date(expectedDate) : new Date(),
      totalAmount,
      notes,
      userId: 1,
      items: items.map(item => ({
        ...item,
        expiryDate: item.expiryDate ? new Date(item.expiryDate) : undefined,
      })),
    });
  };

  const handleUpdateStatus = (receiptId: number, status: 'pending' | 'received' | 'cancelled') => {
    updateStatusMutation.mutate({ receiptId, status });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800"><Clock className="w-3 h-3 mr-1" />En attente</Badge>;
      case 'received':
        return <Badge variant="outline" className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Reçu</Badge>;
      case 'cancelled':
        return <Badge variant="outline" className="bg-red-100 text-red-800"><XCircle className="w-3 h-3 mr-1" />Annulé</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // Common scan handler with validation
  const handleScan = (barcode: string) => {
    const settings = loadScannerSettings();
    
    // Validate barcode format
    if (settings.validateFormat) {
      const validation = validateBarcode(barcode);
      if (!validation.isValid || !settings.acceptedFormats.includes(validation.format)) {
        toast.error(`Format invalide: ${validation.message}`);
        return;
      }
    }
    
    // Find product by SKU
    const found = products.find(p => p.product.sku === barcode || p.product.name.includes(barcode));
    
    if (found) {
      setCurrentProductId(found.product.id);
      
      // Add to scan history
      const validation = validateBarcode(barcode);
      addToScanHistory({
        barcode,
        format: validation.format,
        productName: found.product.name,
        productId: found.product.id,
      });
      
      // Provide feedback
      provideScanFeedback(settings);
      toast.success(`Produit scanné: ${found.product.name} (${found.product.sku})`);
    } else {
      toast.error(`Produit non trouvé: ${barcode}`);
    }
  };

  // USB barcode scanner integration
  useBarcodeScanner((barcode: string) => {
    if (createOpen) {
      handleScan(barcode);
    }
  });

  // Camera scanner handler
  const handleCameraScan = (barcode: string) => {
    handleScan(barcode);
    setScannerOpen(false);
  };
  
  // Handle scan history selection
  const handleHistorySelect = (item: any) => {
    if (item.productId) {
      setCurrentProductId(item.productId);
      toast.success(`Produit sélectionné: ${item.productName}`);
    }
  };

  const selectedReceiptData = receipts.find(r => r.receipt.id === selectedReceipt);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative h-64 bg-gradient-to-r from-slate-700 to-slate-600 overflow-hidden">
        <img
          src="/images/warehouse-stock.jpg"
          alt="Réception de stock"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="relative h-full flex flex-col justify-center items-center text-white px-4">
          <Package className="w-16 h-16 mb-4" />
          <h1 className="text-4xl font-bold mb-2">Réception de Stock</h1>
          <p className="text-xl text-slate-200">Enregistrez les livraisons de marchandises avec scan de codes-barres</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto py-8">
        <PageBanner imageSrc="/stock-reception-banner.jpg" alt="Stock Reception Management" />
        {/* Header Actions */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Réceptions de Stock</h2>
            <p className="text-slate-600">Gérez les réceptions de marchandises des fournisseurs</p>
          </div>
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Nouvelle Réception
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Nouvelle Réception de Stock</DialogTitle>
                <DialogDescription>
                  Enregistrez une nouvelle réception de marchandises
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {/* Supplier and Location */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Fournisseur *</Label>
                    <Select value={supplierId.toString()} onValueChange={(v) => setSupplierId(parseInt(v))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un fournisseur" />
                      </SelectTrigger>
                      <SelectContent>
                        {suppliers.map(supplier => (
                          <SelectItem key={supplier.id} value={supplier.id.toString()}>
                            {supplier.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Emplacement *</Label>
                    <Select value={locationId.toString()} onValueChange={(v) => setLocationId(parseInt(v))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un emplacement" />
                      </SelectTrigger>
                      <SelectContent>
                        {locations.map(location => (
                          <SelectItem key={location.id} value={location.id.toString()}>
                            {location.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Expected Date and Notes */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Date de livraison prévue</Label>
                    <Input
                      type="date"
                      value={expectedDate}
                      onChange={(e) => setExpectedDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Notes</Label>
                    <Input
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Notes optionnelles"
                    />
                  </div>
                </div>

                {/* Add Items Section */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Ajouter des Articles</CardTitle>
                    <CardDescription>Scannez ou sélectionnez des produits</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Product Selection with Barcode Scanner */}
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <Label>Produit *</Label>
                        <Select value={currentProductId.toString()} onValueChange={(v) => setCurrentProductId(parseInt(v))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionner ou scanner un produit" />
                          </SelectTrigger>
                          <SelectContent>
                            {products.map(({ product }) => (
                              <SelectItem key={product.id} value={product.id.toString()}>
                                {product.name} ({product.sku})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex items-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setScannerOpen(true)}
                        >
                          <Barcode className="w-4 h-4 mr-2" />
                          Scanner
                        </Button>
                      </div>
                    </div>
                    
                    {/* Scan History */}
                    <ScanHistory onSelectScan={handleHistorySelect} />

                    {/* Quantity, Batch, Expiry */}
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <Label>Quantité *</Label>
                        <Input
                          type="number"
                          min="1"
                          value={currentQuantity}
                          onChange={(e) => setCurrentQuantity(parseInt(e.target.value) || 1)}
                        />
                      </div>
                      <div>
                        <Label>Numéro de lot *</Label>
                        <Input
                          value={currentBatch}
                          onChange={(e) => setCurrentBatch(e.target.value)}
                          placeholder="LOT-12345"
                        />
                      </div>
                      <div>
                        <Label>Date d'expiration *</Label>
                        <Input
                          type="date"
                          value={currentExpiry}
                          onChange={(e) => setCurrentExpiry(e.target.value)}
                        />
                      </div>
                    </div>

                    <Button type="button" onClick={handleAddItem} variant="outline" className="w-full">
                      <Plus className="w-4 h-4 mr-2" />
                      Ajouter l'article
                    </Button>
                  </CardContent>
                </Card>

                {/* Items List */}
                {items.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Articles à recevoir ({items.length})</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Produit</TableHead>
                            <TableHead>Quantité</TableHead>
                            <TableHead>Lot</TableHead>
                            <TableHead>Expiration</TableHead>
                            <TableHead></TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {items.map((item, index) => {
                            const product = products.find(p => p.product.id === item.productId)?.product;
                            return (
                              <TableRow key={index}>
                                <TableCell>{product?.name}</TableCell>
                                <TableCell>{item.quantity}</TableCell>
                                <TableCell className="font-mono text-sm">{item.batchNumber}</TableCell>
                                <TableCell>{format(new Date(item.expiryDate), 'dd/MM/yyyy')}</TableCell>
                                <TableCell>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleRemoveItem(index)}
                                  >
                                    <XCircle className="w-4 h-4 text-red-600" />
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

                {/* Submit Button */}
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setCreateOpen(false)}>
                    Annuler
                  </Button>
                  <Button onClick={handleCreate} disabled={createMutation.isPending}>
                    {createMutation.isPending ? 'Création...' : 'Créer la réception'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Receipts Table */}
        <Card>
          <CardHeader>
            <CardTitle>Historique des réceptions ({receipts.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-slate-500">Chargement...</div>
            ) : receipts.length === 0 ? (
              <div className="text-center py-8 text-slate-500">Aucune réception enregistrée</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Numéro</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Fournisseur</TableHead>
                    <TableHead>Emplacement</TableHead>
                    <TableHead>Articles</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {receipts.map(({ receipt, supplier, location, itemCount }) => (
                    <TableRow key={receipt.id}>
                      <TableCell className="font-mono">{receipt.receiptNumber}</TableCell>
                      <TableCell>{format(new Date(receipt.receiptDate), 'dd/MM/yyyy')}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-green-100 text-green-800">
                          {supplier?.name || 'N/A'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-blue-100 text-blue-800">
                          {location?.name || 'N/A'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{itemCount} articles</Badge>
                      </TableCell>
                      <TableCell>{getStatusBadge(receipt.status)}</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedReceipt(receipt.id);
                            setDetailOpen(true);
                          }}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Détails de la réception</DialogTitle>
          </DialogHeader>
          {selectedReceiptData && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-slate-600">Numéro</Label>
                  <p className="font-mono font-semibold">{selectedReceiptData.receipt.receiptNumber}</p>
                </div>
                <div>
                  <Label className="text-slate-600">Date</Label>
                  <p>{format(new Date(selectedReceiptData.receipt.receiptDate), 'dd/MM/yyyy')}</p>
                </div>
                <div>
                  <Label className="text-slate-600">Fournisseur</Label>
                  <p>{selectedReceiptData.supplier?.name}</p>
                </div>
                <div>
                  <Label className="text-slate-600">Emplacement</Label>
                  <p>{selectedReceiptData.location?.name}</p>
                </div>
                <div>
                  <Label className="text-slate-600">Statut</Label>
                  <div className="mt-1">{getStatusBadge(selectedReceiptData.receipt.status)}</div>
                </div>
              </div>

              {selectedReceiptData.receipt.notes && (
                <div>
                  <Label className="text-slate-600">Notes</Label>
                  <p className="text-sm">{selectedReceiptData.receipt.notes}</p>
                </div>
              )}

              {/* Action Buttons */}
              {selectedReceiptData.receipt.status === 'pending' && (
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleUpdateStatus(selectedReceiptData.receipt.id, 'received')}
                    disabled={updateStatusMutation.isPending}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Marquer comme reçu
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => handleUpdateStatus(selectedReceiptData.receipt.id, 'cancelled')}
                    disabled={updateStatusMutation.isPending}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Annuler
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Barcode Scanner Dialog */}
      <BarcodeScanner
        open={scannerOpen}
        onOpenChange={setScannerOpen}
        onScan={handleCameraScan}
      />
    </div>
  );
}

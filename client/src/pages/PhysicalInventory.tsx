import { useState } from 'react';
import { Plus, ClipboardList, CheckCircle, AlertTriangle, Eye, Barcode, Play, Square } from 'lucide-react';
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
import { PageBanner } from "@/components/PageBanner";

export default function PhysicalInventory() {
  const utils = trpc.useUtils();

  // Fetch data
  const { data: sessions = [], isLoading } = trpc.inventorySessions.list.useQuery();
  const { data: locations = [] } = trpc.locations.list.useQuery();
  const { data: products = [] } = trpc.products.list.useQuery();

  // Dialog states
  const [createOpen, setCreateOpen] = useState(false);
  const [countOpen, setCountOpen] = useState(false);
  const [varianceOpen, setVarianceOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState<number | null>(null);

  // Form state
  const [sessionNumber, setSessionNumber] = useState('');
  const [locationId, setLocationId] = useState<number>(0);
  const [notes, setNotes] = useState('');

  // Counting state
  const [counts, setCounts] = useState<Record<number, number>>({});
  const [currentProductId, setCurrentProductId] = useState<number>(0);
  const [currentCount, setCurrentCount] = useState<number>(0);

  // Mutations
  const createMutation = trpc.inventorySessions.create.useMutation({
    onSuccess: () => {
      toast.success('Session d\'inventaire créée avec succès');
      utils.inventorySessions.list.invalidate();
      setCreateOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });

  const updateStatusMutation = trpc.inventorySessions.updateStatus.useMutation({
    onSuccess: () => {
      toast.success('Statut mis à jour avec succès');
      utils.inventorySessions.list.invalidate();
      setCountOpen(false);
      setVarianceOpen(false);
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });

  const recordCountMutation = trpc.inventorySessions.recordCount.useMutation({
    onSuccess: () => {
      toast.success('Comptage enregistré');
      utils.inventorySessions.getById.invalidate();
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });

  const resetForm = () => {
    setSessionNumber('');
    setLocationId(0);
    setNotes('');
  };

  const handleCreate = () => {
    if (!sessionNumber || locationId === 0) {
      toast.error('Veuillez remplir tous les champs requis');
      return;
    }

    createMutation.mutate({
      sessionNumber,
      locationId,
      sessionDate: new Date(),
      userId: 1,
      notes,
    });
  };

  const handleStartCounting = (sessionId: number) => {
    setSelectedSession(sessionId);
    setCounts({});
    setCountOpen(true);
  };

  const handleRecordCount = () => {
    if (currentProductId === 0) {
      toast.error('Veuillez sélectionner un produit');
      return;
    }

    setCounts({
      ...counts,
      [currentProductId]: currentCount,
    });

    if (selectedSession) {
      recordCountMutation.mutate({
        sessionId: selectedSession,
        productId: currentProductId,
        physicalCount: currentCount,
      });
    }

    // Reset for next product
    setCurrentProductId(0);
    setCurrentCount(0);
  };

  const handleCompleteSession = (sessionId: number) => {
    updateStatusMutation.mutate({
      sessionId,
      status: 'completed',
    });
  };

  const handleViewVariance = (sessionId: number) => {
    setSelectedSession(sessionId);
    setVarianceOpen(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'in_progress':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800"><Play className="w-3 h-3 mr-1" />En cours</Badge>;
      case 'completed':
        return <Badge variant="outline" className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Terminé</Badge>;
      case 'cancelled':
        return <Badge variant="outline" className="bg-red-100 text-red-800"><Square className="w-3 h-3 mr-1" />Annulé</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // USB barcode scanner integration
  useBarcodeScanner((barcode: string) => {
    if (countOpen) {
      // Find product by SKU
      const found = products.find(p => p.product.sku === barcode || p.product.name.includes(barcode));
      if (found) {
        setCurrentProductId(found.product.id);
        toast.success(`Produit scanné: ${found.product.name} (${found.product.sku})`);
      } else {
        toast.error(`Produit non trouvé: ${barcode}`);
      }
    }
  });

  // Camera scanner handler
  const handleCameraScan = (barcode: string) => {
    const found = products.find(p => p.product.sku === barcode || p.product.name.includes(barcode));
    if (found) {
      setCurrentProductId(found.product.id);
      toast.success(`Produit scanné: ${found.product.name} (${found.product.sku})`);
    } else {
      toast.error(`Produit non trouvé: ${barcode}`);
    }
    setScannerOpen(false);
  };

  // Get session data for variance view
  const { data: sessionData } = trpc.inventorySessions.getById.useQuery(
    { id: selectedSession! },
    { enabled: !!selectedSession && varianceOpen }
  );

  const selectedSessionInfo = sessions.find(s => s.session.id === selectedSession);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative h-64 bg-gradient-to-r from-indigo-700 to-indigo-600 overflow-hidden">
        <img
          src="/images/inventory-count.jpg"
          alt="Inventaire physique"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="relative h-full flex flex-col justify-center items-center text-white px-4">
          <ClipboardList className="w-16 h-16 mb-4" />
          <h1 className="text-4xl font-bold mb-2">Inventaire Physique</h1>
          <p className="text-xl text-indigo-200">Comptage cyclique avec détection des écarts</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto py-8">
          <PageBanner imageSrc="/physical-inventory-banner.jpg" alt="Page Banner" />
        {/* Header Actions */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Sessions d'Inventaire</h2>
            <p className="text-slate-600">Gérez les sessions de comptage physique</p>
          </div>
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Nouvelle Session
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Nouvelle Session d'Inventaire</DialogTitle>
                <DialogDescription>
                  Créez une nouvelle session de comptage physique
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div>
                  <Label>Numéro de session *</Label>
                  <Input
                    value={sessionNumber}
                    onChange={(e) => setSessionNumber(e.target.value)}
                    placeholder="INV-2024-01"
                  />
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

                <div>
                  <Label>Notes</Label>
                  <Input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Notes optionnelles"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setCreateOpen(false)}>
                    Annuler
                  </Button>
                  <Button onClick={handleCreate} disabled={createMutation.isPending}>
                    {createMutation.isPending ? 'Création...' : 'Créer la session'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Sessions Table */}
        <Card>
          <CardHeader>
            <CardTitle>Historique des sessions ({sessions.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-slate-500">Chargement...</div>
            ) : sessions.length === 0 ? (
              <div className="text-center py-8 text-slate-500">Aucune session enregistrée</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Session</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Emplacement</TableHead>
                    <TableHead>Comptages</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sessions.map(({ session, location }) => (
                    <TableRow key={session.id}>
                      <TableCell className="font-medium">{session.sessionNumber}</TableCell>
                      <TableCell>{format(new Date(session.sessionDate), 'dd/MM/yyyy')}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-blue-100 text-blue-800">
                          {location?.name || 'N/A'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">-</Badge>
                      </TableCell>
                      <TableCell>{getStatusBadge(session.status)}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          {session.status === 'in_progress' && (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleStartCounting(session.id)}
                              >
                                <Play className="w-4 h-4 mr-1" />
                                Compter
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleCompleteSession(session.id)}
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Terminer
                              </Button>
                            </>
                          )}
                          {session.status === 'completed' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewVariance(session.id)}
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              Écarts
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Counting Dialog */}
      <Dialog open={countOpen} onOpenChange={setCountOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Comptage des Produits</DialogTitle>
            <DialogDescription>
              Session: {selectedSessionInfo?.session.sessionNumber}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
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
              <div className="flex items-end">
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

            {/* Count Input */}
            <div>
              <Label>Quantité comptée *</Label>
              <Input
                type="number"
                min="0"
                value={currentCount}
                onChange={(e) => setCurrentCount(parseInt(e.target.value) || 0)}
                placeholder="0"
              />
            </div>

            <Button onClick={handleRecordCount} className="w-full">
              <CheckCircle className="w-4 h-4 mr-2" />
              Enregistrer le comptage
            </Button>

            {/* Current Counts */}
            {Object.keys(counts).length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Comptages enregistrés ({Object.keys(counts).length})</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {Object.entries(counts).map(([productId, count]) => {
                      const product = products.find(p => p.product.id === parseInt(productId))?.product;
                      return (
                        <div key={productId} className="flex justify-between items-center p-2 bg-slate-50 rounded">
                          <span className="font-medium">{product?.name}</span>
                          <Badge variant="outline">{count} unités</Badge>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Variance Dialog */}
      <Dialog open={varianceOpen} onOpenChange={setVarianceOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Rapport d'Écarts</DialogTitle>
            <DialogDescription>
              Session: {selectedSessionInfo?.session.sessionNumber}
            </DialogDescription>
          </DialogHeader>

          {sessionData && (
            <div className="space-y-4">
              {/* Summary */}
              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-sm text-slate-600">Produits comptés</p>
                      <p className="text-3xl font-bold">{sessionData.counts.length}</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-sm text-slate-600">Écarts détectés</p>
                      <p className="text-3xl font-bold text-orange-600">
                        {sessionData.counts.filter((c: any) => c.count.variance !== 0).length}
                      </p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-sm text-slate-600">Écart total</p>
                      <p className="text-3xl font-bold text-red-600">
                        {sessionData.counts.reduce((sum: number, c: any) => sum + c.count.variance, 0)}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Variance Table */}
              <Card>
                <CardHeader>
                  <CardTitle>Détails des écarts</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Produit</TableHead>
                        <TableHead>Théorique</TableHead>
                        <TableHead>Physique</TableHead>
                        <TableHead>Écart</TableHead>
                        <TableHead>Statut</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sessionData.counts.map(({ count, product }: any) => (
                        <TableRow key={count.id}>
                          <TableCell className="font-medium">{product?.name}</TableCell>
                          <TableCell>{count.theoreticalCount}</TableCell>
                          <TableCell>{count.physicalCount}</TableCell>
                          <TableCell>
                            <span className={count.variance > 0 ? 'text-green-600 font-semibold' : count.variance < 0 ? 'text-red-600 font-semibold' : ''}>
                              {count.variance > 0 ? '+' : ''}{count.variance}
                            </span>
                          </TableCell>
                          <TableCell>
                            {count.variance === 0 ? (
                              <Badge variant="outline" className="bg-green-100 text-green-800">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                OK
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="bg-orange-100 text-orange-800">
                                <AlertTriangle className="w-3 h-3 mr-1" />
                                Écart
                              </Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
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

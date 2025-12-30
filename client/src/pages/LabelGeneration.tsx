import { useState, useRef } from 'react';
import { Printer, Tag, Download, Eye } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import JsBarcode from 'jsbarcode';
import { PageBanner } from "@/components/PageBanner";

export default function LabelGeneration() {
  // Fetch data
  const { data: products = [] } = trpc.products.list.useQuery();

  // Form state
  const [selectedProductId, setSelectedProductId] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);
  const [labelSize, setLabelSize] = useState<'small' | 'medium' | 'large'>('medium');
  const [includePrice, setIncludePrice] = useState(true);
  const [includeName, setIncludeName] = useState(true);

  // Preview ref
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [previewGenerated, setPreviewGenerated] = useState(false);

  const selectedProduct = products.find(p => p.product.id === selectedProductId)?.product;

  // Label size configurations
  const labelSizes = {
    small: { width: 200, height: 100, fontSize: 10 },
    medium: { width: 300, height: 150, fontSize: 12 },
    large: { width: 400, height: 200, fontSize: 14 },
  };

  const currentSize = labelSizes[labelSize];

  const generatePreview = () => {
    console.log('generatePreview called', { selectedProductId, selectedProduct, canvasRef: canvasRef.current });
    
    if (selectedProductId === 0 || !selectedProduct) {
      toast.error('Veuillez sélectionner un produit');
      return;
    }
    
    if (!canvasRef.current) {
      toast.error('Erreur: Canvas non disponible');
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      toast.error('Erreur: Impossible d\'obtenir le contexte du canvas');
      return;
    }

    // Set canvas size
    canvas.width = currentSize.width;
    canvas.height = currentSize.height;

    // Clear canvas
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add border
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, canvas.width, canvas.height);

    let yOffset = 20;

    // Add product name
    if (includeName) {
      ctx.fillStyle = '#000';
      ctx.font = `bold ${currentSize.fontSize + 2}px Arial`;
      ctx.textAlign = 'center';
      ctx.fillText(selectedProduct.name, canvas.width / 2, yOffset);
      yOffset += currentSize.fontSize + 10;
    }

    // Add SKU
    ctx.fillStyle = '#666';
    ctx.font = `${currentSize.fontSize}px Arial`;
    ctx.fillText(`SKU: ${selectedProduct.sku}`, canvas.width / 2, yOffset);
    yOffset += currentSize.fontSize + 10;

    // Generate barcode
    try {
      const barcodeCanvas = document.createElement('canvas');
      JsBarcode(barcodeCanvas, selectedProduct.sku || selectedProduct.id.toString(), {
        format: 'CODE128',
        width: 2,
        height: currentSize.height * 0.3,
        displayValue: false,
      });

      // Center barcode
      const barcodeX = (canvas.width - barcodeCanvas.width) / 2;
      ctx.drawImage(barcodeCanvas, barcodeX, yOffset);
      yOffset += barcodeCanvas.height + 10;
    } catch (error) {
      console.error('Error generating barcode:', error);
      toast.error('Erreur lors de la génération du code-barres');
    }

    // Add price
    if (includePrice) {
      ctx.fillStyle = '#000';
      ctx.font = `bold ${currentSize.fontSize + 4}px Arial`;
      ctx.fillText(`${selectedProduct.unitPrice} FCFA`, canvas.width / 2, yOffset);
    }

    setPreviewGenerated(true);
    toast.success('Aperçu généré');
  };

  const downloadLabel = () => {
    if (!previewGenerated || !canvasRef.current) {
      toast.error('Veuillez d\'abord générer l\'aperçu');
      return;
    }

    const canvas = canvasRef.current;
    const link = document.createElement('a');
    link.download = `label-${selectedProduct?.sku || 'product'}.png`;
    link.href = canvas.toDataURL();
    link.click();

    toast.success('Étiquette téléchargée');
  };

  const printLabels = () => {
    if (!previewGenerated || !canvasRef.current) {
      toast.error('Veuillez d\'abord générer l\'aperçu');
      return;
    }

    // Create print window
    const printWindow = window.open('', '', 'width=800,height=600');
    if (!printWindow) {
      toast.error('Impossible d\'ouvrir la fenêtre d\'impression');
      return;
    }

    const canvas = canvasRef.current;
    const imgData = canvas.toDataURL();

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Impression d'étiquettes</title>
          <style>
            @media print {
              @page {
                size: auto;
                margin: 10mm;
              }
              body {
                margin: 0;
                padding: 0;
              }
              .label-container {
                display: flex;
                flex-wrap: wrap;
                gap: 10px;
              }
              .label {
                break-inside: avoid;
                page-break-inside: avoid;
              }
            }
            body {
              font-family: Arial, sans-serif;
            }
            .label-container {
              display: flex;
              flex-wrap: wrap;
              gap: 10px;
              padding: 20px;
            }
            .label {
              border: 1px solid #ccc;
            }
          </style>
        </head>
        <body>
          <div class="label-container">
            ${Array(quantity).fill(`<img src="${imgData}" class="label" />`).join('')}
          </div>
          <script>
            window.onload = function() {
              window.print();
              window.onafterprint = function() {
                window.close();
              };
            };
          </script>
        </body>
      </html>
    `);

    printWindow.document.close();
    toast.success(`${quantity} étiquette(s) envoyée(s) à l'impression`);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative h-64 bg-gradient-to-r from-purple-700 to-purple-600 overflow-hidden">
        <img
          src="/images/barcode-labels.jpg"
          alt="Génération d'étiquettes"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="relative h-full flex flex-col justify-center items-center text-white px-4">
          <Tag className="w-16 h-16 mb-4" />
          <h1 className="text-4xl font-bold mb-2">Génération d'Étiquettes</h1>
          <p className="text-xl text-purple-200">Créez et imprimez des étiquettes avec codes-barres</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto py-8">
          <PageBanner imageSrc="/label-generation-banner.jpg" alt="Page Banner" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Configuration Panel */}
          <Card>
            <CardHeader>
              <CardTitle>Configuration de l'Étiquette</CardTitle>
              <CardDescription>
                Personnalisez votre étiquette avec code-barres
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Product Selection */}
              <div>
                <Label>Produit *</Label>
                <Select value={selectedProductId.toString()} onValueChange={(v) => setSelectedProductId(parseInt(v))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un produit" />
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

              {/* Label Size */}
              <div>
                <Label>Taille de l'étiquette</Label>
                <Select value={labelSize} onValueChange={(v: any) => setLabelSize(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">Petite (200x100px)</SelectItem>
                    <SelectItem value="medium">Moyenne (300x150px)</SelectItem>
                    <SelectItem value="large">Grande (400x200px)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Options */}
              <div className="space-y-2">
                <Label>Options d'affichage</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="includeName"
                    checked={includeName}
                    onChange={(e) => setIncludeName(e.target.checked)}
                    className="w-4 h-4"
                  />
                  <label htmlFor="includeName" className="text-sm">Inclure le nom du produit</label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="includePrice"
                    checked={includePrice}
                    onChange={(e) => setIncludePrice(e.target.checked)}
                    className="w-4 h-4"
                  />
                  <label htmlFor="includePrice" className="text-sm">Inclure le prix</label>
                </div>
              </div>

              {/* Quantity */}
              <div>
                <Label>Quantité à imprimer</Label>
                <Input
                  type="number"
                  min="1"
                  max="100"
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                />
              </div>

              {/* Product Info */}
              {selectedProduct && (
                <Card className="bg-slate-50">
                  <CardContent className="pt-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-600">Nom:</span>
                        <span className="font-medium">{selectedProduct.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-600">SKU:</span>
                        <Badge variant="outline">{selectedProduct.sku}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-600">Prix:</span>
                        <span className="font-semibold">{selectedProduct.unitPrice} FCFA</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Action Buttons */}
              <div className="space-y-2">
                <Button onClick={generatePreview} className="w-full">
                  <Eye className="w-4 h-4 mr-2" />
                  Générer l'aperçu
                </Button>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    onClick={downloadLabel}
                    disabled={!previewGenerated}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Télécharger
                  </Button>
                  <Button
                    variant="outline"
                    onClick={printLabels}
                    disabled={!previewGenerated}
                  >
                    <Printer className="w-4 h-4 mr-2" />
                    Imprimer
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Preview Panel */}
          <Card>
            <CardHeader>
              <CardTitle>Aperçu de l'Étiquette</CardTitle>
              <CardDescription>
                Prévisualisation avant impression
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center min-h-[400px] bg-slate-50 rounded-lg p-8">
                {/* Canvas always rendered but hidden when no preview */}
                <div className={previewGenerated ? "space-y-4" : "hidden"}>
                  <canvas ref={canvasRef} className="border-2 border-slate-300 shadow-lg" />
                  <p className="text-sm text-slate-600 text-center">
                    {quantity} étiquette(s) seront imprimées
                  </p>
                </div>
                
                {/* Placeholder when no preview */}
                {!previewGenerated && (
                  <div className="text-center text-slate-500">
                    <Tag className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p>Sélectionnez un produit et cliquez sur "Générer l'aperçu"</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Instructions */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Instructions d'utilisation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge className="bg-purple-600">1</Badge>
                  <h3 className="font-semibold">Sélection</h3>
                </div>
                <p className="text-sm text-slate-600">
                  Choisissez le produit pour lequel vous souhaitez générer une étiquette et configurez les options d'affichage.
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge className="bg-purple-600">2</Badge>
                  <h3 className="font-semibold">Aperçu</h3>
                </div>
                <p className="text-sm text-slate-600">
                  Générez un aperçu de l'étiquette pour vérifier que toutes les informations sont correctes avant l'impression.
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge className="bg-purple-600">3</Badge>
                  <h3 className="font-semibold">Impression</h3>
                </div>
                <p className="text-sm text-slate-600">
                  Téléchargez l'étiquette en PNG ou imprimez directement le nombre d'exemplaires souhaité.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

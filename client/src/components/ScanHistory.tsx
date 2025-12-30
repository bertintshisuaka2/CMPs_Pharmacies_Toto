import { useState, useEffect } from 'react';
import { History, X, RotateCcw } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { loadScanHistory, clearScanHistory, removeFromScanHistory, getTimeAgo, type ScanHistoryItem } from '@/lib/scanHistory';
import { getFormatName } from '@/lib/barcodeValidator';
import { toast } from 'sonner';

interface ScanHistoryProps {
  onSelectScan?: (item: ScanHistoryItem) => void;
}

export function ScanHistory({ onSelectScan }: ScanHistoryProps) {
  const [history, setHistory] = useState<ScanHistoryItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const refreshHistory = () => {
    setHistory(loadScanHistory());
  };

  useEffect(() => {
    refreshHistory();
    
    // Refresh every 10 seconds to update time ago
    const interval = setInterval(refreshHistory, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleClearAll = () => {
    clearScanHistory();
    setHistory([]);
    toast.success('Historique effacé');
  };

  const handleRemove = (barcode: string, e: React.MouseEvent) => {
    e.stopPropagation();
    removeFromScanHistory(barcode);
    refreshHistory();
    toast.success('Élément supprimé');
  };

  const handleSelect = (item: ScanHistoryItem) => {
    if (onSelectScan) {
      onSelectScan(item);
      toast.success(`Code-barres sélectionné: ${item.barcode}`);
    }
  };

  if (!isOpen) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="gap-2"
      >
        <History className="w-4 h-4" />
        Historique ({history.length})
      </Button>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <History className="w-5 h-5" />
              Historique des scans
            </CardTitle>
            <CardDescription>
              Les 10 derniers codes-barres scannés
            </CardDescription>
          </div>
          <div className="flex gap-2">
            {history.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleClearAll}
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Effacer tout
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(false)}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {history.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <History className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Aucun scan récent</p>
            <p className="text-sm">Les codes scannés apparaîtront ici</p>
          </div>
        ) : (
          <div className="space-y-2">
            {history.map((item, index) => (
              <div
                key={`${item.barcode}-${index}`}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent cursor-pointer transition-colors"
                onClick={() => handleSelect(item)}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <code className="text-sm font-mono font-semibold">{item.barcode}</code>
                    <Badge variant="outline" className="text-xs">
                      {getFormatName(item.format as any)}
                    </Badge>
                  </div>
                  {item.productName && (
                    <p className="text-sm text-muted-foreground truncate">
                      {item.productName}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {getTimeAgo(item.timestamp)}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => handleRemove(item.barcode, e)}
                  className="ml-2"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

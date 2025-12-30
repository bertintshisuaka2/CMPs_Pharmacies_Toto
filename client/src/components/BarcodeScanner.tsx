import { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Camera, X } from 'lucide-react';

interface BarcodeScannerProps {
  onScan: (barcode: string) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function BarcodeScanner({ onScan, open, onOpenChange }: BarcodeScannerProps) {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    if (open && !scannerRef.current) {
      // Small delay to ensure DOM is ready
      setTimeout(() => {
        try {
          const scanner = new Html5QrcodeScanner(
            'barcode-reader',
            {
              fps: 10,
              qrbox: { width: 250, height: 250 },
              aspectRatio: 1.0,
            },
            false
          );

          scanner.render(
            (decodedText) => {
              console.log('Barcode scanned:', decodedText);
              onScan(decodedText);
              if (scannerRef.current) {
                scannerRef.current.clear().catch(console.error);
                scannerRef.current = null;
              }
              onOpenChange(false);
            },
            (error) => {
              // Ignore scanning errors (happens continuously while scanning)
            }
          );

          scannerRef.current = scanner;
        } catch (error) {
          console.error('Error initializing scanner:', error);
        }
      }, 100);
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.error);
        scannerRef.current = null;
      }
    };
  }, [open, onScan, onOpenChange]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            <DialogTitle>Scanner le Code-Barres</DialogTitle>
          </div>
          <DialogDescription>
            Positionnez le code-barres devant la caméra pour le scanner automatiquement
          </DialogDescription>
        </DialogHeader>

        <div id="barcode-reader" className="w-full"></div>

        <div className="flex justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            <X className="mr-2 h-4 w-4" />
            Annuler
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Hook for USB barcode scanner detection
export function useBarcodeScanner(onScan: (barcode: string) => void, enabled: boolean = true) {
  useEffect(() => {
    if (!enabled) return;

    let buffer = '';
    let timeout: NodeJS.Timeout;

    const handleKeyPress = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input field
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        return;
      }

      // Barcode scanners send Enter key after scanning
      if (e.key === 'Enter' && buffer.length > 0) {
        onScan(buffer.trim());
        buffer = '';
        clearTimeout(timeout);
        return;
      }

      // Accumulate characters
      if (e.key.length === 1) {
        buffer += e.key;

        // Reset buffer after 100ms of inactivity (human typing is slower)
        clearTimeout(timeout);
        timeout = setTimeout(() => {
          buffer = '';
        }, 100);
      }
    };

    window.addEventListener('keypress', handleKeyPress);

    return () => {
      window.removeEventListener('keypress', handleKeyPress);
      clearTimeout(timeout);
    };
  }, [onScan, enabled]);
}

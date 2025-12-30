import { useEffect } from 'react';

/**
 * Hook to listen for USB barcode scanner input
 * Barcode scanners typically send keystrokes followed by Enter
 */
export function useBarcodeScanner(onScan: (barcode: string) => void) {
  useEffect(() => {
    let buffer = '';
    let timeout: NodeJS.Timeout;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Ignore if user is typing in an input field
      const target = event.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        return;
      }

      // Clear buffer after 100ms of inactivity (barcode scanners type fast)
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        buffer = '';
      }, 100);

      // Enter key signals end of barcode
      if (event.key === 'Enter' && buffer.length > 0) {
        event.preventDefault();
        onScan(buffer.trim());
        buffer = '';
      } else if (event.key.length === 1) {
        // Accumulate characters
        buffer += event.key;
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearTimeout(timeout);
    };
  }, [onScan]);
}

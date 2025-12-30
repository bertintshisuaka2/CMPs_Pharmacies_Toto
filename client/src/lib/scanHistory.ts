/**
 * Scan history tracking with localStorage persistence
 */

export interface ScanHistoryItem {
  barcode: string;
  format: string;
  timestamp: number;
  productName?: string;
  productId?: number;
}

const HISTORY_KEY = 'scan_history';
const MAX_HISTORY_ITEMS = 10;

/**
 * Load scan history from localStorage
 */
export function loadScanHistory(): ScanHistoryItem[] {
  try {
    const stored = localStorage.getItem(HISTORY_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error loading scan history:', error);
  }
  return [];
}

/**
 * Save scan history to localStorage
 */
function saveScanHistory(history: ScanHistoryItem[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch (error) {
    console.error('Error saving scan history:', error);
  }
}

/**
 * Add a new scan to history
 */
export function addToScanHistory(item: Omit<ScanHistoryItem, 'timestamp'>): void {
  const history = loadScanHistory();
  
  // Add new item with timestamp
  const newItem: ScanHistoryItem = {
    ...item,
    timestamp: Date.now(),
  };
  
  // Remove duplicates (same barcode)
  const filtered = history.filter(h => h.barcode !== item.barcode);
  
  // Add to beginning and limit to MAX_HISTORY_ITEMS
  const updated = [newItem, ...filtered].slice(0, MAX_HISTORY_ITEMS);
  
  saveScanHistory(updated);
}

/**
 * Clear all scan history
 */
export function clearScanHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (error) {
    console.error('Error clearing scan history:', error);
  }
}

/**
 * Remove a specific item from history
 */
export function removeFromScanHistory(barcode: string): void {
  const history = loadScanHistory();
  const updated = history.filter(h => h.barcode !== barcode);
  saveScanHistory(updated);
}

/**
 * Get formatted time ago string
 */
export function getTimeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  
  if (seconds < 60) return 'À l\'instant';
  if (seconds < 3600) return `Il y a ${Math.floor(seconds / 60)} min`;
  if (seconds < 86400) return `Il y a ${Math.floor(seconds / 3600)} h`;
  if (seconds < 604800) return `Il y a ${Math.floor(seconds / 86400)} j`;
  
  return new Date(timestamp).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
  });
}

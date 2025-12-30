/**
 * Barcode format validation utilities
 */

export type BarcodeFormat = 'EAN13' | 'EAN8' | 'CODE128' | 'CODE39' | 'UPC' | 'UNKNOWN';

export interface BarcodeValidationResult {
  isValid: boolean;
  format: BarcodeFormat;
  message: string;
}

/**
 * Validate EAN-13 barcode (13 digits with check digit)
 */
function validateEAN13(code: string): boolean {
  if (!/^\d{13}$/.test(code)) return false;

  const digits = code.split('').map(Number);
  const checkDigit = digits.pop()!;
  
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    sum += digits[i] * (i % 2 === 0 ? 1 : 3);
  }
  
  const calculatedCheck = (10 - (sum % 10)) % 10;
  return calculatedCheck === checkDigit;
}

/**
 * Validate EAN-8 barcode (8 digits with check digit)
 */
function validateEAN8(code: string): boolean {
  if (!/^\d{8}$/.test(code)) return false;

  const digits = code.split('').map(Number);
  const checkDigit = digits.pop()!;
  
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    sum += digits[i] * (i % 2 === 0 ? 3 : 1);
  }
  
  const calculatedCheck = (10 - (sum % 10)) % 10;
  return calculatedCheck === checkDigit;
}

/**
 * Validate UPC-A barcode (12 digits)
 */
function validateUPC(code: string): boolean {
  if (!/^\d{12}$/.test(code)) return false;

  const digits = code.split('').map(Number);
  const checkDigit = digits.pop()!;
  
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    sum += digits[i] * (i % 2 === 0 ? 3 : 1);
  }
  
  const calculatedCheck = (10 - (sum % 10)) % 10;
  return calculatedCheck === checkDigit;
}

/**
 * Validate CODE128 barcode (alphanumeric, variable length)
 */
function validateCODE128(code: string): boolean {
  // CODE128 can contain ASCII characters 0-127
  // Length typically 1-80 characters
  return code.length >= 1 && code.length <= 80 && /^[\x00-\x7F]+$/.test(code);
}

/**
 * Validate CODE39 barcode (alphanumeric with special chars)
 */
function validateCODE39(code: string): boolean {
  // CODE39 supports: 0-9, A-Z, space, and special chars: - . $ / + %
  return /^[0-9A-Z\-\.\$\/\+\% ]+$/.test(code) && code.length >= 1;
}

/**
 * Detect and validate barcode format
 */
export function validateBarcode(code: string): BarcodeValidationResult {
  if (!code || code.trim() === '') {
    return {
      isValid: false,
      format: 'UNKNOWN',
      message: 'Code-barres vide',
    };
  }

  const trimmedCode = code.trim();

  // Check EAN-13
  if (/^\d{13}$/.test(trimmedCode)) {
    const isValid = validateEAN13(trimmedCode);
    return {
      isValid,
      format: 'EAN13',
      message: isValid ? 'EAN-13 valide' : 'EAN-13 invalide (somme de contrôle incorrecte)',
    };
  }

  // Check EAN-8
  if (/^\d{8}$/.test(trimmedCode)) {
    const isValid = validateEAN8(trimmedCode);
    return {
      isValid,
      format: 'EAN8',
      message: isValid ? 'EAN-8 valide' : 'EAN-8 invalide (somme de contrôle incorrecte)',
    };
  }

  // Check UPC-A
  if (/^\d{12}$/.test(trimmedCode)) {
    const isValid = validateUPC(trimmedCode);
    return {
      isValid,
      format: 'UPC',
      message: isValid ? 'UPC-A valide' : 'UPC-A invalide (somme de contrôle incorrecte)',
    };
  }

  // Check CODE39 (must be before CODE128 as it's more restrictive)
  if (/^[0-9A-Z\-\.\$\/\+\% ]+$/.test(trimmedCode)) {
    const isValid = validateCODE39(trimmedCode);
    return {
      isValid,
      format: 'CODE39',
      message: isValid ? 'CODE39 valide' : 'CODE39 invalide',
    };
  }

  // Check CODE128 (accepts most ASCII)
  if (validateCODE128(trimmedCode)) {
    return {
      isValid: true,
      format: 'CODE128',
      message: 'CODE128 valide',
    };
  }

  // Unknown format
  return {
    isValid: false,
    format: 'UNKNOWN',
    message: 'Format de code-barres non reconnu',
  };
}

/**
 * Get human-readable format name
 */
export function getFormatName(format: BarcodeFormat): string {
  const names: Record<BarcodeFormat, string> = {
    EAN13: 'EAN-13',
    EAN8: 'EAN-8',
    CODE128: 'CODE128',
    CODE39: 'CODE39',
    UPC: 'UPC-A',
    UNKNOWN: 'Inconnu',
  };
  return names[format];
}

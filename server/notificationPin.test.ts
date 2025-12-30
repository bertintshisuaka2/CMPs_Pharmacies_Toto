import { describe, it, expect } from 'vitest';
import * as db from './db';

describe('Notification PIN Management', () => {
  it('should get notification PIN with default fallback', async () => {
    const pin = await db.getNotificationPin();
    expect(pin).toBeDefined();
    expect(pin).toHaveLength(4);
    expect(pin).toMatch(/^\d{4}$/);
  });

  it('should set and retrieve notification PIN', async () => {
    const newPin = '0823';
    await db.setNotificationPin(newPin);
    
    const retrievedPin = await db.getNotificationPin();
    expect(retrievedPin).toBe(newPin);
  });

  it('should initialize default notification PIN if not exists', async () => {
    await db.initializeDefaultPins();
    
    const pin = await db.getNotificationPin();
    expect(pin).toBe('0823');
  });
});

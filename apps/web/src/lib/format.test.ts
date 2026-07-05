import { describe, expect, it } from 'vitest';

import { compactAmount, formatUnits, isNeoAddress, isScriptHash, shortAddress } from './format';

describe('isNeoAddress', () => {
  it('accepts a valid N3 address', () => {
    expect(isNeoAddress('NikhQp1aAD1YFCiwknhM5LQQebj4464bCJ')).toBe(true);
  });
  it('rejects wrong prefix, wrong length, and base58-illegal chars', () => {
    expect(isNeoAddress('AikhQp1aAD1YFCiwknhM5LQQebj4464bCJ')).toBe(false);
    expect(isNeoAddress('NikhQp1aAD1YFCiwknhM5LQQebj4464bC')).toBe(false);
    expect(isNeoAddress('NikhQp1aAD1YFCiwknhM5LQQebj4464bC0')).toBe(false); // 0 not in base58
    expect(isNeoAddress('')).toBe(false);
  });
});

describe('isScriptHash', () => {
  it('accepts a 0x-prefixed 20-byte hash', () => {
    expect(isScriptHash('0xef4073a0f2b305a38ec4050e4d3d28bc40ea63f5')).toBe(true);
  });
  it('rejects uppercase, short, and unprefixed values', () => {
    expect(isScriptHash('0xEF4073A0F2B305A38EC4050E4D3D28BC40EA63F5')).toBe(false);
    expect(isScriptHash('0xef4073a0')).toBe(false);
    expect(isScriptHash('ef4073a0f2b305a38ec4050e4d3d28bc40ea63f5')).toBe(false);
  });
});

describe('shortAddress', () => {
  it('shortens long addresses with an ellipsis', () => {
    expect(shortAddress('NikhQp1aAD1YFCiwknhM5LQQebj4464bCJ')).toBe('NikhQp…4bCJ');
  });
  it('leaves short values untouched', () => {
    expect(shortAddress('N1234')).toBe('N1234');
  });
});

describe('formatUnits', () => {
  it('applies decimals exactly', () => {
    expect(formatUnits('100000000', 8)).toBe('1');
    expect(formatUnits('123456789', 8)).toBe('1.23456789');
    expect(formatUnits('1000', 0)).toBe('1000');
  });
  it('trims trailing zeros in the fraction', () => {
    expect(formatUnits('150000000', 8)).toBe('1.5');
  });
  it('handles amounts smaller than one unit', () => {
    expect(formatUnits('1', 8)).toBe('0.00000001');
  });
  it('handles huge integers beyond Number precision', () => {
    expect(formatUnits('123456789012345678901234567890', 8)).toBe('1234567890123456789012.3456789');
  });
  it('rejects non-integer input', () => {
    expect(() => formatUnits('1.5', 8)).toThrow();
    expect(() => formatUnits('abc', 8)).toThrow();
  });
});

describe('compactAmount', () => {
  it('abbreviates large values', () => {
    expect(compactAmount('1234567.8')).toBe('1.23M');
    expect(compactAmount('2500000000')).toBe('2.50B');
    expect(compactAmount('54321')).toBe('54.3K');
  });
  it('keeps small values readable', () => {
    expect(compactAmount('1234.5678')).toBe('1,234.5678');
    expect(compactAmount('0.00000001')).toBe('0.00000001');
  });
});

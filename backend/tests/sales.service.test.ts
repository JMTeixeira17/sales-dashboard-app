import { cache } from '../src/utils/cache';

describe('Cache', () => {
  beforeEach(() => {
    cache.clear();
  });

  describe('set y get', () => {
    it('debe almacenar y recuperar un valor', () => {
      const testData = { total: 1000, promedio: 250 };
      cache.set('test-key', testData);
      
      const result = cache.get<typeof testData>('test-key');
      
      expect(result).toEqual(testData);
    });

    it('debe retornar null para claves inexistentes', () => {
      const result = cache.get('nonexistent-key');
      
      expect(result).toBeNull();
    });

    it('debe sobrescribir valores existentes', () => {
      cache.set('key', { value: 1 });
      cache.set('key', { value: 2 });
      
      const result = cache.get<{ value: number }>('key');
      
      expect(result?.value).toBe(2);
    });
  });

  describe('expiración (TTL)', () => {
    it('debe expirar valores después del TTL', async () => {
      const shortTTL = 100; // 100ms
      cache.set('expiring-key', { data: 'test' }, shortTTL);
      
      expect(cache.get('expiring-key')).not.toBeNull();
      
      await new Promise(resolve => setTimeout(resolve, 150));
      
      expect(cache.get('expiring-key')).toBeNull();
    });
  });

  describe('delete y clear', () => {
    it('debe eliminar una clave específica', () => {
      cache.set('key1', 'value1');
      cache.set('key2', 'value2');
      
      cache.delete('key1');
      
      expect(cache.get('key1')).toBeNull();
      expect(cache.get('key2')).toBe('value2');
    });

    it('debe limpiar todo el caché', () => {
      cache.set('key1', 'value1');
      cache.set('key2', 'value2');
      
      cache.clear();
      
      expect(cache.get('key1')).toBeNull();
      expect(cache.get('key2')).toBeNull();
    });
  });
});

describe('Sales Summary Cache Integration', () => {
  it('debe generar claves de caché consistentes para los mismos parámetros', () => {
    const fechaInicio = '2024-01-01';
    const fechaFin = '2024-01-31';
    
    const cacheKey1 = `sales_summary_${fechaInicio}_${fechaFin}`;
    const cacheKey2 = `sales_summary_${fechaInicio}_${fechaFin}`;
    
    cache.set(cacheKey1, { totalVentas: 5000 });
    
    const result = cache.get(cacheKey2);
    
    expect(result).toEqual({ totalVentas: 5000 });
  });

  it('debe generar claves diferentes para parámetros diferentes', () => {
    cache.set('sales_summary_2024-01-01_2024-01-31', { totalVentas: 5000 });
    cache.set('sales_summary_2024-02-01_2024-02-28', { totalVentas: 6000 });
    
    const result1 = cache.get<{ totalVentas: number }>('sales_summary_2024-01-01_2024-01-31');
    const result2 = cache.get<{ totalVentas: number }>('sales_summary_2024-02-01_2024-02-28');
    
    expect(result1?.totalVentas).toBe(5000);
    expect(result2?.totalVentas).toBe(6000);
  });
});

import { useState, useEffect, useCallback } from 'react';
import { Product } from '../types';
import { menuService } from '../services/menuService';

export const useProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const data = await menuService.getProducts();
      setProducts(data);
      setError(null);
    } catch (err) {
      setError('Error al cargar el menú');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const addProduct = async (product: Omit<Product, 'id'>) => {
    try {
      await menuService.createProduct(product);
      await fetchProducts();
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const editProduct = async (id: string, updates: Partial<Product>) => {
    try {
      await menuService.updateProduct(id, updates);
      await fetchProducts();
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const removeProduct = async (id: string) => {
    try {
      await menuService.deleteProduct(id);
      await fetchProducts();
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  return { products, loading, error, addProduct, editProduct, removeProduct, refresh: fetchProducts };
};

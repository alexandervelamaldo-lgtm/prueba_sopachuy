import { apiService } from './api';
import { Product } from '../types';

const BASE_URL = '/menu';

const getProducts = async (): Promise<Product[]> => {
  return apiService.get(BASE_URL);
};

const getProductsByCategory = async (category: string): Promise<Product[]> => {
  return apiService.get(`${BASE_URL}/category/${category}`);
};

const createProduct = async (product: Omit<Product, 'id'>): Promise<Product> => {
  return apiService.post(BASE_URL, product);
};

const updateProduct = async (id: string, updates: Partial<Product>): Promise<Product> => {
  return apiService.put(`${BASE_URL}/${id}`, updates);
};

const deleteProduct = async (id: string): Promise<void> => {
  return apiService.delete(`${BASE_URL}/${id}`);
};

export const menuService = {
  getProducts,
  getProductsByCategory,
  createProduct,
  updateProduct,
  deleteProduct
};

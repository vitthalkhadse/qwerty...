import apiClient from './api';
import { Product } from '../types';

// Backend (snake_case, price as string) -> frontend Product shape
const normalizeProduct = (p: any): Product => ({
  id: p.id,
  name: p.name,
  description: p.description || '',
  price: Number(p.price),
  originalPrice: p.compare_price ? Number(p.compare_price) : undefined,
  imageUrl: p.image_url || '/product-images/placeholder.jpg',
  category: p.category || 'Uncategorized',
  brand: p.brand,
  inventory: Number(p.inventory_quantity ?? 0),
  inventory_quantity: Number(p.inventory_quantity ?? 0),
  createdAt: p.created_at,
  updatedAt: p.updated_at,
});

export const productService = {
  getAll: async (): Promise<Product[]> => {
    const response = await apiClient.get('/products', { params: { limit: 100 } });
    const products = response.data?.data?.products ?? [];
    return products.map(normalizeProduct);
  },

  getById: async (id: string): Promise<Product> => {
    const response = await apiClient.get(`/products/${id}`);
    return normalizeProduct(response.data.data);
  },
};

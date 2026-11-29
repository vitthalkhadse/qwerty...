import apiClient from './api';
import { Order, OrderItem, Product } from '../types';
import { productService } from './productService';

const emptyProduct = (id: string): Product => ({
  id,
  name: 'Product',
  description: '',
  price: 0,
  imageUrl: '/product-images/placeholder.jpg',
  category: '',
  inventory: 0,
  createdAt: '',
  updatedAt: '',
});

const parseAddress = (value: any) => {
  if (!value) return { street: '', city: '', state: '', zipCode: '', country: '' };
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      return { street: value, city: '', state: '', zipCode: '', country: '' };
    }
  }
  return value;
};

const normalizeOrder = (o: any, products: Record<string, Product>): Order => ({
  id: o.id,
  userId: o.userId ?? o.user_id,
  totalAmount: Number(o.totalAmount ?? o.total_amount ?? 0),
  status: o.status || 'pending',
  shippingAddress: parseAddress(o.shippingAddress ?? o.shipping_address),
  createdAt: o.createdAt ?? o.created_at,
  updatedAt: o.updatedAt ?? o.updated_at,
  items: (o.items || [])
    .filter((i: any) => i && (i.id || i.productId))
    .map(
      (i: any): OrderItem => ({
        id: i.id,
        productId: i.productId ?? i.product_id,
        quantity: Number(i.quantity),
        price: Number(i.price),
        product: products[i.productId ?? i.product_id] || emptyProduct(i.productId ?? i.product_id),
      })
    ),
});

const loadProductMap = async (): Promise<Record<string, Product>> => {
  try {
    const all = await productService.getAll();
    return Object.fromEntries(all.map((p) => [p.id, p]));
  } catch {
    return {};
  }
};

export const orderService = {
  createOrder: async (orderData: {
    userId?: string;
    items: { productId: string; quantity: number }[];
    shippingAddress: any;
  }): Promise<Order> => {
    const response = await apiClient.post('/orders', orderData);
    return normalizeOrder(response.data.data, await loadProductMap());
  },

  getUserOrders: async (userId?: string): Promise<Order[]> => {
    const response = await apiClient.get('/orders/my-orders', { params: { userId } });
    const products = await loadProductMap();
    return (response.data?.data ?? []).map((o: any) => normalizeOrder(o, products));
  },

  getOrderById: async (id: string): Promise<Order> => {
    const response = await apiClient.get(`/orders/${id}`);
    return normalizeOrder(response.data.data, await loadProductMap());
  },

  updateOrderStatus: async (id: string, status: string): Promise<Order> => {
    const response = await apiClient.patch(`/orders/${id}/status`, { status });
    return normalizeOrder(response.data.data, await loadProductMap());
  },
};


const API_URL = process.env.EXPO_PUBLIC_API_URL;

// Menu products
export type DemoProduct = {
  id: number;
  name: string;
  price_cents: number;
  station: 'kitchen' | 'bar';
};

// Employee login
export type LoginResponse = {
  token: string;
  user: {
    id: number;
    email: string;
    role: string;
  };
};

// Customer order input
export type OrderItemInput = {
  productId: number;
  qty: number;
};

// Saved customer orders
export type SavedOrder = {
  id: number;
  status: string;
  total_cents: number;
  created_at?: string;
};

// Order details
export type OrderDetails = SavedOrder & {
  items: {
    product_id: number;
    name: string;
    qty: number;
    unit_price_cents: number;
    station: string;
  }[];
};

// Simulated payments
export type MockSaleResponse = {
  order_id: number;
  status: string;
  amount_cents: number;
  payment_mode: string;
};

// Customer receipts
export type ReceiptResponse = {
  receipt: string;
  order_id: number;
  date: string;
  items: {
    name: string;
    qty: number;
    unit_price_cents: number;
  }[];
  total_cents: number;
};

// Inventory stock items
export type StockItem = {
  id: number;
  name: string;
  qty: number;
  unit: string;
  reorder_level: number;
  low_stock: number;
};

// Inventory adjustment reasons
export type AdjustmentReason =
  | 'received'
  | 'waste'
  | 'adjustment';

// Inventory adjustment input
export type InventoryAdjustment = {
  stockItemId: number;
  delta: number;
  reason: AdjustmentReason;
};

// Inventory adjustment response
export type AdjustmentResponse = {
  stockItemId: number;
  quantity: number;
};

// STEP 24: Daily sales information
export type DailySales = {
  day: string;
  order_count: number;
  sales_cents: number;
};

// STEP 24: Products sold
export type ProductSales = {
  name: string;
  units_sold: number;
  sales_cents: number;
};

// STEP 24: Complete sales report
export type SalesReport = {
  summary: DailySales[];
  byProduct: ProductSales[];
  note: string;
};

// STEP 24: Inventory forecast information
export type ForecastItem = {
  stock_item: string;
  stock_on_hand: number;
  unit: string;
  sales_observation_days: number;
  cover_days: number;
  avgDailyUsage: number;
  targetUnits: number;
  recommendedOrderUnits: number;
};

// Backend errors
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// Send requests to the backend
export async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {

  if (!API_URL) {
    throw new Error('EXPO_PUBLIC_API_URL missing');
  }

  const controller = new AbortController();

  const timeout = options.signal
    ? undefined
    : setTimeout(() => controller.abort(), 15000);

  try {

    const response = await fetch(
      `${API_URL}${path}`,
      {
        ...options,
        signal: options.signal ?? controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...(token
            ? { Authorization: `Bearer ${token}` }
            : {}),
          ...options.headers,
        },
      }
    );

    const body = await response.json();

    if (!response.ok) {

      throw new ApiError(
        body.error ||
          `Request failed: HTTP ${response.status}`,
        response.status
      );

    }

    return body as T;

  } finally {

    if (timeout !== undefined) {
      clearTimeout(timeout);
    }

  }

}

export const demoApi = {

  // Employee authentication
  login: (email: string, password: string) =>
    request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  // Retrieve menu products
  products: (token: string) =>
    request<DemoProduct[]>('/products', {}, token),

  // Create customer order
  createOrder: (
    token: string,
    items: OrderItemInput[],
    signal?: AbortSignal
  ) =>
    request<SavedOrder>('/orders', {
      method: 'POST',
      body: JSON.stringify({ items }),
      signal,
    }, token),

  // Retrieve customer orders
  orders: (
    token: string,
    station?: 'kitchen' | 'bar'
  ) =>
    request<SavedOrder[]>(
      station
        ? `/orders?station=${station}`
        : '/orders',
      {},
      token
    ),

  // Retrieve individual order details
  getOrder: (token: string, id: number) =>
    request<OrderDetails>(
      `/orders/${id}`,
      {},
      token
    ),

  // Update preparation status
  updateStatus: (
    token: string,
    id: number,
    status: 'preparing' | 'ready'
  ) =>
    request<{
      id: number;
      status: string;
    }>(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }, token),

  // Retrieve checkout orders
  checkoutOrders: (
    token: string,
    status: 'ready' | 'paid'
  ) =>
    request<SavedOrder[]>(
      `/orders?status=${status}`,
      {},
      token
    ),

  // Complete simulated sale
  completeMockSale: (
    token: string,
    id: number
  ) =>
    request<MockSaleResponse>(
      `/orders/${id}/complete`,
      { method: 'POST' },
      token
    ),

  // Retrieve customer receipt
  receipt: (token: string, id: number) =>
    request<ReceiptResponse>(
      `/orders/${id}/receipt`,
      {},
      token
    ),

  // Retrieve inventory
  inventory: (token: string) =>
    request<StockItem[]>(
      '/inventory',
      {},
      token
    ),

  // Update inventory
  adjustInventory: (
    token: string,
    adjustment: InventoryAdjustment
  ) =>
    request<AdjustmentResponse>(
      '/inventory/adjustments',
      {
        method: 'POST',
        body: JSON.stringify(adjustment),
      },
      token
    ),

  // STEP 24: Retrieve sales reports
  report: (token: string) =>
    request<SalesReport>(
      '/reports/sales',
      {},
      token
    ),

  // STEP 24: Retrieve inventory forecast
  forecast: (
    token: string,
    coverDays: number = 3
  ) =>
    request<ForecastItem[]>(
      `/forecasts/inventory?coverDays=${coverDays}`,
      {},
      token
    ),

};

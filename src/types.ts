export type Service = "MIDDAY" | "EVENING";
export type OrderStatus = "RECEIVED" | "PREPARING" | "READY" | "PICKED_UP";

export type Dish = {
  id: string;
  name: string;
  description: string;
  allergens: string;
  priceCents: number;
  imageUrl: string | null;
  isAvailable: boolean;
};

export type AdminDish = Dish & { isOnMenu: boolean };

export type MenuResponse = {
  dishes: Dish[];
  service: Service | null;
  businessDate: string;
};

export type Order = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  status: OrderStatus;
  service: Service;
  createdAt: string;
  items: { name: string; quantity: number; priceCents: number }[];
  totalCents: number;
};

export type OrderConfirmation = {
  accepted: true;
  items: { name: string; quantity: number; priceCents: number }[];
  totalCents: number;
  service: Service;
};

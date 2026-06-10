export type SessionRole = "guest" | "none" | "keeper" | "pig";
export type PersistedRole = Exclude<SessionRole, "guest">;

export interface UserProfile {
  _id: string;
  _openid: string;
  nickname: string;
  avatarUrl: string;
  role: PersistedRole;
  createdAt: string;
}

export interface CategoryItem {
  _id: string;
  name: string;
  icon: string;
  sort: number;
}

export interface DiningTable {
  _id: string;
  keeper_id: string;
  join_code: string;
  max_members: number;
  created_at: string;
}

export interface TableMember {
  _id: string;
  table_id: string;
  pig_id: string;
  joined_at: string;
}

export interface Dish {
  _id: string;
  cate_id: string;
  keeper_id: string;
  name: string;
  image_url: string;
  description: string;
  sweet_value: number;
  taste: string;
  stock: number;
  is_active: boolean;
  created_at: string;
  categoryName?: string;
}

export interface CartItem {
  dish_id: string;
  name: string;
  quantity: number;
  sweet_value: number;
  image_url: string;
  item_note?: string;
}

export type OrderStatus = "pending" | "accepted" | "cooking" | "done" | "rejected";

export interface OrderItem {
  _id: string;
  order_id: string;
  dish_id: string;
  quantity: number;
  sweet_value: number;
  item_note: string;
  dish_name?: string;
  image_url?: string;
}

export interface OrderRecord {
  _id: string;
  _openid: string;
  table_id: string;
  total_sweet: number;
  status: OrderStatus;
  note: string;
  created_at: string;
  updated_at: string;
  keeper_id?: string;
  pig_nickname?: string;
  items: OrderItem[];
}

export interface BootstrapResponse {
  envId: string;
  userProfile: UserProfile | null;
  categories: CategoryItem[];
  currentTable: DiningTable | null;
  currentMember: TableMember | null;
  keeperProfile: UserProfile | null;
  dishes: Dish[];
  orders: OrderRecord[];
}

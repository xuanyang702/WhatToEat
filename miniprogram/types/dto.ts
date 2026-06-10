import type {
  BootstrapResponse,
  CategoryItem,
  DiningTable,
  Dish,
  OrderRecord,
  OrderStatus,
  TableMember,
  UserProfile,
} from "./entities";

export interface LoginPayload {
  nickname: string;
  avatarUrl: string;
}

export interface LoginResponse {
  user: UserProfile;
}

export interface ChooseRoleResponse {
  user: UserProfile;
}

export interface DiningTableResponse {
  table: DiningTable;
}

export interface JoinDiningTableResponse {
  table: DiningTable;
  member: TableMember;
  keeperProfile: UserProfile | null;
}

export interface DishesResponse {
  dishes: Dish[];
  categories: CategoryItem[];
}

export interface SaveDishPayload {
  dishId?: string;
  cate_id: string;
  name: string;
  image_url: string;
  description: string;
  sweet_value: number;
  taste: string;
  stock: number;
  is_active: boolean;
}

export interface SaveDishResponse {
  dish: Dish;
}

export interface SubmitOrderPayload {
  items: Array<{
    dish_id: string;
    quantity: number;
    item_note?: string;
  }>;
  note?: string;
}

export interface OrderListResponse {
  orders: OrderRecord[];
}

export interface OrderDetailResponse {
  order: OrderRecord;
}

export interface UpdateOrderStatusPayload {
  orderId: string;
  status: OrderStatus;
}

export interface BootstrapDTO extends BootstrapResponse {}

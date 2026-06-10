import { callService } from "./api";
import type {
  OrderDetailResponse,
  OrderListResponse,
  SubmitOrderPayload,
  UpdateOrderStatusPayload,
} from "../types/dto";

export function fetchOrders() {
  return callService<OrderListResponse>("ordersList");
}

export function submitOrder(payload: SubmitOrderPayload) {
  return callService<OrderDetailResponse>("submitOrder", payload as unknown as Record<string, unknown>);
}

export function getOrderDetail(orderId: string) {
  return callService<OrderDetailResponse>("orderDetail", { orderId });
}

export function updateOrderStatus(payload: UpdateOrderStatusPayload) {
  return callService<OrderDetailResponse>("updateOrderStatus", payload as unknown as Record<string, unknown>);
}

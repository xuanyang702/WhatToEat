import { callService } from "./api";
import type { DishesResponse, SaveDishPayload, SaveDishResponse } from "../types/dto";

export function fetchDishes(role: "keeper" | "pig") {
  return callService<DishesResponse>("dishesList", { role });
}

export function saveDish(payload: SaveDishPayload) {
  return callService<SaveDishResponse>("saveDish", payload as unknown as Record<string, unknown>);
}

export function updateDishStock(dishId: string, stock: number, sweet_value: number) {
  return callService<SaveDishResponse>("updateDishStock", { dishId, stock, sweet_value });
}

export function toggleDishStatus(dishId: string, is_active: boolean) {
  return callService<SaveDishResponse>("toggleDishStatus", { dishId, is_active });
}

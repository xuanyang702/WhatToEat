import { callService } from "./api";
import type {
  ChooseRoleResponse,
  DiningTableResponse,
  JoinDiningTableResponse,
} from "../types/dto";

export function chooseRole(role: "keeper" | "pig") {
  return callService<ChooseRoleResponse>("chooseRole", { role });
}

export function createDiningTable(max_members: number) {
  return callService<DiningTableResponse>("createDiningTable", { max_members });
}

export function joinDiningTable(join_code: string) {
  return callService<JoinDiningTableResponse>("joinDiningTable", { join_code });
}

export function resetIdentity() {
  return callService<{ ok: boolean }>("resetIdentity");
}

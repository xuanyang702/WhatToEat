import { callService } from "./api";
import type { LoginPayload, LoginResponse } from "../types/dto";

export function syncWechatProfile(payload: LoginPayload) {
  return callService<LoginResponse>("authSyncProfile", payload as unknown as Record<string, unknown>);
}

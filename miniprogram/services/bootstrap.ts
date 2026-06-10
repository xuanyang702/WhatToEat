import { callService } from "./api";
import type { BootstrapDTO } from "../types/dto";

export function fetchBootstrap() {
  return callService<BootstrapDTO>("bootstrap");
}

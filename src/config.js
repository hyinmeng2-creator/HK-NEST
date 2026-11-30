// 适配器切换开关：演示阶段保持 false 使用 mock；接真实 API 时改为 true。
import { mockAdapters } from "./adapters/mock/index.js";
// 真实适配器预留位置：import { realAdapters } from "./adapters/real/index.js";

export const USE_REAL_ADAPTERS = false;

export function getAdapters() {
  // 真实适配器实现完成后，在此按开关返回 realAdapters
  return mockAdapters;
}

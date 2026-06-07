// Re-export shim — canonical location is @/lib/data/modules
// Import from the new path in new code.
export type { Lesson, ModuleData } from "./data/modules";
export { MODULES, DOMAIN_KEYS } from "./data/modules";

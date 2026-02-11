export type { THandleToastConfig, TToastControls, TToastItem } from "../components/toast/toast.types.js";
export * from "./handle-drawer.js";
/**
 * @deprecated Use handleDrawer instead. Will be removed in v5.0.0
 * @see handleDrawer
 */
export { handleDrawer as useDrawer } from "./handle-drawer.js";
export * from "./handle-modal.js";
/**
 * @deprecated Use handleModal instead. Will be removed in v5.0.0
 * @see handleModal
 */
export { handleModal as useModal } from "./handle-modal.js";
export * from "./handle-toast.js";

/**
 * @deprecated Use handleToast instead. Will be removed in v5.0.0
 * @see handleToast
 */
export { handleToast as useToast } from "./handle-toast.js";

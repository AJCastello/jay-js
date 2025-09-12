import { THMRRuntime, THMROptions } from './types.js';
import { createHMRRegistry } from './registry.js';

const DEFAULT_OPTIONS: THMROptions = {
  preserveState: true,
  preserveScroll: false,
  logLevel: 'info'
};

export function createHMRRuntime(options: THMROptions = {}): THMRRuntime {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  
  const logger = {
    info(message: string, ...args: any[]): void {
      if (opts.logLevel === 'info') {
        console.log(`[jay-js-hmr] ${message}`, ...args);
      }
    },
    
    warn(message: string, ...args: any[]): void {
      if (opts.logLevel !== 'silent') {
        console.warn(`[jay-js-hmr] ${message}`, ...args);
      }
    },
    
    error(message: string, ...args: any[]): void {
      if (opts.logLevel !== 'silent') {
        console.error(`[jay-js-hmr] ${message}`, ...args);
      }
    }
  };

  const registry = createHMRRegistry(opts);

  setupGlobalStateIntegration();
  setupLifecycleIntegration(registry);

  return {
    registry,
    logger,
    options: opts
  };
}

function setupGlobalStateIntegration(): void {
  if (typeof window === 'undefined') return;

  if (!(window as any).__jayjs_state__) {
    (window as any).__jayjs_state__ = new Map();
  }

  const originalState = (window as any).State;
  if (originalState && typeof originalState === 'function') {
    (window as any).State = function(initialValue: any) {
      const state = originalState(initialValue);
      const stateId = `state_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      (window as any).__jayjs_state__.set(stateId, state);
      
      const originalSet = state.set;
      state.set = function(newValue: any) {
        const result = originalSet.call(this, newValue);
        (window as any).__jayjs_state__.set(stateId, state);
        return result;
      };

      return state;
    };
  }
}

function setupLifecycleIntegration(registry: any): void {
  if (typeof window === 'undefined') return;

  const originalOnmount = (window as any).onmount;
  const originalOnunmount = (window as any).onunmount;

  (window as any).onmount = function(callback: () => void) {
    const result = originalOnmount ? originalOnmount(callback) : undefined;
    
    const componentId = getCurrentComponentId();
    if (componentId) {
      const component = registry.components.get(componentId);
      if (component) {
        component.mountCallbacks.push(callback);
      }
    }
    
    return result;
  };

  (window as any).onunmount = function(callback: () => void) {
    const result = originalOnunmount ? originalOnunmount(callback) : undefined;
    
    const componentId = getCurrentComponentId();
    if (componentId) {
      const component = registry.components.get(componentId);
      if (component) {
        component.unmountCallbacks.push(callback);
      }
    }
    
    return result;
  };
}

function getCurrentComponentId(): string | null {
  try {
    const stack = new Error().stack;
    if (!stack) return null;

    const lines = stack.split('\n');
    for (const line of lines) {
      const match = line.match(/at.*\((.*):(\d+):(\d+)\)/);
      if (match) {
        const filePath = match[1];
        if (filePath && !filePath.includes('node_modules')) {
          return filePath.replace(/[^a-zA-Z0-9]/g, '_').replace(/_+/g, '_');
        }
      }
    }
    
    return null;
  } catch {
    return null;
  }
}

export function interceptRenderFunction(): void {
  if (typeof window === 'undefined') return;
  
  const originalRender = (window as any).render;
  if (!originalRender) return;

  (window as any).render = function(component: () => HTMLElement, container: HTMLElement) {
    const element = originalRender(component, container);
    
    if (element && container && (window as any).__jayjs_hmr__) {
      const hmr = (window as any).__jayjs_hmr__;
      const componentId = getCurrentComponentId() || `component_${Date.now()}`;
      
      hmr.registry.registerComponent({
        id: componentId,
        element,
        render: component,
        states: new Map(),
        parent: container,
        mountCallbacks: [],
        unmountCallbacks: []
      });
    }
    
    return element;
  };
}

if (typeof window !== 'undefined') {
  window.addEventListener('load', () => {
    interceptRenderFunction();
  });
}
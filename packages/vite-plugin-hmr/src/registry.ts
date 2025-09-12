import { TComponentInfo, THMRRegistry, THMROptions } from './types.js';

export function createHMRRegistry(options: THMROptions): THMRRegistry {
  const components = new Map<string, TComponentInfo>();
  const stateCache = new Map<string, Map<string, any>>();

  return {
    components,

    registerComponent(info: TComponentInfo): void {
      components.set(info.id, info);
      
      if (options.logLevel === 'info') {
        console.log(`[jay-js-hmr] Registered component: ${info.id}`);
      }
    },

    unregisterComponent(id: string): void {
      const component = components.get(id);
      
      if (component) {
        component.unmountCallbacks.forEach(callback => {
          try {
            callback();
          } catch (error) {
            console.error(`[jay-js-hmr] Error during unmount callback for ${id}:`, error);
          }
        });
        
        components.delete(id);
        stateCache.delete(id);
        
        if (options.logLevel === 'info') {
          console.log(`[jay-js-hmr] Unregistered component: ${id}`);
        }
      }
    },

    async updateComponent(id: string, newModule: any): Promise<void> {
      const matchingComponents = Array.from(components.entries())
        .filter(([componentId]) => componentId.startsWith(id));

      if (matchingComponents.length === 0) {
        if (options.logLevel !== 'silent') {
          console.warn(`[jay-js-hmr] No components found for update: ${id}`);
        }
        return;
      }

      for (const [componentId, component] of matchingComponents) {
        try {
          if (options.preserveState) {
            this.captureStates(componentId);
          }

          const scrollPosition = options.preserveScroll ? 
            { x: window.scrollX, y: window.scrollY } : null;

          await this.replaceComponent(component, newModule);

          if (options.preserveState) {
            this.restoreStates(componentId, stateCache.get(componentId) || new Map());
          }

          if (scrollPosition && options.preserveScroll) {
            window.scrollTo(scrollPosition.x, scrollPosition.y);
          }

          if (options.logLevel === 'info') {
            console.log(`[jay-js-hmr] Updated component: ${componentId}`);
          }

        } catch (error) {
          console.error(`[jay-js-hmr] Failed to update component ${componentId}:`, error);
          
          if (options.logLevel !== 'silent') {
            console.warn(`[jay-js-hmr] Performing full page reload due to HMR error`);
            window.location.reload();
          }
        }
      }
    },

    async replaceComponent(component: TComponentInfo, newModule: any): Promise<void> {
      if (!component.element || !component.parent) {
        throw new Error('Component element or parent not found');
      }

      component.unmountCallbacks.forEach(callback => {
        try {
          callback();
        } catch (error) {
          console.error('[jay-js-hmr] Error during unmount:', error);
        }
      });

      const newElement = await this.createNewElement(newModule, component);
      
      if (newElement) {
        component.parent.replaceChild(newElement, component.element);
        
        component.element = newElement;
        component.render = () => newElement;

        component.mountCallbacks.forEach(callback => {
          try {
            callback();
          } catch (error) {
            console.error('[jay-js-hmr] Error during mount:', error);
          }
        });
      }
    },

    async createNewElement(newModule: any, originalComponent: TComponentInfo): Promise<HTMLElement | null> {
      try {
        if (typeof newModule === 'function') {
          return newModule();
        }

        if (newModule.default && typeof newModule.default === 'function') {
          return newModule.default();
        }

        const exportedFunctions = Object.values(newModule).filter(
          (value): value is Function => typeof value === 'function'
        );

        if (exportedFunctions.length === 1) {
          return exportedFunctions[0]();
        }

        throw new Error('Could not determine component constructor from module exports');
        
      } catch (error) {
        console.error('[jay-js-hmr] Error creating new element:', error);
        return null;
      }
    },

    captureStates(componentId: string): Map<string, any> {
      const component = components.get(componentId);
      const states = new Map<string, any>();

      if (!component) return states;

      try {
        if ((window as any).__jayjs_state__) {
          const globalStates = (window as any).__jayjs_state__;
          
          for (const [key, state] of globalStates.entries()) {
            if (state && typeof state.get === 'function') {
              states.set(key, state.get());
            }
          }
        }

        const inputs = component.element.querySelectorAll('input, textarea, select');
        inputs.forEach((input: any, index: number) => {
          const key = `__input_${index}`;
          if (input.type === 'checkbox' || input.type === 'radio') {
            states.set(key, input.checked);
          } else {
            states.set(key, input.value);
          }
        });

        stateCache.set(componentId, states);
        
      } catch (error) {
        console.error(`[jay-js-hmr] Error capturing states for ${componentId}:`, error);
      }

      return states;
    },

    restoreStates(componentId: string, states: Map<string, any>): void {
      const component = components.get(componentId);
      
      if (!component || !states.size) return;

      try {
        if ((window as any).__jayjs_state__) {
          const globalStates = (window as any).__jayjs_state__;
          
          for (const [key, value] of states.entries()) {
            if (!key.startsWith('__input_') && globalStates.has(key)) {
              const state = globalStates.get(key);
              if (state && typeof state.set === 'function') {
                state.set(value);
              }
            }
          }
        }

        const inputs = component.element.querySelectorAll('input, textarea, select');
        inputs.forEach((input: any, index: number) => {
          const key = `__input_${index}`;
          const value = states.get(key);
          
          if (value !== undefined) {
            if (input.type === 'checkbox' || input.type === 'radio') {
              input.checked = value;
            } else {
              input.value = value;
            }
          }
        });

      } catch (error) {
        console.error(`[jay-js-hmr] Error restoring states for ${componentId}:`, error);
      }
    }
  };
}
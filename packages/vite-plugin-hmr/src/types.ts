export interface THMROptions {
  preserveState?: boolean;
  preserveScroll?: boolean;
  logLevel?: 'silent' | 'info' | 'warn' | 'error';
  include?: string | string[];
  exclude?: string | string[];
}

export interface TComponentInfo {
  id: string;
  element: HTMLElement;
  render: () => HTMLElement;
  states: Map<string, any>;
  parent: HTMLElement | null;
  mountCallbacks: (() => void)[];
  unmountCallbacks: (() => void)[];
}

export interface THMRRegistry {
  components: Map<string, TComponentInfo>;
  updateComponent(id: string, newModule: any): Promise<void>;
  registerComponent(info: TComponentInfo): void;
  unregisterComponent(id: string): void;
  captureStates(componentId: string): Map<string, any>;
  restoreStates(componentId: string, states: Map<string, any>): void;
  replaceComponent(component: TComponentInfo, newModule: any): Promise<void>;
  createNewElement(newModule: any, originalComponent: TComponentInfo): Promise<HTMLElement | null>;
}

export interface THMRRuntime {
  registry: THMRRegistry;
  logger: {
    info(message: string, ...args: any[]): void;
    warn(message: string, ...args: any[]): void;
    error(message: string, ...args: any[]): void;
  };
  options: THMROptions;
}

declare global {
  interface Window {
    __jayjs_hmr__?: THMRRuntime;
  }

  interface ImportMeta {
    hot?: {
      accept(cb?: (newModule: any) => void): void;
      accept(deps: string[], cb: (modules: any[]) => void): void;
      dispose(cb: () => void): void;
      invalidate(): void;
      on(event: string, cb: Function): void;
    };
  }
}
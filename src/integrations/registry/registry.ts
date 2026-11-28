import type { IntegrationCapability, ConnectionAdapter } from "../core/types";

export type RegisteredAdapter = ConnectionAdapter & {
  readonly key: string;
};

class IntegrationRegistry {
  private readonly adapters = new Map<string, RegisteredAdapter>();

  register(adapter: RegisteredAdapter): void {
    if (this.adapters.has(adapter.key)) {
      throw new Error(`Integration adapter '${adapter.key}' is already registered`);
    }
    this.adapters.set(adapter.key, adapter);
  }

  get(key: string): RegisteredAdapter | undefined {
    return this.adapters.get(key);
  }

  supports(key: string, capability: IntegrationCapability): boolean {
    return this.adapters.get(key)?.capabilities.includes(capability) ?? false;
  }
}

export const integrationRegistry = new IntegrationRegistry();

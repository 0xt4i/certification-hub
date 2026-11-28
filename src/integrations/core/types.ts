export type IntegrationCapability =
  | "test_connection"
  | "retrieve_identity"
  | "discover_resources"
  | "retrieve_cost"
  | "validate_lab"
  | "execute_approved_operations";

export interface IntegrationIdentity {
  provider: string;
  accountId: string;
  displayName?: string;
  metadata?: Record<string, unknown>;
}

export interface ConnectionAdapter {
  readonly capabilities: readonly IntegrationCapability[];
  testConnection(config: Record<string, unknown>): Promise<{ ok: boolean; message: string }>;
}

export interface IdentityAdapter {
  retrieveIdentity(config: Record<string, unknown>): Promise<IntegrationIdentity>;
}

export interface ResourceDiscoveryAdapter {
  discoverResources(config: Record<string, unknown>, scope?: Record<string, unknown>): Promise<unknown[]>;
}

export interface CostManagementAdapter {
  retrieveCosts(config: Record<string, unknown>, period: { start: string; end: string }): Promise<unknown>;
}

export interface LabValidationAdapter {
  validate(config: Record<string, unknown>, operation: Record<string, unknown>): Promise<{
    status: "passed" | "failed" | "warning" | "unsupported" | "insufficient_permissions" | "not_checked";
    message?: string;
    evidence?: unknown;
  }>;
}

export interface ExecutionAdapter {
  executeApprovedOperation(config: Record<string, unknown>, operation: Record<string, unknown>): Promise<unknown>;
}

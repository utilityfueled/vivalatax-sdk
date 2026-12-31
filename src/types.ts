export interface ValidationIssue {
  readonly path?: ReadonlyArray<string | number>;
  readonly message: string;
  readonly code?: string;
}

export interface VivaLaTaxClientOptions {
  /**
   * API base URL. Defaults to `"https://vivalatax.com"`.
   * Point this at your private VPC URL when self-hosting.
   */
  readonly baseUrl?: string;
  /**
   * Bearer API key (`txe_test_*` for Sandbox or `txe_live_*` for paid plans).
   * Keep keys in environment variables or a secret manager; never commit them.
   */
  readonly apiKey?: string;
  readonly defaultHeaders?: Readonly<Record<string, string>>;
  readonly fetchImpl?: typeof fetch;
}

export interface VivaLaTaxRequestOptions {
  /** Optional zero-PII idempotency key for safe retries on POST requests. */
  readonly idempotencyKey?: string;
  readonly signal?: AbortSignal;
  readonly headers?: Readonly<Record<string, string>>;
}

export interface CapabilitiesQuery {
  readonly taxYear?: number;
  readonly jurisdiction?: string;
}

export interface TaxInput {
  readonly taxpayer: Record<string, unknown>;
  readonly w2s?: ReadonlyArray<Record<string, unknown>>;
  readonly [key: string]: unknown;
}

export interface CalculateRequest {
  /** Zero-retention flag. Defaults to `false`. */
  readonly store?: false;
  readonly taxInput: TaxInput;
  readonly states?: ReadonlyArray<string>;
  readonly allowDraftRulePack?: boolean;
  readonly [key: string]: unknown;
}

export interface ScenarioCompareRequest {
  readonly store?: false;
  readonly baseline: TaxInput;
  readonly scenarios: ReadonlyArray<{
    readonly scenarioId: string;
    readonly label?: string;
    readonly mutations: ReadonlyArray<Record<string, unknown>>;
    readonly [key: string]: unknown;
  }>;
  readonly states?: ReadonlyArray<string>;
  readonly allowDraftRulePack?: boolean;
  readonly [key: string]: unknown;
}

export interface OptimizeStrategyRequest {
  readonly store?: false;
  readonly baseline: TaxInput;
  readonly objective: Record<string, unknown>;
  readonly states?: ReadonlyArray<string>;
  readonly allowDraftRulePack?: boolean;
  readonly [key: string]: unknown;
}

export interface MultiYearPlanRequest {
  readonly store?: false;
  readonly year1Baseline: TaxInput;
  readonly year2Baseline: TaxInput;
  readonly strategies: ReadonlyArray<Record<string, unknown>>;
  readonly states?: ReadonlyArray<string>;
  readonly allowDraftRulePack?: boolean;
  readonly [key: string]: unknown;
}

export interface DraftLine {
  readonly form: string;
  readonly line: string;
  readonly amount: string;
  readonly [key: string]: unknown;
}

export interface VerifyDraftReturnRequest {
  readonly store?: false;
  readonly taxInput: TaxInput;
  readonly draftLines: ReadonlyArray<DraftLine>;
  readonly states?: ReadonlyArray<string>;
  readonly centTolerance?: string;
  readonly allowDraftRulePack?: boolean;
  readonly [key: string]: unknown;
}

export interface BatchVerifyDraftItem {
  readonly returnId: string;
  readonly taxInput: TaxInput;
  readonly draftLines: ReadonlyArray<DraftLine>;
  readonly states?: ReadonlyArray<string>;
  readonly centTolerance?: string;
  readonly allowDraftRulePack?: boolean;
  readonly [key: string]: unknown;
}

export interface BatchVerifyDraftReturnsRequest {
  readonly store?: false;
  readonly items: ReadonlyArray<BatchVerifyDraftItem>;
}

export interface FilingGuideRequest {
  readonly store?: false;
  readonly reviewedLines?: ReadonlyArray<Record<string, unknown>>;
  readonly jurisdictions?: ReadonlyArray<string>;
  readonly [key: string]: unknown;
}

export type JsonRecord = Record<string, unknown>;

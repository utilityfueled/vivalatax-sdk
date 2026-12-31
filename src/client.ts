import type {
  BatchVerifyDraftReturnsRequest,
  CalculateRequest,
  CapabilitiesQuery,
  FilingGuideRequest,
  JsonRecord,
  MultiYearPlanRequest,
  OptimizeStrategyRequest,
  ScenarioCompareRequest,
  ValidationIssue,
  VerifyDraftReturnRequest,
  VivaLaTaxClientOptions,
  VivaLaTaxRequestOptions,
} from "./types.js";

export const DEFAULT_BASE_URL = "https://vivalatax.com";

export class VivaLaTaxError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly issues: ReadonlyArray<ValidationIssue>;
  public readonly retryAfterSeconds: number | null;
  public readonly specDigest: string | null;

  constructor(params: {
    readonly message: string;
    readonly statusCode: number;
    readonly code: string;
    readonly issues?: ReadonlyArray<ValidationIssue>;
    readonly retryAfterSeconds?: number | null;
    readonly specDigest?: string | null;
  }) {
    super(params.message);
    this.name = "VivaLaTaxError";
    this.statusCode = params.statusCode;
    this.code = params.code;
    this.issues = params.issues ?? [];
    this.retryAfterSeconds = params.retryAfterSeconds ?? null;
    this.specDigest = params.specDigest ?? null;
  }
}

export class VivaLaTaxClient {
  private readonly baseUrl: string;
  private readonly apiKey?: string;
  private readonly defaultHeaders: Readonly<Record<string, string>>;
  private readonly fetchImpl: typeof fetch;

  constructor(options: VivaLaTaxClientOptions = {}) {
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/(?<!\/)\/+$/, "");
    this.apiKey = options.apiKey;
    this.defaultHeaders = options.defaultHeaders ?? {};
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch;
  }

  private buildHeaders(
    method: "GET" | "POST",
    requestOptions?: VivaLaTaxRequestOptions,
  ): Record<string, string> {
    const headers: Record<string, string> = {
      Accept: "application/json",
      ...this.defaultHeaders,
      ...(requestOptions?.headers ?? {}),
    };
    if (method === "POST") {
      headers["Content-Type"] = "application/json";
    }
    if (this.apiKey) {
      headers["Authorization"] = `Bearer ${this.apiKey}`;
    }
    if (requestOptions?.idempotencyKey) {
      headers["Idempotency-Key"] = requestOptions.idempotencyKey;
    }
    return headers;
  }

  private async requestJson<T>(
    method: "GET" | "POST",
    path: string,
    body?: unknown,
    requestOptions?: VivaLaTaxRequestOptions,
  ): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const response = await this.fetchImpl(url, {
      method,
      headers: this.buildHeaders(method, requestOptions),
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: requestOptions?.signal,
    });

    const specDigest = response.headers.get("X-Tax-Engine-Spec-Digest");
    const retryAfterRaw = response.headers.get("Retry-After");
    const retryAfterSeconds =
      retryAfterRaw !== null && /^\d+$/.test(retryAfterRaw.trim())
        ? Number(retryAfterRaw.trim())
        : null;

    let parsedBody: unknown;
    try {
      parsedBody = await response.json();
    } catch {
      requestOptions?.signal?.throwIfAborted();
      if (response.ok) {
        throw new VivaLaTaxError({
          message:
            "The API returned a truncated or non-JSON response. Verify the base URL and retry.",
          statusCode: response.status,
          code: "INVALID_RESPONSE",
          specDigest,
        });
      }
      parsedBody = null;
    }

    if (!response.ok) {
      const errObj =
        parsedBody !== null && typeof parsedBody === "object"
          ? (parsedBody as {
              error?: unknown;
              code?: unknown;
              issues?: unknown;
            })
          : {};
      const message =
        typeof errObj.error === "string"
          ? errObj.error
          : `Viva La Tax API request failed with HTTP ${response.status}`;
      const code =
        typeof errObj.code === "string" ? errObj.code : `HTTP_${response.status}`;
      const issues = Array.isArray(errObj.issues)
        ? (errObj.issues as ReadonlyArray<ValidationIssue>)
        : [];
      throw new VivaLaTaxError({
        message,
        statusCode: response.status,
        code,
        issues,
        retryAfterSeconds,
        specDigest,
      });
    }

    return parsedBody as T;
  }

  /** Check supported tax years, forms, and jurisdictions. */
  public async getCapabilities<T = JsonRecord>(
    query?: CapabilitiesQuery,
    options?: VivaLaTaxRequestOptions,
  ): Promise<T> {
    const search = new URLSearchParams();
    if (query?.taxYear !== undefined) {
      search.set("taxYear", String(query.taxYear));
    }
    if (query?.jurisdiction !== undefined) {
      search.set("jurisdiction", query.jurisdiction);
    }
    const qs = search.toString();
    return this.requestJson<T>(
      "GET",
      qs ? `/api/v1/capabilities?${qs}` : "/api/v1/capabilities",
      undefined,
      options,
    );
  }

  /** Fetch the OpenAPI 3.1 specification document. */
  public async getOpenApiSpec<T = JsonRecord>(
    options?: VivaLaTaxRequestOptions,
  ): Promise<T> {
    return this.requestJson<T>("GET", "/api/v1/openapi.json", undefined, options);
  }

  /** Calculate federal and supported state taxes with `store: false` zero-retention by default. */
  public async calculate<T = JsonRecord>(
    payload: CalculateRequest,
    options?: VivaLaTaxRequestOptions,
  ): Promise<T> {
    return this.requestJson<T>(
      "POST",
      "/api/v1/calculate",
      { store: false, ...payload },
      options,
    );
  }

  /** Compare a baseline return against up to five tax scenarios (e.g., Roth conversions). */
  public async compareScenarios<T = JsonRecord>(
    payload: ScenarioCompareRequest,
    options?: VivaLaTaxRequestOptions,
  ): Promise<T> {
    return this.requestJson<T>(
      "POST",
      "/api/v1/scenarios/compare",
      { store: false, ...payload },
      options,
    );
  }

  /** Optimize a bounded tax planning strategy (e.g., Roth conversion bracket headroom). */
  public async optimizeStrategy<T = JsonRecord>(
    payload: OptimizeStrategyRequest,
    options?: VivaLaTaxRequestOptions,
  ): Promise<T> {
    return this.requestJson<T>(
      "POST",
      "/api/v1/scenarios/optimize",
      { store: false, ...payload },
      options,
    );
  }

  /** Model multi-year 2025/2026 strategies. */
  public async simulateMultiYearPlan<T = JsonRecord>(
    payload: MultiYearPlanRequest,
    options?: VivaLaTaxRequestOptions,
  ): Promise<T> {
    return this.requestJson<T>(
      "POST",
      "/api/v1/scenarios/multi-year",
      { store: false, ...payload },
      options,
    );
  }

  /** Compare a draft Form 1040 return against fresh calculations to flag line variances. */
  public async verifyDraftReturn<T = JsonRecord>(
    payload: VerifyDraftReturnRequest,
    options?: VivaLaTaxRequestOptions,
  ): Promise<T> {
    return this.requestJson<T>(
      "POST",
      "/api/v1/workpapers/verify",
      { store: false, ...payload },
      options,
    );
  }

  /** Verify a batch of up to 100 draft returns in a single request. */
  public async verifyDraftReturnsBatch<T = JsonRecord>(
    payload: BatchVerifyDraftReturnsRequest,
    options?: VivaLaTaxRequestOptions,
  ): Promise<T> {
    return this.requestJson<T>(
      "POST",
      "/api/v1/workpapers/verify/batch",
      { store: false, ...payload },
      options,
    );
  }

  /** Retrieve 2026 filing steps for a human taxpayer. Submits nothing. */
  public async getFilingGuide<T = JsonRecord>(
    payload: FilingGuideRequest = {},
    options?: VivaLaTaxRequestOptions,
  ): Promise<T> {
    return this.requestJson<T>(
      "POST",
      "/api/v1/filing-guide",
      { store: false, ...payload },
      options,
    );
  }
}

export function createVivaLaTaxClient(
  options: VivaLaTaxClientOptions = {},
): VivaLaTaxClient {
  return new VivaLaTaxClient(options);
}

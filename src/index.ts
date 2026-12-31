export {
  DEFAULT_BASE_URL,
  VivaLaTaxClient,
  VivaLaTaxError,
  createVivaLaTaxClient,
} from "./client.js";
export {
  DEFAULT_MCP_ENDPOINT,
  forwardMcpJsonRpcLine,
  type JsonRpcResponse,
  type McpProxyOptions,
} from "./mcp-proxy.js";
export {
  SANDBOX_CALCULATE_EXAMPLE,
  SANDBOX_COMPARE_ROTH_EXAMPLE,
  SANDBOX_OPTIMIZE_ROTH_EXAMPLE,
  SANDBOX_TAX_INPUT,
  SANDBOX_VERIFY_DRAFT_EXAMPLE,
} from "./examples.js";
export type {
  BatchVerifyDraftItem,
  BatchVerifyDraftReturnsRequest,
  CalculateRequest,
  CapabilitiesQuery,
  DraftLine,
  FilingGuideRequest,
  JsonRecord,
  MultiYearPlanRequest,
  OptimizeStrategyRequest,
  ScenarioCompareRequest,
  TaxInput,
  ValidationIssue,
  VerifyDraftReturnRequest,
  VivaLaTaxClientOptions,
  VivaLaTaxRequestOptions,
} from "./types.js";

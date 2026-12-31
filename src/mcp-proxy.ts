import { DEFAULT_BASE_URL } from "./client.js";

export const DEFAULT_MCP_ENDPOINT = `${DEFAULT_BASE_URL}/api/mcp`;

export interface McpProxyOptions {
  readonly endpoint?: string;
  readonly apiKey?: string;
  readonly fetchImpl?: typeof fetch;
}

export interface JsonRpcResponse {
  readonly jsonrpc: "2.0";
  readonly id: string | number | null;
  readonly result?: unknown;
  readonly error?: {
    readonly code: number;
    readonly message: string;
  };
}

function extractRequestId(raw: string): string | number | null {
  try {
    const parsed = JSON.parse(raw) as { id?: unknown };
    if (typeof parsed.id === "string" || typeof parsed.id === "number") {
      return parsed.id;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Forward one JSON-RPC 2.0 line to the Viva La Tax Streamable HTTP MCP endpoint.
 * Returns `null` when the server acknowledges a notification with no body (202/204).
 */
export async function forwardMcpJsonRpcLine(
  rawLine: string,
  options: McpProxyOptions = {},
): Promise<string | null> {
  const trimmed = rawLine.trim();
  if (!trimmed) return null;

  const id = extractRequestId(trimmed);
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    const errorPayload: JsonRpcResponse = {
      jsonrpc: "2.0",
      id: null,
      error: { code: -32700, message: "Invalid JSON-RPC payload." },
    };
    return JSON.stringify(errorPayload);
  }

  const endpoint = options.endpoint ?? DEFAULT_MCP_ENDPOINT;
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
  };
  if (options.apiKey) {
    headers["Authorization"] = `Bearer ${options.apiKey}`;
  }

  const isNotification =
    typeof parsed === "object" &&
    parsed !== null &&
    !Array.isArray(parsed) &&
    !("id" in parsed);

  try {
    const response = await fetchImpl(endpoint, {
      method: "POST",
      headers,
      body: trimmed,
    });

    if (response.status === 202 || response.status === 204) {
      return null;
    }

    const text = (await response.text()).trim();
    if (!text) {
      if (isNotification) return null;
      return JSON.stringify({
        jsonrpc: "2.0",
        id,
        error: {
          code: -32000,
          message: `Empty response from MCP server (HTTP ${response.status}).`,
        },
      } satisfies JsonRpcResponse);
    }

    // Validate JSON response so stdout stays strict NDJSON for stdio clients.
    const parsedResponse = JSON.parse(text);
    return JSON.stringify(parsedResponse);
  } catch (error) {
    if (isNotification) return null;
    const message =
      error instanceof Error && error.message
        ? error.message
        : "Failed to reach the Viva La Tax MCP endpoint.";
    return JSON.stringify({
      jsonrpc: "2.0",
      id,
      error: { code: -32000, message },
    } satisfies JsonRpcResponse);
  }
}

import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_MCP_ENDPOINT, forwardMcpJsonRpcLine } from "../dist/index.js";

test("forwardMcpJsonRpcLine forwards JSON-RPC requests with Bearer auth", async () => {
  let capturedUrl = "";
  let capturedAuth = "";
  const reply = await forwardMcpJsonRpcLine(
    JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    {
      apiKey: "txe_test_secret",
      fetchImpl: async (url, init) => {
        capturedUrl = String(url);
        capturedAuth = init.headers.Authorization;
        return new Response(
          JSON.stringify({ jsonrpc: "2.0", id: 1, result: { tools: [] } }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      },
    },
  );

  assert.equal(capturedUrl, DEFAULT_MCP_ENDPOINT);
  assert.equal(capturedAuth, "Bearer txe_test_secret");
  assert.deepEqual(JSON.parse(reply), {
    jsonrpc: "2.0",
    id: 1,
    result: { tools: [] },
  });
});

test("forwardMcpJsonRpcLine returns null on 202 notification acknowledgment and structured JSON-RPC error on invalid JSON", async () => {
  const notifReply = await forwardMcpJsonRpcLine(
    JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }),
    {
      apiKey: "txe_test_secret",
      fetchImpl: async () => new Response(null, { status: 202 }),
    },
  );
  assert.equal(notifReply, null);

  const badJsonReply = await forwardMcpJsonRpcLine("{not-json");
  assert.equal(JSON.parse(badJsonReply).error.code, -32700);
});

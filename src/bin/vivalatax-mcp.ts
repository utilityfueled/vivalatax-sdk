#!/usr/bin/env node
import { createInterface } from "node:readline";
import { DEFAULT_MCP_ENDPOINT, forwardMcpJsonRpcLine } from "../mcp-proxy.js";

const endpoint =
  process.env.VIVALATAX_MCP_URL ||
  (process.env.TAX_ENGINE_API_URL
    ? `${process.env.TAX_ENGINE_API_URL.replace(/\/+$/, "")}/api/mcp`
    : DEFAULT_MCP_ENDPOINT);

const apiKey =
  process.env.VIVALATAX_API_KEY || process.env.TAX_ENGINE_API_KEY || "";

if (!apiKey) {
  process.stderr.write(
    "vivalatax-mcp: Set TAX_ENGINE_API_KEY or VIVALATAX_API_KEY before starting. Get a free Sandbox key at https://vivalatax.com/account/api?plan=sandbox\n",
  );
  process.exit(1);
}

const rl = createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
});

const pending: Promise<void>[] = [];

rl.on("line", (line) => {
  const task = forwardMcpJsonRpcLine(line, { endpoint, apiKey }).then(
    (reply) => {
      if (reply !== null) {
        process.stdout.write(`${reply}\n`);
      }
    },
  );
  pending.push(task);
});

rl.on("close", () => {
  void Promise.all(pending).finally(() => process.exit(0));
});

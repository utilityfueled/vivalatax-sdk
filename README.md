![Viva La Tax — TypeScript SDK & MCP Server](assets/vivalatax-mcp-banner-1280x640.png)

# Viva La Tax TypeScript SDK & MCP Bridge (`vivalatax-sdk`)
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-utilityfueled-vivalatax-sdk-9be13977/badge.svg)](https://www.tensorblock.co/mcp/servers/github-utilityfueled-vivalatax-sdk-9be13977)


[![Viva La Tax MCP server on Glama](https://glama.ai/mcp/servers/utilityfueled/vivalatax-sdk/badges/score.svg)](https://glama.ai/mcp/servers/utilityfueled/vivalatax-sdk)

Zero-dependency TypeScript client SDK and Model Context Protocol (MCP) stdio bridge for [Viva La Tax](https://vivalatax.com/developers) — a stateless U.S. federal and state tax calculation, scenario comparison, and Form 1040 verification API with zero data retention (`store: false`).

### Inspect & Test on Glama

Browse Viva La Tax's listing on [Glama MCP Servers](https://glama.ai/mcp/servers/utilityfueled/vivalatax-sdk) to:
- browse the server's tools and check its quality score
- test the server online using [MCP Inspector](https://glama.ai/mcp/inspector)

- **Developer Hub:** https://vivalatax.com/developers
- **Remote MCP Endpoint:** `https://vivalatax.com/api/mcp` ([MCP Guide](https://vivalatax.com/developers/mcp))
- **API Explorer & OpenAPI Docs:** https://vivalatax.com/api/v1/docs
- **API Pricing & Free Sandbox (`$0` / 500 credits/mo):** https://vivalatax.com/developers/pricing
- **Worked Examples:** [W-2 to Form 1040](https://vivalatax.com/examples/w2-to-1040) · [$25,000 Roth Conversion](https://vivalatax.com/tools/roth-conversion-example) · [Benchmarks](https://vivalatax.com/developers/benchmarks)

> **Important boundary:** Viva La Tax calculates and verifies U.S. tax figures using deterministic rule implementations. It is **not** an IRS e-file provider, tax preparer, or CPA service. Never send real taxpayer names, SSNs, or EINs in Sandbox or public demos.

---

## Install

```bash
npm install vivalatax-sdk
```

Requires Node.js 18.18+ (or any runtime with standard Web `fetch`: Deno, Bun, Cloudflare Workers, or modern browsers). Zero runtime dependencies.

---

## Quickstart: TypeScript / JavaScript API Client

Get a free Sandbox key (500 monthly credits, no card required) at [vivalatax.com/account/api?plan=sandbox](https://vivalatax.com/account/api?plan=sandbox), export `TAX_ENGINE_API_KEY`, and run a calculation:

```ts
import {
  createVivaLaTaxClient,
  SANDBOX_CALCULATE_EXAMPLE,
  SANDBOX_COMPARE_ROTH_EXAMPLE,
} from "vivalatax-sdk";

const client = createVivaLaTaxClient({
  apiKey: process.env.TAX_ENGINE_API_KEY,
  // Optional: defaults to "https://vivalatax.com"
});

// 1. Estimate federal tax for a fictional 2025 W-2 return (store: false by default)
const calculation = await client.calculate(SANDBOX_CALCULATE_EXAMPLE);
console.log(calculation);

// 2. Compare federal tax before and after a fictional $25,000 Roth conversion
const rothComparison = await client.compareScenarios(
  SANDBOX_COMPARE_ROTH_EXAMPLE,
);
console.log(rothComparison);
```

### Supported REST Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `getCapabilities(query?)` | `GET /api/v1/capabilities` | Supported tax years, forms, and jurisdictions |
| `getOpenApiSpec()` | `GET /api/v1/openapi.json` | Machine-readable OpenAPI specification |
| `calculate(payload)` | `POST /api/v1/calculate` | Federal and supported state tax estimate (`store: false`) |
| `compareScenarios(payload)` | `POST /api/v1/scenarios/compare` | Compare baseline vs. up to 5 tax scenarios |
| `optimizeStrategy(payload)` | `POST /api/v1/scenarios/optimize` | Search Roth conversion, ISO, or S-corp payroll limits |
| `simulateMultiYearPlan(payload)` | `POST /api/v1/scenarios/multi-year` | Model multi-year 2025/2026 strategies |
| `verifyDraftReturn(payload)` | `POST /api/v1/workpapers/verify` | Compare a draft return line-by-line against fresh math |
| `verifyDraftReturnsBatch(payload)` | `POST /api/v1/workpapers/verify/batch` | Verify up to 100 draft returns in one call |
| `getFilingGuide(payload?)` | `POST /api/v1/filing-guide` | Human filing steps for a reviewed 2026 return |

All `POST` methods automatically set `store: false` and support `idempotencyKey` (`Idempotency-Key` header) and `signal` (`AbortSignal`).

---

## Connect Your AI Agent via MCP

Viva La Tax exposes **8 read-only MCP tools** over Streamable HTTP at `https://vivalatax.com/api/mcp`:

| MCP Tool | Description |
| --- | --- |
| `list_tax_capabilities` | Check available forms, tax years, states, and required facts |
| `calculate_tax_workpaper` | Estimate federal and supported state tax |
| `compare_tax_scenarios` | Compare a baseline return against proposed tax changes |
| `optimize_tax_strategy` | Explore Roth conversions, ISO, or S-corp payroll limits |
| `simulate_multi_year_tax_plan` | Model 2025 and 2026 multi-year strategies |
| `verify_draft_return` | Compare one draft return against a fresh calculation |
| `verify_draft_returns_batch` | Compare up to 100 draft returns in one batch |
| `get_filing_guide` | Retrieve 2026 filing steps for the taxpayer |

### Option A — Remote Streamable HTTP (Codex, VS Code, HTTP MCP Clients)

**Codex CLI:**

```bash
codex mcp add viva-la-tax \
  --url https://vivalatax.com/api/mcp \
  --bearer-token-env-var TAX_ENGINE_API_KEY
```

**VS Code (`mcp.json`):**

```json
{
  "inputs": [
    {
      "type": "promptString",
      "id": "viva-key",
      "description": "Viva La Tax API key",
      "password": true
    }
  ],
  "servers": {
    "viva-la-tax": {
      "type": "http",
      "url": "https://vivalatax.com/api/mcp",
      "headers": {
        "Authorization": "Bearer ${input:viva-key}"
      }
    }
  }
}
```

### Option B — Local Stdio Bridge (`vivalatax-mcp`) for Claude Desktop, Cursor & Stdio Clients

For MCP clients that expect a local stdio command, use the included `vivalatax-mcp` binary (forwards JSON-RPC 2.0 stdin/stdout directly to `https://vivalatax.com/api/mcp`):

```json
{
  "mcpServers": {
    "viva-la-tax": {
      "command": "npx",
      "args": ["-y", "-p", "vivalatax-sdk", "vivalatax-mcp"],
      "env": {
        "TAX_ENGINE_API_KEY": "txe_test_your_sandbox_key"
      }
    }
  }
}
```

Set `VIVALATAX_MCP_URL` (or `TAX_ENGINE_API_URL`) if connecting to a self-hosted VPC deployment.

---

## Runnable Examples

After building (`npm run build`), run any example with a Sandbox or paid API key:

```bash
TAX_ENGINE_API_KEY=txe_test_... node examples/calculate-w2.mjs
TAX_ENGINE_API_KEY=txe_test_... node examples/compare-roth-conversion.mjs
TAX_ENGINE_API_KEY=txe_test_... node examples/verify-1040.mjs
```

---

## Architecture & Licensing

The Viva La Tax calculation engine is a hosted commercial service operated by Utility Fueled LLC ([Pricing](https://vivalatax.com/developers/pricing) · [Terms](https://vivalatax.com/terms) · [Privacy](https://vivalatax.com/privacy)). This repository contains only the public MIT-licensed TypeScript HTTP client (`vivalatax-sdk`), stdio MCP bridge (`vivalatax-mcp`), and fictional Sandbox examples.

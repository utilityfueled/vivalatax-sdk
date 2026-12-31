import assert from "node:assert/strict";
import test from "node:test";
import {
  createVivaLaTaxClient,
  DEFAULT_BASE_URL,
  SANDBOX_CALCULATE_EXAMPLE,
  SANDBOX_COMPARE_ROTH_EXAMPLE,
  SANDBOX_OPTIMIZE_ROTH_EXAMPLE,
  SANDBOX_VERIFY_DRAFT_EXAMPLE,
  VivaLaTaxError,
} from "../dist/index.js";

test("VivaLaTaxClient defaults to https://vivalatax.com, sends Bearer + Idempotency-Key, and defaults store: false", async () => {
  const seen = [];
  const client = createVivaLaTaxClient({
    apiKey: "txe_test_example",
    fetchImpl: async (url, init) => {
      seen.push({ url: String(url), init });
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    },
  });

  await client.getCapabilities({ taxYear: 2025, jurisdiction: "federal" });
  assert.equal(
    seen[0].url,
    `${DEFAULT_BASE_URL}/api/v1/capabilities?taxYear=2025&jurisdiction=federal`,
  );
  assert.equal(seen[0].init.method, "GET");
  assert.equal(seen[0].init.headers.Authorization, "Bearer txe_test_example");

  await client.calculate(
    { taxInput: SANDBOX_CALCULATE_EXAMPLE.taxInput },
    { idempotencyKey: "req-123" },
  );
  assert.equal(seen[1].url, `${DEFAULT_BASE_URL}/api/v1/calculate`);
  assert.equal(seen[1].init.headers["Idempotency-Key"], "req-123");
  assert.equal(JSON.parse(seen[1].init.body).store, false);

  await client.compareScenarios(SANDBOX_COMPARE_ROTH_EXAMPLE);
  assert.equal(seen[2].url, `${DEFAULT_BASE_URL}/api/v1/scenarios/compare`);

  await client.optimizeStrategy(SANDBOX_OPTIMIZE_ROTH_EXAMPLE);
  assert.equal(seen[3].url, `${DEFAULT_BASE_URL}/api/v1/scenarios/optimize`);

  await client.verifyDraftReturn(SANDBOX_VERIFY_DRAFT_EXAMPLE);
  assert.equal(seen[4].url, `${DEFAULT_BASE_URL}/api/v1/workpapers/verify`);

  await client.verifyDraftReturnsBatch({
    items: [
      {
        returnId: "sample-1",
        taxInput: SANDBOX_VERIFY_DRAFT_EXAMPLE.taxInput,
        draftLines: SANDBOX_VERIFY_DRAFT_EXAMPLE.draftLines,
      },
    ],
  });
  assert.equal(seen[5].url, `${DEFAULT_BASE_URL}/api/v1/workpapers/verify/batch`);

  await client.simulateMultiYearPlan({
    year1Baseline: SANDBOX_CALCULATE_EXAMPLE.taxInput,
    year2Baseline: SANDBOX_CALCULATE_EXAMPLE.taxInput,
    strategies: [],
  });
  assert.equal(seen[6].url, `${DEFAULT_BASE_URL}/api/v1/scenarios/multi-year`);

  await client.getFilingGuide();
  assert.equal(seen[7].url, `${DEFAULT_BASE_URL}/api/v1/filing-guide`);

  await client.getOpenApiSpec();
  assert.equal(seen[8].url, `${DEFAULT_BASE_URL}/api/v1/openapi.json`);
});

test("VivaLaTaxClient surfaces structured VivaLaTaxError with Retry-After and Spec Digest", async () => {
  const client = createVivaLaTaxClient({
    baseUrl: "https://vpc.example.invalid///",
    apiKey: "txe_test_example",
    fetchImpl: async (url) => {
      assert.equal(String(url), "https://vpc.example.invalid/api/v1/calculate");
      return new Response(
        JSON.stringify({
          error: "Rate limit exceeded",
          code: "RATE_LIMITED",
          issues: [{ message: "Slow down" }],
        }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "Retry-After": "12",
            "X-Tax-Engine-Spec-Digest": "sha256:abc",
          },
        },
      );
    },
  });

  await assert.rejects(
    () => client.calculate(SANDBOX_CALCULATE_EXAMPLE),
    (err) => {
      assert.ok(err instanceof VivaLaTaxError);
      assert.equal(err.statusCode, 429);
      assert.equal(err.code, "RATE_LIMITED");
      assert.equal(err.retryAfterSeconds, 12);
      assert.equal(err.specDigest, "sha256:abc");
      assert.equal(err.issues.length, 1);
      return true;
    },
  );
});

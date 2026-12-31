import {
  createVivaLaTaxClient,
  SANDBOX_COMPARE_ROTH_EXAMPLE,
} from "../dist/index.js";

const apiKey = process.env.TAX_ENGINE_API_KEY || process.env.VIVALATAX_API_KEY;
if (!apiKey) {
  console.error(
    "Set TAX_ENGINE_API_KEY first. Get a free Sandbox key at https://vivalatax.com/account/api?plan=sandbox",
  );
  process.exit(1);
}

const client = createVivaLaTaxClient({
  apiKey,
  baseUrl: process.env.TAX_ENGINE_API_URL,
});

const result = await client.compareScenarios(SANDBOX_COMPARE_ROTH_EXAMPLE);
console.log(JSON.stringify(result, null, 2));

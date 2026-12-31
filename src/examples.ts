import type {
  CalculateRequest,
  OptimizeStrategyRequest,
  ScenarioCompareRequest,
  TaxInput,
  VerifyDraftReturnRequest,
} from "./types.js";

/**
 * Fictional sample taxpayer input accepted by Viva La Tax Sandbox (`txe_test_*`).
 * Never send real names, SSNs, or EINs in Sandbox or public demos.
 */
export const SANDBOX_TAX_INPUT: TaxInput = {
  taxpayer: {
    taxYear: 2025,
    filingStatus: "single",
    primary: {
      firstName: "Alex",
      lastName: "Sample",
      ssn: "000-00-0001",
      dateOfBirth: "1989-05-12",
    },
    address: {
      street: "1 Example St",
      city: "Austin",
      state: "TX",
      zip: "78701",
    },
  },
  w2s: [
    {
      employer: { name: "Sample Co", ein: "00-0000001" },
      wages: "75000.00",
      federalWithheld: "10000.00",
    },
  ],
};

export const SANDBOX_CALCULATE_EXAMPLE: CalculateRequest = {
  store: false,
  taxInput: SANDBOX_TAX_INPUT,
};

export const SANDBOX_COMPARE_ROTH_EXAMPLE: ScenarioCompareRequest = {
  store: false,
  baseline: SANDBOX_TAX_INPUT,
  scenarios: [
    {
      scenarioId: "roth-25k",
      label: "$25k Roth conversion",
      mutations: [
        {
          kind: "roth_conversion",
          traditionalIraBasis: "0.00",
          yearEndTraditionalIraValue: "0.00",
          amount: "25000.00",
        },
      ],
    },
  ],
};

export const SANDBOX_VERIFY_DRAFT_EXAMPLE: VerifyDraftReturnRequest = {
  store: false,
  taxInput: SANDBOX_TAX_INPUT,
  draftLines: [{ form: "Form 1040", line: "11", amount: "7500.00" }],
};

export const SANDBOX_OPTIMIZE_ROTH_EXAMPLE: OptimizeStrategyRequest = {
  store: false,
  baseline: SANDBOX_TAX_INPUT,
  objective: {
    kind: "max_roth_conversion_to_ceiling",
    ceiling: "target_bracket_rate",
    targetBracketRate: "0.24",
    traditionalIraBasis: "0.00",
    yearEndTraditionalIraValue: "0.00",
  },
};

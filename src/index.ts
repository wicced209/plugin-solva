import { sealRecord, verifyRecord, groundedConsult, solanaDiligence } from "./client.js";

// ElizaOS plugin: actions calling the SOLVA x402 endpoints (an
// MCP-compatible bridge in shape: named actions with JSON in/out).
// Note on naming, stated plainly: CRSMCPAI Alpha's own protocol is the
// Module Context Protocol; this plugin does not claim to be Anthropic MCP.
// Paid x402 services in USDC on Base; newly listed, zero settled
// payments, no customers claimed. Demo first; pre-payment before any
// custom work. Client only: no core, ledger, keys, owner machinery,
// or private corpus is included in this package.
type AnyRuntime = { getSetting?: (k: string) => string | undefined };
const opts = (runtime: AnyRuntime) => ({
  paymentHeader: runtime?.getSetting?.("SOLVA_X402_PAYMENT_HEADER"),
});

function makeAction(name: string, description: string, run: (r: AnyRuntime, o: any) => Promise<unknown>) {
  return {
    name,
    similes: [],
    description,
    validate: async () => true,
    handler: async (runtime: AnyRuntime, _message: unknown, _state: unknown, options: any, callback?: (c: { text: string }) => void) => {
      const result = await run(runtime, options ?? {});
      const text = JSON.stringify(result);
      callback?.({ text });
      return result;
    },
    examples: [],
  };
}

export const solvaPlugin = {
  name: "plugin-solva",
  description:
    "Seal and verify immutable records, run grounded consults, and check token diligence via the SOLVA Agent API (x402, USDC on Base, pay-per-call, no account).",
  actions: [
    makeAction("SOLVA_SEAL_RECORD", "Seal a JSON record into an append-only hash-chained ledger ($0.02/call). Options: {data}.",
      (r, o) => sealRecord(o.data ?? o.text ?? "", opts(r))),
    makeAction("SOLVA_VERIFY_RECORD", "Re-verify a sealed record by block index ($0.005/call). Options: {index}.",
      (r, o) => verifyRecord(Number(o.index), opts(r))),
    makeAction("SOLVA_GROUNDED_CONSULT", "Answer only from supplied sources or honestly abstain ($0.05/call). Options: {question, corpus}.",
      (r, o) => groundedConsult(String(o.question ?? ""), o.corpus ?? [], opts(r))),
    makeAction("SOLVA_TOKEN_DILIGENCE", "Solana token diligence with sourced PASS/CAUTION/AVOID verdict ($0.05/call). Options: {mint}.",
      (r, o) => solanaDiligence(String(o.mint ?? ""), opts(r))),
  ],
  providers: [],
  evaluators: [],
  services: [],
};
export default solvaPlugin;

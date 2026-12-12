// SOLVA x402 client. No wallet is connected and no key is stored by this
// plugin. Payment is the operator's x402 client's job: if the operator has
// already obtained a payment proof for a call, they may pass it via the
// SOLVA_X402_PAYMENT_HEADER setting and it is forwarded as X-PAYMENT.
// Without it, a paid endpoint answers HTTP 402 with the x402 challenge,
// which this client returns verbatim so the agent/operator can pay and retry.
export const SOLVA_BASE_URL = "https://jesse-ai.onrender.com";

export interface SolvaResult {
  status: number;
  paid: boolean;
  body: unknown;
  note?: string;
}

export async function callSolva(
  path: string,
  payload: Record<string, unknown>,
  opts: { baseUrl?: string; paymentHeader?: string; fetchFn?: typeof fetch } = {},
): Promise<SolvaResult> {
  const fetchFn = opts.fetchFn ?? fetch;
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (opts.paymentHeader) headers["X-PAYMENT"] = opts.paymentHeader;
  const res = await fetchFn(`${opts.baseUrl ?? SOLVA_BASE_URL}${path}`, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  let body: unknown = text;
  try { body = JSON.parse(text); } catch { /* keep text */ }
  if (res.status === 402) {
    return {
      status: 402, paid: false, body,
      note: "Payment required (x402, USDC on Base). Pay the challenge with your own x402 client, then retry with the payment proof. This plugin holds no wallet and spends nothing itself.",
    };
  }
  return { status: res.status, paid: res.status >= 200 && res.status < 300, body };
}

export const sealRecord = (data: unknown, o = {}) =>
  callSolva("/agent/ledger/seal", { data }, o); // $0.02
export const verifyRecord = (index: number, o = {}) =>
  callSolva("/agent/ledger/verify", { index }, o); // $0.005
export const groundedConsult = (question: string, corpus: unknown[], o = {}) =>
  callSolva("/agent/consult", { question, corpus }, o); // $0.05
export const solanaDiligence = (mint: string, o = {}) =>
  callSolva("/agent/diligence", { mint }, o); // $0.05
export const evmDiligence = (address: string, network: string, o = {}) =>
  callSolva("/agent/diligence/evm", { address, network }, o); // $0.05

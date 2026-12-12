// Mock-fetch tests: no network, no wallet, nothing spent.
import { test } from "node:test";
import assert from "node:assert/strict";
import { callSolva, sealRecord, verifyRecord, groundedConsult, solanaDiligence } from "../dist/client.js";
import solvaPlugin from "../dist/index.js";

function mockFetch(status, body, capture) {
  return async (url, init) => {
    capture.url = url;
    capture.init = init;
    return { status, text: async () => (typeof body === "string" ? body : JSON.stringify(body)) };
  };
}

test("402 challenge is returned verbatim, unpaid, with honesty note", async () => {
  const cap = {};
  const challenge = { x402Version: 1, accepts: [{ scheme: "exact", network: "base" }] };
  const res = await sealRecord({ hello: "world" }, { fetchFn: mockFetch(402, challenge, cap) });
  assert.equal(res.status, 402);
  assert.equal(res.paid, false);
  assert.deepEqual(res.body, challenge);
  assert.match(res.note, /holds no wallet/);
  assert.equal(cap.url, "https://jesse-ai.onrender.com/agent/ledger/seal");
  assert.deepEqual(JSON.parse(cap.init.body), { data: { hello: "world" } });
  assert.equal(cap.init.headers["X-PAYMENT"], undefined);
});

test("payment proof header is forwarded when the operator supplies one", async () => {
  const cap = {};
  const res = await verifyRecord(7, { fetchFn: mockFetch(200, { ok: true }, cap), paymentHeader: "proof-123" });
  assert.equal(res.status, 200);
  assert.equal(res.paid, true);
  assert.equal(cap.init.headers["X-PAYMENT"], "proof-123");
  assert.deepEqual(JSON.parse(cap.init.body), { index: 7 });
});

test("consult and diligence hit their endpoints with the right payloads", async () => {
  const cap1 = {}, cap2 = {};
  await groundedConsult("q?", [{ text: "source" }], { fetchFn: mockFetch(200, {}, cap1) });
  assert.equal(cap1.url, "https://jesse-ai.onrender.com/agent/consult");
  assert.deepEqual(JSON.parse(cap1.init.body), { question: "q?", corpus: [{ text: "source" }] });
  await solanaDiligence("Mint111", { fetchFn: mockFetch(200, {}, cap2) });
  assert.equal(cap2.url, "https://jesse-ai.onrender.com/agent/diligence");
  assert.deepEqual(JSON.parse(cap2.init.body), { mint: "Mint111" });
});

test("non-JSON bodies are kept as text; errors are not marked paid", async () => {
  const res = await callSolva("/agent/consult", {}, { fetchFn: mockFetch(500, "boom", {}) });
  assert.equal(res.body, "boom");
  assert.equal(res.paid, false);
});

test("plugin exposes exactly the four SOLVA actions", async () => {
  assert.equal(solvaPlugin.name, "plugin-solva");
  assert.deepEqual(
    solvaPlugin.actions.map((a) => a.name),
    ["SOLVA_SEAL_RECORD", "SOLVA_VERIFY_RECORD", "SOLVA_GROUNDED_CONSULT", "SOLVA_TOKEN_DILIGENCE"],
  );
  for (const a of solvaPlugin.actions) assert.equal(await a.validate(), true);
});

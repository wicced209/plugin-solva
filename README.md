## Endpoint pointers (updated 2026-12-12)

- **Primary (AWS):** https://18-225-79-249.sslip.io
- Health: https://18-225-79-249.sslip.io/health
- MCP bridge: https://18-225-79-249.sslip.io/mcp
- **Backup (Render):** https://jesse-ai.onrender.com

Use the AWS primary endpoint first; fall back to the Render backup only if AWS is unreachable. Machine-readable pointers are in `endpoints.json`.

# plugin-solva

ElizaOS actions calling the SOLVA Agent API — an MCP-compatible bridge in
shape (named actions, JSON in/out). Stated plainly: CRSMCPAI Alpha's own
protocol is the Module Context Protocol; this plugin does not claim to be
Anthropic MCP.

![SOLVA banner](images/banner.jpg)

## Actions

- `SOLVA_SEAL_RECORD` — seal a JSON record into an append-only,
  hash-chained ledger ($0.02/call). Options: `{ data }`.
- `SOLVA_VERIFY_RECORD` — re-verify a sealed record by block index
  ($0.005/call). Options: `{ index }`.
- `SOLVA_GROUNDED_CONSULT` — answer only from supplied sources, or
  honestly abstain ($0.05/call). Options: `{ question, corpus }`.
- `SOLVA_TOKEN_DILIGENCE` — Solana token diligence with a sourced
  PASS/CAUTION/AVOID verdict ($0.05/call). Options: `{ mint }`.

Endpoints and current prices:
https://wicced209.github.io/jesse-ai-website/agent-api.html

## Payment honesty

This plugin holds no wallet, stores no key, and spends nothing itself.
A paid call without a payment proof returns the HTTP 402 x402 challenge
verbatim; the operator's own x402 client pays (USDC on Base) and retries,
optionally passing the proof via the `SOLVA_X402_PAYMENT_HEADER` setting.
No account or API key is needed for the endpoints themselves.

## Install

npm publish is pending — this package is not on npm yet. Until the
publish sitting, use it from source:

```sh
git clone <this-repo>
cd plugin-solva
npm install
npm test
npm run build
```

Then register the default export (`solvaPlugin`) with your ElizaOS agent
the way your ElizaOS version registers plugins. The plugin object exposes
`name`, `description`, and `actions`; each action handler reads its
options object and returns the JSON result (also passed to the callback
as text).

## Honest limits

- Demo / early client code, not a production SDK. No audit claim.
- The paid x402 services behind these actions are newly listed with
  zero settled payments and no customers claimed. Prices above are the
  listed per-call prices; the live discovery document is the authority.
- There is no testnet deployment of the API. The unpaid call returning
  the HTTP 402 challenge is the safe trial — it costs nothing.
- The tests in `test/` use a mock `fetch`; they prove request shape and
  402 handling locally and never touch the network or spend anything.
- Do not use this plugin for self-payment, wash volume, or manufactured
  settlement.
- Client only: this repository contains no CRSMCPAI Alpha or Jesse AI
  core source, no ledger, no keys, no owner machinery, and no private
  corpus. The SOLVA Agent API itself is a hosted service governed by its
  published terms.
- Terms for custom work beyond the public plugin: demo first,
  pre-payment, then work. Jesse never finances a client's job.

## Author

Jesse Armando Martinez Junior (GitHub wicced209), legally blind, builds
by voice.

## License

MIT — see LICENSE. Trademark reserved — see NOTICE.

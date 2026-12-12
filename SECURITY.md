# Security

- This plugin holds no wallet, stores no key, and spends nothing itself.
  Never put a private key or seed phrase in its settings. The only
  setting is `SOLVA_X402_PAYMENT_HEADER`, an x402 payment proof your own
  client already obtained; treat it as sensitive and do not commit it.
- The API never asks for your key or seed — only a signed x402 payment
  authorization for the exact quoted amount. Any site asking for a seed
  phrase in SOLVA's name is a phish.
- Verify the HTTP 402 challenge before paying: asset is USDC on Base,
  amount matches the listed price, and the payee matches the discovery
  document at the API origin.
- Report vulnerabilities privately to the contact in the discovery
  document. Do not open public issues with exploit detail.

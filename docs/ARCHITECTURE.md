# ProofVault architecture

The SHA-256 digest is a fixed 32-byte value, so it maps directly to the contract's `bytes32` key. Registration is a wallet-signed transaction. No backend trust assumption is required for verification: the frontend calls the contract's view methods through the user's injected provider.

`DocumentRegistered(hash, owner, timestamp)` is indexed by both hash and owner, supporting future explorer or analytics integrations. The Express API is deliberately read-only and optional; the UI can perform all core user operations with just the contract address.

## Operational checklist

- Pin Node.js and dependency versions in your deployment pipeline.
- Set precise production `FRONTEND_ORIGIN` in the API.
- Use a separate, funded deployment account; do not reuse a personal wallet private key in a hosted environment.
- Monitor RPC availability and add a fallback RPC provider for production use.

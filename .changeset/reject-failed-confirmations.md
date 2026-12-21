---
'@solana/wallet-standard-wallet-adapter-base': patch
---

Reject `signAndSendTransaction` when confirmation reports an execution error. The error message includes the transaction signature and the failure reported by the network.

---
status: pending
platform: x
topic: tech/AI
created: 2026-11-27
source: https://www.anthropic.com/research/migrating-api-to-rust
---
Anthropic moved its main API from Python to Rust without taking it offline. It says the new version uses about 70% less CPU per request and answers the first word about 20% faster.

The part worth reading is how they trusted it. They ran live traffic through the old and new versions side by side, logged every difference, and had AI agents fix each one. The old API was the checker.

Writing the new code was quick. Proving it behaved the same was the hard part.

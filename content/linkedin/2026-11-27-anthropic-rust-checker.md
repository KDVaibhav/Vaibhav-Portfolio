---
status: pending
platform: linkedin
topic: tech/AI
created: 2026-11-27
source: https://www.anthropic.com/research/migrating-api-to-rust
---
Anthropic rewrote the API that serves Claude, from Python to Rust (a faster, lower-level language), with no downtime.

Its own figures: about 70% less CPU per request and about 20% lower median time to first token (how long before the first word of an answer appears).

What stood out to me is how they checked the work. Claude wrote a first version of the core request path in about a week. Trusting it took much longer, because the old API kept changing, Claude's replies can differ run to run, and they could not read customer requests.

So they used the live API as the checker. They ran real traffic through both versions side by side (called shadowing), recorded each difference, and sent agents to fix them.

The lesson for anyone shipping AI-written code: the bottleneck moves from writing to checking. A way to test against production is worth more than a faster draft.

Source: Anthropic, "Migrating our Messages API to Rust", Nov 25, 2026. The numbers are Anthropic's own; I have not seen an outside test.

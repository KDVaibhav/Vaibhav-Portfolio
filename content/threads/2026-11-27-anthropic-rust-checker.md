---
status: pending
platform: threads
topic: tech/AI
created: 2026-11-27
source: https://www.anthropic.com/research/migrating-api-to-rust
---
Anthropic moved its main API from Python to Rust with no downtime. Its own numbers: about 70% less CPU per request. The interesting part is the checking. They ran live traffic through old and new side by side and had agents fix every difference. The old API was the test.

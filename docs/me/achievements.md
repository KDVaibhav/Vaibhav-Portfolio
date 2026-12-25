# Achievements ledger

"I have done so much in my life but things are scattered" (2026-10-14). This
is the gathering place. One entry per achievement, newest first.

Format:

```
### YYYY or YYYY-MM-DD - short title
- what: one or two lines, his words where possible
- evidence: link or "none yet"
- grade: [A] approved by him | [?] told or found but not yet confirmed
- public-ok: yes | no | ask (stealth check: no brrainy or equibrik link)
```

Rules: nothing is invented here. An entry without his confirmation stays `[?]`
and never reaches a draft. `public-ok: no` entries stay in this private repo
only.

## Entries

Gathered 2026-10-14 from his CV (Drive, cv_Vaibhav_Agrawal_SDE.pdf, Sept
2026), his Gmail and his GitHub, under his option-B approval. He approved
entries the same day: grades and public-ok flags reflect his decisions.
Skipped at his direction (2026-10-14, do not re-propose): Young Scholars'
2021 Research Paper Competition, ENDURO 2020 certificate.

### 2026-10-19 - Cut database transaction hold time from ~7s to a few ms
- what: In his words (WhatsApp, 2026-10-19): "I reduced the transaction time
  from ~7s to just few ms." Source metric: db_transaction_held_ms, read live
  from Prometheus. Full distribution he supplied:

  | threshold | transactions | cumulative |
  | --- | --- | --- |
  | <= 10 ms | 17,691 | 96.13% |
  | <= 50 ms | 18,384 | 99.89% |
  | <= 500 ms | 18,404 | 100% |
  | > 2 s | 0 | - |

  The arithmetic that makes it matter (his words): Postgres forks an OS
  process per connection. max_connections = 100, ~31 taken by other roles,
  so ~70 for the entire platform: 12 services, every user, every background
  job. Holding 7s per operation: 70 / 7 ~= 10 operations/second
  platform-wide. Holding 4.69 ms: 70 / 0.0047 ~= 14,900 operations/second.

  The symptom it caused (real, separate metric, his words): from the job
  table, dispatched_at -> finished_at, so it includes queue wait -
  extract.facets avg 4.0s / p95 247s; extract.entities avg 17.7s / p95 108s;
  finalize (no network call) avg 119ms / p95 248ms. "finalize is the honest
  floor - the one step that calls nothing external. Those jobs weren't slow;
  they were parked behind the connection ceiling."
- evidence: his WhatsApp message 2026-10-19 13:12 IST; he said a detailed doc
  with the numbers is coming. Awaiting that doc before any number is final.
- grade: [?] told by him, detailed doc pending
- public-ok: RULED 2026-10-19 13:14 IST - option A: unnamed engineering
  lesson only. No brrainy/product name, no service or user counts, no
  platform numbers (not 7s, not 4.69ms, not 96%, not the job timings).
  Generic worked arithmetic is allowed when framed as illustrative, not his
  system. Draft staged at content/x/2026-10-19-connection-hold-time.md. Standing stealth rule: no brrainy or
  EquiBrik facts or numbers in personal content, even unnamed. This is
  brrainy engineering telemetry (Prometheus metric name, connection math, job
  names), so it cannot go into any draft until he rules on whether and how it
  may be anonymised. His own caveat to keep with any future use: "Say this
  is capacity arithmetic, not a load test. We measured hold time; we did not
  measure throughput end-to-end. Real throughput is also bounded by CPU and
  the AI providers. If you want one line: 'the connection ceiling stopped
  being the bottleneck.'"

### 2025-04 - IIT Kharagpur, Integrated MSc in Physics
- what: Five-year integrated Master of Science, Physics, Dec 2020 - Apr 2025.
- evidence: CV; IIT KGP alumni-office and registrar threads in Gmail (2021-2026).
- grade: [A] (approved by him 2026-10-14)
- public-ok: yes (his decision 1A, 2026-10-14)

### 2025-08 (ongoing) - Backend Engineer at WareIQ (YC S20)
- what: Built an agentic engineering/QA harness that freed 5 engineers and cut
  tech-team costs 40%; core systems serving ~7L orders/month, 99.5% fewer
  Shopify API calls; surcharge platform across 9+ microservices, 125+ clients,
  contributed to ~17% revenue growth.
- evidence: CV.
- grade: [A] (approved by him 2026-10-14)
- public-ok: yes (his decisions 1A and 2A, 2026-10-14)

### 2025-12 - Cofounded EquiBrik (real-estate tokenization and intelligence)
- what: Cofounder/engineer, Aug-Dec 2025; distributed execution platform over
  a device/proxy fleet; multi-source property-data consistency layer.
- evidence: CV; github.com/KDVaibhav/Equibrik (private); equibrik.com.
- grade: [A] (CV-verified 2026-10-14; approved by him as private-verified)
- public-ok: no, forever (his decision 1A, 2026-10-14)

### 2026-05 (ongoing) - Founded brrainy
- what: Founder/engineer; agentic memory platform; led 4 interns across
  product, marketing and sales.
- evidence: CV; brrainy.com.
- grade: [A] (CV-verified 2026-10-14; approved by him as private-verified)
- public-ok: no, forever (his decision 1A, 2026-10-14)

### 2024-12 - Full Stack Developer Intern, Deepgrid Datacentre
- what: Oct-Dec 2024; modular e-commerce backend, 450+ APIs, <50ms latency on
  critical paths, Docker + CI/CD, direct client work.
- evidence: CV.
- grade: [A] (approved by him 2026-10-14)
- public-ok: yes (his decision 1A, 2026-10-14)

### 2023-02 - Teaching and mentorship at IIT KGP
- what: Assisted 100+ students in the summer course "Algorithms for Text
  Analytics" (Aug 2022 - Feb 2023).
- evidence: CV.
- grade: [A] (approved by him 2026-10-14)
- public-ok: yes (his decision 1A, 2026-10-14)

### 2021-08 - Content Development (Physics) internship, Doubtnut
- what: Selected via Internshala for a physics content-development internship.
- evidence: Gmail, Internshala selection email, 2021-08-27.
- grade: [A] (approved by him 2026-10-14)
- public-ok: yes (his decision 1A, 2026-10-14)

### Offers received (not roles; logged at his approval)
- Transenigma Pvt Ltd, internship + offer letter, May 2025 (Gmail).
- WareIQ offer letter (Drive PDF).
- Scale AI offer letter mail (Drive PDF).
- grade: [A] (approved by him 2026-10-14)
- public-ok: yes (his decision 1A, 2026-10-14)

### Public GitHub portfolio
- what: 20+ public projects (AI tools, apps, an IIT JEE result checker, a
  real-time editor, a crowdfunding app) at github.com/KDVaibhav.
- evidence: live GitHub API, 2026-10-14.
- grade: [A] (approved by him 2026-10-14)
- public-ok: yes (his decision 1A, 2026-10-14)

## Skipped (his call, 2026-10-14; do not re-propose)

- Young Scholars' 2021 Research Paper Competition (Gmail, 2021-01-12)
- ENDURO 2020 certificate (Gmail, 2020-12-29)

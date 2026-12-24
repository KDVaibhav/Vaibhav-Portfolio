# WareIQ hackathon: Agentic GTM pitch deck

Deck for the WareIQ hackathon pitch (also usable to walk a manager through the idea). Shows what this hackathon builds and the full system it grows into.

- `agentic-gtm-wareiq-pitch.pptx`: editable deck, v17: 10 main slides + 3 backup (pipeline detail with tags, full architecture, 93-store Find test). One iso scene per slide, WareIQ public-site palette (navy 034D83, cyan 46C1D4, greys), Arial. Scenes: `python3 scenes4.py` (needs iso.py, iso2.py), then `node build-deck.js`.
- `agentic-gtm-wareiq-pitch.pdf`: same deck as PDF.
- `build-deck.js`: generates the deck (pptxgenjs, run `node build-deck.js`). Visuals in `img/` come from `iso.py`, `iso2.py` and `scenes.py` (Python + Pillow, run `python3 scenes.py` first).

Rules for this deck: public data only, no WareIQ internal numbers, no impact figures until WareIQ gives baseline data. Real cold email needs legal review, so the demo is dry-run.

Sources for numbers on slides: India Shopify store count (about 123,000 to 131,000) is a third-party estimate from Store Leads and Installmap. The 22-store scan (about 45% shipping-stack signal, about 20% aggregator visible) is a small test of big brands run on 2026-11-23.

- `find-test/`: 93-store Find test run 2026-11-25 (scan2.py, results scan2.json). Public pages only: homepage and shipping policy text. Brand lists from MerchantData leaderboards.

# AIK Circular Consumption Calculator (Demi map)

Repo: [henricbarkman/aik-circular-consumption-calculator](https://github.com/henricbarkman/aik-circular-consumption-calculator)

AIK-delprojekt (AI för klimatet).

## What this is

Open-source tool that calculates climate-impact savings from circulating products (borrow, rent, second-hand) instead of buying new. Currently exists only as a Custom GPT — this repo is the staging ground for a real implementation.

## Canonical docs

- [README.md](README.md) — public-facing overview, status, roadmap
- [docs/PROMPT.md](docs/PROMPT.md) — full GPT prompt with step-by-step methodology (the source of truth for the calculation logic)

## Links

- Notion: https://www.notion.so/35cb0484bfa48188bb0bff6fab4396e6
- Drive: (set after first /project create completes)
- Live: https://ccc.henricbarkman.se (Cloudflare Pages project `ccc`, pages.dev name `ccc-cqo`). The old swinga.coop/calculator page is no longer ours to maintain.
- Custom GPT (live): https://chat.openai.com/g/g-8E20qS8aO-circular-consumption-calculator
- Parent (generalassistant): `~/generalassistant`

## Related

- [SwingaOrg/app](https://github.com/SwingaOrg/app) — the cooperative platform that the calculator is associated with
- Distinct from [henricbarkman/zaid](https://github.com/henricbarkman/zaid) (climate impact of municipal measures, not consumer products)
- Distinct from [henricbarkman/aida-klimatkalkyl](https://github.com/henricbarkman/aida-klimatkalkyl) (renovations, not consumption)

## Stakeholders / users mentioned

- **Vasco** (Smarta Kartan Göteborg) — wants the calculator for their platform; aktiv Notion-task to send it to him
- **Anna** — also receiving early access
- LinkedIn / Instagram / YouTube — eventual public-spread channels

## What swinga.coop/calculator actually runs (checked 2026-09-30)

- The chat on the page is a Wix HTML embed titled "AI-chatbot" (`https://www-swinga-coop.filesusr.com/html/421b25_75de7b3c59f2b02dd7230b41a7a6e528.html`, loads lazily on scroll). It loads a third-party widget from AgentiveHub (agentivehub.com, a no-code agent platform): `https://agentivehub.com/production.bundle.min.js` with `assistantId: eb5d48d8-99a7-48b2-b211-1a65d173e774`. That script returns 404, so the calculator never renders. The agent itself lives in Henric's Agentive account, not in any repo.
- The "Press here to use the custom GPT" link points to `g-8E20qS8a0` (digit zero), which is 404. The live GPT is `g-8E20qS8aO` (capital O).
- Wix site revision 1436 was unchanged between March and September 2026, so the page broke because the widget script went away, not because anyone edited the page.
- No Lovable/Antigravity code for the calculator was found: not in any GitHub repo (henricbarkman, SwingaOrg), not in Demi's Drive view, not in mail. `henricbarkman/AI-for-Climate` is AIda's predecessor, not this.

## Deploy

Static, no build. Always through the script:

```
/home/henric/generalassistant/projects/aik-circular-consumption-calculator/bin/deploy.sh
```

It copies `app/` to a temp dir, replaces every `?v=dev` with a fingerprint of the files, refuses to deploy if any local script, stylesheet or import is unstamped, and runs `wrangler pages deploy` from `/tmp` (so wrangler does not autogenerate `wrangler.jsonc` in the repo). Why: the henricbarkman.se zone's Browser Cache TTL keeps `.js`/`.css` in browsers for four hours whatever `app/_headers` says, while HTML is always fresh. A plain deploy therefore ran new HTML against old cached scripts, crashed, and showed empty headings (2026-09-30). New imports need `?v=dev` too; the script fails loudly if one is missing.

After the upload it polls the live site (up to five minutes) until the page names the new stamp and every stamped file hashes to the local copy, and exits 1 if it never does. Right after a deploy Pages has served an old file under the new stamp, and the browser then kept it for four hours (2026-10-16). As a second guard the page heals itself: if a module fails to load it refetches the stamped files with `cache: 'reload'` and reloads, after 0, 20 and 60 seconds, at most three times per tab, showing "Sidan uppdaterades nyss". The list of files it refetches is written into `index.html` by the script (`CCC_ASSETS`).

Preview first when the change is visible: `bin/deploy.sh --preview <name>` deploys to the Pages branch `<name>` at `https://<name>.ccc-cqo.pages.dev`, not production, and polls that address. The page is embedded by Arvika and Smarta Kartan, so production waits for Henric's yes. `CCC_DRY_RUN=1` stamps and stops before wrangler.

Never pass `--force` again: it was needed once to create the project on classic Pages instead of letting wrangler 4.144 delegate to Workers (which the Pages token cannot do). Smoke test https://ccc.henricbarkman.se after every deploy.

## Status

CCC is live, desktop-first, with sourced factors and hand-worked tests (`node --test tests/*.test.mjs`). Henric's decisions 2026-09-30: name CCC, no mention of or link to Swinga, replacement share 50 %, car factor 0.17. Progress log: PROGRESS.md.

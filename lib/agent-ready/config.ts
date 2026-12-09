import type { SiteConfig } from './index'

/**
 * Site config for agent-ready. Fields marked _generated are seeds from
 * properties.graph.json and the live page. A human owns the summary and the
 * contact; a guessed inbox here becomes a false disclosure on every manifest.
 */
const config: SiteConfig = {
  "id": "realityarchitect",
  "name": "RealityArchitect",
  "canonical": "https://www.realityarchitect.ai",
  "summary": "The open practice for architecting a life: author the scene you are building toward, bridge to it with skills, systems, reps and bold moves, and keep an honest record of what happens. Local-first, exported as Markdown you own.",
  "summarySource": "measured:meta-description",
  "audience": "tool-users leveling up to system-builders",
  "status": "live",
  "contact": "frank@frankx.ai",
  "contactSource": "measured:mailto",
  "offers": [
    {
      "id": "realityarchitect-vault",
      "name": "RealityArchitect Vault",
      "state": "waitlist",
      "priceBand": "unpriced",
      "url": "/#waitlist",
      "note": "UNGATED"
    }
  ],
  "pages": [],
  "surfaces": {},
  "_generated": {
    "at": "2026-12-09",
    "from": "properties.graph.json + logs/readiness/latest.json",
    "tier": "tier-2",
    "brand": "RealityArchitect",
    "repo": "repos/realityarchitect",
    "readinessPct": 74,
    "readinessGrade": "B",
    "note": "summary, audience and contact are seeds. Replace contact with a real inbox before deploying; a config with an unmonitored address is a disclosure that fails."
  }
}

export default config

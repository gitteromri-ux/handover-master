# French Atelier relay: temporary click-ID record (2026-12-25)

Owner approval: "go relay", 2026-12-25 20:54 IL.

- Project: Vercel `fa-leads-proxy` (team gitter1). Live: `dpl_HEAayDZeWBA24CQ4GKfnbUvexmkt`, release `fa-store-20261225-clicklog`, deployed 20:55 IL.
- Previous: `dpl_95gQ4cdXhQ2qCCzpBarLqWoFjYfd`, release `fa-store-20261224-1`. Go back: `vercel rollback dpl_95gQ4cdXhQ2qCCzpBarLqWoFjYfd --scope gitter1`.
- Source here is the full deployed source. The only change is in `lib/fa-capi.js` (see `CHANGE.diff`): the release label, and one guarded log line that writes the Meta click ID of a `/course-store` PageView to the Vercel runtime log (kept one hour on this plan). Nothing sent to Meta changes. `api/ecomm.js`, `api/leads.js`, `api/ac/event.js`, `lib/click-id.js` and `vercel.json` are byte-identical to the previous deployment.
- Purpose: get the click ID of a real ad click on ad set 120251212250640546 for one owner-ordered test Purchase.
- TEMPORARY. Remove the log line (redeploy the previous source) once the test is read.

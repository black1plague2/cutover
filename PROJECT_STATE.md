# Project state: Codegeist 2026 — Cutover

- Phase: 5 build (Phases 1-3 done; Phase 4 poster deck deferred until the app works, deck not required by rules).
- Idea: Cutover (FABLE_AUDIT.md section B). Architecture: docs/ARCHITECTURE.md.
- Deadline: 23 Dec 2026 01:30 IST. Install test on a clean site target: 14 Dec.
- Blocked on Garv: `aforge login` + `aforge site provision` (see QUESTIONS_FOR_GARV.md). Everything else proceeds offline (unit tests, `aforge lint`).

## L2 acceptance checklist (build loop)
- [ ] Core: ADF parse, section diff, SoA cell diff, classification (6 classes), playbook->plan, readiness, gate: unit tested
- [ ] Sample-study button seeds protocol page v1->v2, 4 sites, study project issues
- [ ] Trigger on page update creates draft amendment
- [ ] Plan review with class override + edit + Approve; queued idempotent issue creation
- [ ] Board: sites x gates matrix, cleared badge, mixed-version days, change list
- [ ] Soft gate on visit issues (issue panel banner + flag)
- [ ] Rovo agent + 5 actions; rovo:mcp exposing read actions; docs/skill.md
- [ ] Works with Rovo absent
- [ ] Empty, loading, error states; impeccable audit passes
- [ ] aforge lint clean; security audit (scopes minimal, no egress) no open HIGH
- [ ] Judge setup guide <= 6 steps; install link tested on second account
- [ ] README (layman + Mermaid), demo script, video < 5 min

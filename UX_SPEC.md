# UX_SPEC.md — product design specification (implemented, including overview dashboard)

Status after Milestone 7 (2026-12-06): the workflow screens plus an Overview dashboard at `/` are implemented. Profile management stays at `/profile`. The dashboard reuses the existing profile, matches, drafts and outreach-events APIs read-only, aggregates them client-side, and every metric is derived from that real data or shown as an explicit empty/unavailable state. Premium UI library work (VengeanceUI/shadcn/animation) remains deliberately deferred.

UI/UX is brownie points in the brief; the working flow comes first. Strong UI is pursued only after the core journey works. See [DEVELOPMENT.md](./DEVELOPMENT.md).

## Design direction

- Clean, calm, editorial workspace: white/near-white surfaces, dark text, one restrained accent (indigo) plus a teal success tone.
- Density: compact list views for ranking, generous spacing in the draft editor.
- Trust cues: every founder claim shows its source; email status says "not verified" plainly.
- Tone: "Review before you send" is visible, not hidden behind a setting.

## Design tokens (proposed)

| Token | Value |
| --- | --- |
| `--background` | `#F8FAFC` |
| `--surface` | `#FFFFFF` |
| `--foreground` | `#0F172A` |
| `--muted` | `#64748B` |
| `--border` | `#E2E8F0` |
| `--primary` | `#4F46E5` |
| `--primary-foreground` | `#FFFFFF` |
| `--success` | `#0D9488` |
| `--warning` | `#B45309` |
| `--danger` | `#DC2626` |
| Spacing scale | 4 / 8 / 12 / 16 / 24 / 32 / 48 px |
| Radii | 8 px cards, 6 px controls, 999 px badges |
| Type | System UI sans; 14 px body, 20–28 px headings, tabular numerals for scores |
| Focus ring | 2 px primary outline, 2 px offset |

Implementation note: tokens are currently expressed as Tailwind utility classes (slate/indigo/teal) in `frontend/src/components/ui.tsx` and page class names rather than a Tailwind theme extension; values match the table above.

## Page hierarchy and navigation

| Route | Page | Primary action |
| --- | --- | --- |
| `/` | Overview dashboard: welcome/next step, profile completeness, key metrics, top 3 score>0 matches with reasons and evidence links, drafts requiring attention, recent activity, quick actions, guided 7-step journey | Follow the computed next step |
| `/profile` | Add background (upload + manual answers for all four categories + guarded sample-profile prefill) | Save profile facts |
| `/outreach?draft=:draftId` | Draft editor preselected from a dashboard draft link | Edit, save, test-send |
| `/matches` | Top matches (score > 0 only) with weighted reasons and evidence links | Open founder, generate draft |
| `/founders/:founderId` | Founder profile with evidence | Generate draft |
| `/outreach` | Drafts + tracking timeline | Edit, test send, update state |

Sidebar navigation persists across pages (implemented in `App.tsx`; the earlier "no sidebar" draft was superseded): Overview, Background, Discover, Matches, Outreach. The Reachloom logo links to `/`. A breadcrumb shows the current section. All routes are client-side via React Router; API base URL comes from env.

### Overview dashboard (`/`, `DashboardPage.tsx` + pure helpers in `lib/dashboard.ts`)

- Four independent read-only queries (`GET /profile`, `GET /matches`, `GET /drafts`, `GET /outreach/events`); one failing section shows an inline error with Retry and never blanks the page. A `No profile for this session` 404 is treated as the honest empty state, not an error.
- Profile completeness = 6 checks (headline, location, and a confirmed fact in each of education/experience/skills/interests), shown as a labelled progress bar with the per-check breakdown. Unconfirmed facts never count.
- Metrics: completeness %, relevant founders discovered (matches `total`, score > 0 only), drafts awaiting review (status `drafted`, with total), outreach activity (event count, with tracked-state count). Unavailable data shows `—`, not a fabricated number.
- Top matches: score > 0 only, sorted score desc, founder name asc, capped at 3, showing top reasons with evidence links and an inspect link to the founder page.
- Drafts requiring attention: drafted drafts first (newest `updatedAt` first), founder/startup names, status, last-updated, deep link `/outreach?draft=<id>` which preselects that draft in the editor.
- Recent activity: newest events with founder/startup names, type, timestamp and note.
- Guided journey (7 steps): Add background → Confirm facts → Discover relevant founders → Review matches → Generate and edit a draft → Preview or permitted self-test → Track outreach. Completion is derived from actual data (profile present; all facts confirmed; matches total > 0; a draft exists; a draft with version > 1; a recorded `test_sent` event; a recorded contacted/replied/follow-up event). The first incomplete step is marked current. A preview-only check sends nothing and records nothing by design, so step 6 completes only after a permitted test send is recorded — this is stated on the page. The Background → Discover → Review → Track progress bar mirrors the same signals.
- Sample profile: `Try with sample profile` links to `/profile?sample=1`. It only prefills the form (shared `lib/sampleProfile.ts`), shows a "Demonstration sample profile — not saved" banner (with an extra warning when a saved profile already exists), and disables Save until the explicit confirmation checkbox is ticked. Prefilling never calls the create-profile API.

## Component inventory

- `AppShell` — header, nav (Overview first, logo → `/`), breadcrumb, main container.
- `DashboardPage` — welcome/next-step hero, completeness progress, metric pool, top-3 matches, draft attention list, recent activity, quick actions, guided journey. Pure derivations live in `lib/dashboard.ts` (`profileCompleteness`, `topMatches`, `draftsAwaitingReview`, `draftsByAttention`, `guidedSteps`, `workflowProgress`, `isNoProfileError`).
- `sampleProfile` (`lib/sampleProfile.ts`) — shared demonstration profile used by the dashboard link and the profile form guard.
- `Button`, `IconButton`, `Input`, `Textarea`, `Select`, `Checkbox` — shadcn/ui primitives where useful.
- `Card`, `Badge`, `Tabs`, `Dialog`, `Skeleton`, `Toast` — shadcn/ui where useful.
- `ProfileForm` — React Hook Form + Zod; manual facts with add/remove rows.
- `ResumeUpload` — drag/drop or file picker; shows extracted candidate facts as unconfirmed chips.
- `FactChip` — label, confidence, confirm/remove.
- `MatchCard` — founder name, role, startup, score, top 2 reasons, "Why" expander.
- `ScoreBadge` — score with 0.78 formatting and tooltip explaining it is deterministic.
- `ReasonList` — factor label, weight bar, evidence link.
- `EvidenceList` — source type, title, captured date, snippet, external link.
- `FounderProfile` — bio, experience, evidence, email status note.
- `DraftEditor` — subject/body fields, grounding chips, save, test send.
- `StateBadge` — drafted / test_sent / contacted / replied / follow_up.
- `OutreachTable` — responsive list/timeline of founders and states.
- `ErrorState`, `EmptyState`, `LoadingSkeleton`.

## Interaction rules

- Uploaded CV text never appears as a raw display blob; only proposed fact chips.
- Every fact used in matching can be confirmed/edited/deleted; ranking refetches after changes.
- Score expansion shows weights; no unexplained "AI score".
- Draft editor is always editable; save creates a new version. An "unsaved changes" badge appears when the editor differs from the saved draft, and Test send is disabled until edits are saved (test send always uses the saved version).
- Regenerating an existing draft returns the saved draft unchanged — the UI says edits were kept.
- Default is a clearly labelled preview ("Preview only — nothing sent"). If local SMTP is explicitly enabled, the explicit "Send test to my address" button appears and shows `TEST_RECIPIENT_EMAIL`.
- The editor shows an "Evidence behind this draft" panel (founder/startup sources) and the generate response's grounding claims are listed on the founder page.
- The outreach timeline names the founder and startup for every event, shows notes, and the page header summarizes drafts by status with a next-action hint per selected draft.
- Draft generation mode is shown as `template` or `ollama_polished`; never imply AI was used when the template path ran.
- Sample-profile prefill never writes: it only fills the `/profile` form. Saving sample data requires the explicit confirmation checkbox (Save stays disabled otherwise), including when a saved profile already exists — the banner warns that saving would create a new saved profile.
- `/outreach?draft=<id>` preselects that draft from dashboard links; unknown ids are ignored.
- User data is isolated per anonymous demo session; public startup/founder data is read-only. Dashboard queries are read-only GETs and never write.
- State changes are explicit user actions with a toast; history is read-only.

## States

| State | Treatment |
| --- | --- |
| Loading | Skeleton cards/lists; no layout shift; keep nav usable |
| Empty profile | Illustration-free short explanation and the profile CTA |
| Empty matches | "No founders match yet — add more skills or interests" with link to profile |
| Empty drafts | "Generate a draft from a ranked founder" with link to matches |
| Error | Inline message + retry button; use `error.code` mapping; never dump raw stack traces |
| Success | Toast for save/edit/test-send; inline state badge update |
| Partial data | Show "Not sourced" rather than a placeholder value |
| Dashboard section failure | Inline section error with Retry; other sections and metrics stay usable; unavailable metrics show `—` |
| Dashboard empty (no profile) | 0% completeness, 0 metrics, explicit empty states per section, sample-profile action; no-profile 404s are empty states, not errors |

## Responsive behaviour

- Desktop: two-column matches list (list + detail preview); outreach table.
- Tablet: single column; matching cards stack.
- Mobile: cards, sticky bottom action bar in draft editor; tap targets ≥ 40 px; no horizontal scroll except wide tables converted to cards. The dashboard hero, metrics, match/draft/activity columns and guided journey all stack to one column (verified at 390 px, screenshot `13-dashboard-mobile.png`).

## Accessibility

- Semantic headings and landmarks; one `h1` per page.
- All controls labelled; icons decorative unless they carry the only meaning.
- Visible focus rings; keyboard navigation for cards/dialogs; Escape closes dialogs.
- Text contrast ≥ 4.5:1; status conveyed by text and icon, not colour alone.
- Form errors announced via `aria-describedby`; toasts via a polite live region.
- No auto-playing motion; skeletons respect reduced-motion preferences.

## Non-goals

Dark mode, multi-tenant dashboards, drag-and-drop board, rich text email editor, real send flow, mobile app.

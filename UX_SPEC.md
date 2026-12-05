# UX_SPEC.md — product design specification (implemented; overview dashboard is next sprint)

Status after the 2026-12-06 P0 sprint: the five workflow screens, manual four-category entry, sample-profile prefill, weighted/evidence-linked match reasons, grounding display, save-before-send guard and named outreach timeline are implemented. The Founder Intelligence overview dashboard and premium UI work are deliberately deferred to the next sprint.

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
| `/`, `/profile` | Add background (upload + manual answers for all four categories + sample-profile prefill) | Save profile facts |
| `/matches` | Top matches (score > 0 only) with weighted reasons and evidence links | Open founder, generate draft |
| `/founders/:founderId` | Founder profile with evidence | Generate draft |
| `/outreach` | Drafts + tracking timeline | Edit, test send, update state |

Sidebar navigation persists across pages (implemented in `App.tsx`; the earlier "no sidebar" draft was superseded). A breadcrumb shows the current section. All routes are client-side via React Router; API base URL comes from env.

## Component inventory

- `AppShell` — header, nav, progress, main container.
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
- User data is isolated per anonymous demo session; public startup/founder data is read-only.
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

## Responsive behaviour

- Desktop: two-column matches list (list + detail preview); outreach table.
- Tablet: single column; matching cards stack.
- Mobile: cards, sticky bottom action bar in draft editor; tap targets ≥ 40 px; no horizontal scroll except wide tables converted to cards.

## Accessibility

- Semantic headings and landmarks; one `h1` per page.
- All controls labelled; icons decorative unless they carry the only meaning.
- Visible focus rings; keyboard navigation for cards/dialogs; Escape closes dialogs.
- Text contrast ≥ 4.5:1; status conveyed by text and icon, not colour alone.
- Form errors announced via `aria-describedby`; toasts via a polite live region.
- No auto-playing motion; skeletons respect reduced-motion preferences.

## Non-goals

Dark mode, multi-tenant dashboards, drag-and-drop board, rich text email editor, real send flow, mobile app.

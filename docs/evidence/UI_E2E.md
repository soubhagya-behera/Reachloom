# UI E2E evidence

Generated: 2026-12-05T22:18:35.166Z

Base: http://localhost:5173

Result: PASSED

| Step | Detail |
| --- | --- |
| matches_error_state_without_profile | {} |
| screenshot:01-matches-error-no-profile | {} |
| profile_empty_state | {} |
| screenshot:02-profile-empty | {} |
| profile_created | {} |
| screenshot:03-profile-success | {} |
| discover_list | {} |
| screenshot:04-discover | {} |
| discover_empty_search | {} |
| screenshot:05-discover-empty | {} |
| matches_ranked | {} |
| screenshot:06-matches-ranked | {} |
| founder_profile | {} |
| screenshot:07-founder-profile | {} |
| draft_generated | {} |
| screenshot:08-founder-draft-created | {} |
| draft_edited | {} |
| preview_mode | {} |
| outreach_state_recorded | {} |
| screenshot:09-outreach-timeline | {} |
| mobile_viewport | {} |
| screenshot:10-matches-mobile | {} |

Console errors: 2
- Failed to load resource: the server responded with a status of 404 (Not Found)
- Failed to load resource: the server responded with a status of 404 (Not Found)

Failed network requests: 2
- 404 http://localhost:4000/api/matches?limit=50&page=1
- 404 http://localhost:4000/api/profile

Note: the first-session `404 /api/profile` and `404 /api/matches` are intentional empty states (no profile exists yet for a fresh anonymous session). The UI handles them with friendly "Add your background" messages; there are no page errors.

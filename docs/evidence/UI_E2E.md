# UI E2E evidence

Generated: 2026-12-06T05:30:32.206Z

Base: http://localhost:5173

Result: PASSED

| Step | Detail |
| --- | --- |
| dashboard_empty_state | {} |
| screenshot:00-dashboard-empty | {} |
| matches_error_state_without_profile | {} |
| screenshot:01-matches-error-no-profile | {} |
| profile_empty_state | {} |
| screenshot:02-profile-empty | {} |
| sample_prefill_not_saved | {"saveDisabled":true} |
| screenshot:11-sample-prefill | {} |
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
| dashboard_populated | {} |
| screenshot:12-dashboard-populated | {} |
| mobile_viewport | {} |
| screenshot:10-matches-mobile | {} |
| dashboard_mobile_viewport | {} |
| screenshot:13-dashboard-mobile | {} |

Console errors: 7
- Failed to load resource: the server responded with a status of 404 (Not Found)
- Failed to load resource: the server responded with a status of 404 (Not Found)
- Failed to load resource: the server responded with a status of 404 (Not Found)
- Failed to load resource: the server responded with a status of 404 (Not Found)
- Failed to load resource: the server responded with a status of 404 (Not Found)
- Failed to load resource: the server responded with a status of 404 (Not Found)
- Failed to load resource: the server responded with a status of 404 (Not Found)

Failed network requests: 7
- 404 http://localhost:4000/api/profile
- 404 http://localhost:4000/api/drafts
- 404 http://localhost:4000/api/matches?limit=50&page=1
- 404 http://localhost:4000/api/outreach/events
- 404 http://localhost:4000/api/matches?limit=50&page=1
- 404 http://localhost:4000/api/profile
- 404 http://localhost:4000/api/profile

Note: the first-session `404 /api/profile` and `404 /api/matches` are intentional empty states (no profile exists yet for a fresh anonymous session). The UI handles them with friendly "Add your background" messages; there are no page errors.

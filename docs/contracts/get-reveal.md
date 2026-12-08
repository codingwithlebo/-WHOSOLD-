# `get_reveal` API contract

**Status:** Implemented in
`supabase/migrations/20261120100000_round_gameplay.sql` (#61). This page
describes the merged function; the migration is the source of truth.
**Owner:** Mandla Sikhosana (database). **Consumer:** Ntokozo Maselela (reveal
UI, `src/features/reveal/`). **QA:** Malebo Nkuna.
**Scope:** Phase 6, PRD FR-9, FR-10, FR-12.

## Call

`supabase.rpc('get_reveal', { target_round_id })`, made by `getReveal` in
`src/features/round/roundService.ts`. `authenticated` only; `anon` has no
access.

## Behaviour

1. The caller must be a member of the round's group, otherwise the call fails
   with "Round not found or you are not a member."
2. Before `release_at` (server clock) it fails with "Round results are not
   ready yet." No outcome, fund or member data is returned.
3. From `release_at` on, it resolves the round if nobody has yet
   (`private.resolve_round`: idempotent, takes a row lock) and returns one row.

## Response

| Field                 | SQL type      | Meaning                                                              |
| --------------------- | ------------- | -------------------------------------------------------------------- |
| `outcome`             | `text`        | `intact`, `doubled` (shown as **Grown**) or `lost`                   |
| `starting_fund_cents` | `bigint`      | Fund snapshot when the round started                                 |
| `final_fund_cents`    | `bigint`      | Same for `intact`, ×2 for `doubled`, 0 for `lost`                    |
| `released_at`         | `timestamptz` | The round's scheduled `release_at`                                   |
| `members`             | `jsonb`       | Array of `{ display_name, result }`, one per current group member    |

`result` is `passed`, `doubled_and_won` or `doubled_and_lost`. Non-responders
are `passed`; an unfinished quiz is `doubled_and_lost`.

Never returned: quiz questions, answers, per-question results or scores.

## How the UI uses it

There is no separate reveal URL. `/groups/:groupId/round` polls
`get_group_round` every 10 seconds and shows:

| Round `status` | Screen                                                           |
| -------------- | ---------------------------------------------------------------- |
| `open`         | Double or Pass (`RoundPage`)                                     |
| `closed`       | Release countdown (`RevealPage`); `get_reveal` is **not** called |
| `resolved`     | Outcome, fund before/after and named breakdown (`RevealPage`)    |

[README.md](https://github.com/user-attachments/files/35541221/README.md)
# Coy · Discover tab

A swipe-based discovery feature for Coy, built as a standalone app: a tab bar with a blank **Home** placeholder and a working **Discover** tab. Likes stay secret until they are mutual.

**Stack:** Next.js 14 (App Router, mobile-first React) · Next.js API routes · JSON-file persistence · no external auth (single logged-in user).

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # backend logic tests (node:test, no extra deps)
npm run build && npm start   # production
```

Swipes and matches persist in `data/db.json` (created on first swipe, git-ignored). On the empty state, **Reset demo data** clears them so you can demo again.

## What's in it

- **36 seeded profiles** (name, age, photo, bio, city/college, interests). Photos are generated SVG placeholders served from `/api/photo/:id`, so everything works offline. 12 of the profiles have already liked you, so matches happen during a demo.
- **Swipe experience:** one card at a time with a peek of the next. Drag on touch or mouse (past ~110px commits), `Like`/`Pass` stamps fade in as you drag, buttons for desktop, and `←` / `→` keys. Short drags snap back. Cards fly off with a rotation, and `prefers-reduced-motion` is respected.
- **Never twice:** a swiped profile is removed from `/feed` server-side, so it stays gone after a reload.
- **Empty state** when the feed is exhausted.
- **Matching:** a match exists only when the user likes someone who already liked them. That moment shows an **It's a match!** screen, and a **Matches** view (inside Discover, with a count badge) lists all mutual matches, newest first.

## API

| Endpoint | Behaviour |
| --- | --- |
| `GET /feed` | `{ profiles }`: profiles not yet swiped on |
| `POST /swipe` `{ profileId, action: "like" \| "pass" }` | `{ match: boolean, profile? }`. `400` on bad input, `404` on unknown profile. Repeating a swipe is idempotent (`alreadySwiped: true`) and can't change the earlier decision |
| `GET /matches` | `{ matches }`: mutual matches only |
| `POST /api/reset` | Demo helper: clears swipes and matches |

`/feed`, `/swipe` and `/matches` are rewritten to `/api/*` (see `next.config.js`).

## The privacy promise

Who liked the user is the one thing the app must never leak:

- The `likesYou` flag exists **only in server code** (`lib/seed.mjs`). `toPublic()` strips it from every profile before any response, and tests assert it never appears in the serialized feed or match payloads.
- `POST /swipe` returns `match: true` only when it is mutual. A like on someone who hasn't liked you looks exactly like any other non-match.
- The feed order is a fixed shuffle, so position gives no hint about who already likes you.
- A pass on someone who liked you never creates a match.

## Code map

```
lib/core.mjs      pure logic: getFeed, applySwipe, getMatches, toPublic (unit-tested)
lib/store.mjs     JSON-file persistence (atomic write via temp file + rename)
lib/seed.mjs      the 36 profiles
app/api/*         route handlers
app/components/   Discover (state), SwipeCard (drag), MatchOverlay
tests/            node --test suite
```

Note: persistence uses the local file system, so run it locally or on a host with a writable disk. Serverless platforms with a read-only file system would need a hosted DB instead (set `DATA_DIR` to a writable path if you only need a demo).

---

## Part A: two feature suggestions

> Written from the assignment's description of Coy's flows (phone OTP login, adding a crush, email verification, invite link, extra slots). Review them against your own walkthrough of the app before submitting.

### 1. A private "interest count" teaser for invited crushes

When someone adds a crush who isn't on Coy yet, the invite link is the only thing that can pull that person in. Today it can only say "someone wants you to try Coy". Let the invite landing page and the follow-up SMS show a **count only**: "3 people on Coy have added you" (never names, hints, or timing). Once the crush signs up and adds people themselves, matches resolve exactly as today.

**Why:** the whole product depends on the crush joining, so the invite is the biggest drop-off point. A number gives curiosity a reason to act without breaking the core promise, because it doesn't identify anyone. It also helps retention for the person who added the crush, since the number going up is proof that waiting is worth it.

### 2. A time-limited icebreaker after a match

After a mutual match, open a lightweight shared moment instead of leaving both people with a notification and nothing to do: a prompt both answer ("Pick a song for this weekend"), revealed once both have replied, with an expiry (say 48 hours) to nudge action.

**Why:** a match is the moment of highest emotion and it currently has no next step, which is exactly when users drift away. Mutual crushes are often shy by definition, so a prompt removes the pressure of writing a perfect first message, and the expiry creates a natural reason to come back.

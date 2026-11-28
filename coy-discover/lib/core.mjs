// Pure backend logic: no I/O, so it is easy to unit-test.
// `db` shape: { swipes: [{ profileId, action, at }], matches: [{ profileId, at }] }

export const emptyDb = () => ({ swipes: [], matches: [] });

/** Strip every server-only field. `likesYou` must NEVER leave the server. */
export function toPublic(profile) {
  const { likesYou, ...safe } = profile; // eslint-disable-line no-unused-vars
  return safe;
}

// Deterministic shuffle so feed order can't hint at who already liked you.
function mulberry32(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffled(list, seed = 2027) {
  const rand = mulberry32(seed);
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Profiles the user has not swiped on yet (public fields only). */
export function getFeed(profiles, db) {
  const seen = new Set(db.swipes.map((s) => s.profileId));
  return profiles.filter((p) => !seen.has(p.id)).map(toPublic);
}

/** Mutual matches, newest first (public fields only). */
export function getMatches(profiles, db) {
  const byId = new Map(profiles.map((p) => [p.id, p]));
  return [...db.matches]
    .sort((a, b) => b.at - a.at)
    .filter((m) => byId.has(m.profileId))
    .map((m) => ({ ...toPublic(byId.get(m.profileId)), matchedAt: m.at }));
}

/**
 * Record a swipe. Returns { db, result } without mutating the input.
 * result: { ok, status, error?, match?, profile?, alreadySwiped? }
 * A match is created only when the user LIKES a profile that already liked the user.
 */
export function applySwipe(profiles, db, profileId, action, now = Date.now()) {
  if (typeof profileId !== 'string' || !['like', 'pass'].includes(action)) {
    return { db, result: { ok: false, status: 400, error: 'Body must be { profileId: string, action: "like" | "pass" }' } };
  }
  const profile = profiles.find((p) => p.id === profileId);
  if (!profile) return { db, result: { ok: false, status: 404, error: 'Profile not found' } };

  const existing = db.swipes.find((s) => s.profileId === profileId);
  if (existing) {
    // Idempotent: a repeated swipe never changes anything.
    const matched = db.matches.some((m) => m.profileId === profileId);
    return {
      db,
      result: { ok: true, status: 200, alreadySwiped: true, match: matched, ...(matched && { profile: toPublic(profile) }) },
    };
  }

  const next = {
    swipes: [...db.swipes, { profileId, action, at: now }],
    matches: [...db.matches],
  };
  const isMatch = action === 'like' && profile.likesYou === true;
  if (isMatch) next.matches.push({ profileId, at: now });

  return {
    db: next,
    result: { ok: true, status: 200, match: isMatch, ...(isMatch && { profile: toPublic(profile) }) },
  };
}

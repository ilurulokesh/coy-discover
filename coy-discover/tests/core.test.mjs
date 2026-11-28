import test from 'node:test';
import assert from 'node:assert/strict';
import { PROFILES } from '../lib/seed.mjs';
import { emptyDb, getFeed, getMatches, applySwipe, toPublic, shuffled } from '../lib/core.mjs';

const likers = PROFILES.filter((p) => p.likesYou);
const nonLikers = PROFILES.filter((p) => !p.likesYou);

test('seed has 30+ complete profiles and some already like the user', () => {
  assert.ok(PROFILES.length >= 30);
  assert.ok(likers.length >= 5 && nonLikers.length >= 5);
  for (const p of PROFILES) {
    for (const k of ['id', 'name', 'age', 'photo', 'bio', 'place']) assert.ok(p[k], `${p.id} missing ${k}`);
    assert.ok(Array.isArray(p.interests) && p.interests.length > 0);
  }
  assert.equal(new Set(PROFILES.map((p) => p.id)).size, PROFILES.length);
});

test('feed never exposes who liked the user', () => {
  const feed = getFeed(PROFILES, emptyDb());
  assert.equal(feed.length, PROFILES.length);
  for (const p of feed) assert.equal('likesYou' in p, false);
  assert.equal(JSON.stringify(feed).includes('likesYou'), false);
  assert.equal('likesYou' in toPublic(PROFILES[0]), false);
});

test('liking someone who liked you creates a match', () => {
  const { db, result } = applySwipe(PROFILES, emptyDb(), likers[0].id, 'like');
  assert.equal(result.match, true);
  assert.equal(result.profile.id, likers[0].id);
  assert.equal('likesYou' in result.profile, false);
  assert.equal(getMatches(PROFILES, db).length, 1);
});

test('liking someone who has not liked you does not match', () => {
  const { db, result } = applySwipe(PROFILES, emptyDb(), nonLikers[0].id, 'like');
  assert.equal(result.match, false);
  assert.equal(result.profile, undefined);
  assert.equal(getMatches(PROFILES, db).length, 0);
});

test('passing never matches, even on someone who liked you', () => {
  const { db, result } = applySwipe(PROFILES, emptyDb(), likers[0].id, 'pass');
  assert.equal(result.match, false);
  assert.equal(getMatches(PROFILES, db).length, 0);
});

test('swiped profiles never reappear in the feed', () => {
  let db = emptyDb();
  ({ db } = applySwipe(PROFILES, db, PROFILES[0].id, 'like'));
  ({ db } = applySwipe(PROFILES, db, PROFILES[1].id, 'pass'));
  const ids = getFeed(PROFILES, db).map((p) => p.id);
  assert.equal(ids.includes(PROFILES[0].id), false);
  assert.equal(ids.includes(PROFILES[1].id), false);
  assert.equal(ids.length, PROFILES.length - 2);
});

test('repeat swipes are idempotent and cannot flip an earlier decision', () => {
  let { db } = applySwipe(PROFILES, emptyDb(), likers[0].id, 'pass');
  const again = applySwipe(PROFILES, db, likers[0].id, 'like');
  assert.equal(again.result.alreadySwiped, true);
  assert.equal(again.result.match, false);
  assert.equal(again.db.swipes.length, 1);
  assert.equal(again.db.matches.length, 0);
});

test('invalid input is rejected', () => {
  assert.equal(applySwipe(PROFILES, emptyDb(), 'nope', 'like').result.status, 404);
  assert.equal(applySwipe(PROFILES, emptyDb(), likers[0].id, 'superlike').result.status, 400);
  assert.equal(applySwipe(PROFILES, emptyDb(), undefined, 'like').result.status, 400);
});

test('applySwipe does not mutate its input db', () => {
  const db = emptyDb();
  applySwipe(PROFILES, db, likers[0].id, 'like');
  assert.deepEqual(db, emptyDb());
});

test('feed order is a stable shuffle that does not group likers together', () => {
  const a = shuffled(PROFILES).map((p) => p.id);
  const b = shuffled(PROFILES).map((p) => p.id);
  assert.deepEqual(a, b);
  const firstTen = shuffled(PROFILES).slice(0, 10);
  const likerCount = firstTen.filter((p) => p.likesYou).length;
  assert.ok(likerCount > 0 && likerCount < 10);
});

test('matches are listed newest first', () => {
  let db = emptyDb();
  ({ db } = applySwipe(PROFILES, db, likers[0].id, 'like', 1000));
  ({ db } = applySwipe(PROFILES, db, likers[1].id, 'like', 2000));
  const ids = getMatches(PROFILES, db).map((m) => m.id);
  assert.deepEqual(ids, [likers[1].id, likers[0].id]);
});

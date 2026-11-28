import fs from 'node:fs';
import path from 'node:path';
import { PROFILES } from './seed.mjs';
import { emptyDb, shuffled, getFeed, getMatches, applySwipe } from './core.mjs';

const DIR = process.env.DATA_DIR || path.join(process.cwd(), 'data');
const FILE = path.join(DIR, 'db.json');

// Shuffle once so every request sees the same stable order.
const PROFILE_LIST = shuffled(PROFILES);

function load() {
  try {
    const raw = JSON.parse(fs.readFileSync(FILE, 'utf8'));
    return { swipes: raw.swipes ?? [], matches: raw.matches ?? [] };
  } catch {
    return emptyDb();
  }
}

function save(db) {
  fs.mkdirSync(DIR, { recursive: true });
  const tmp = `${FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, FILE); // atomic replace, so a crash can't corrupt the file
}

export const feed = () => getFeed(PROFILE_LIST, load());
export const matches = () => getMatches(PROFILE_LIST, load());

export function swipe(profileId, action) {
  const { db, result } = applySwipe(PROFILE_LIST, load(), profileId, action);
  if (result.ok && !result.alreadySwiped) save(db);
  return result;
}

export function reset() {
  save(emptyDb());
}

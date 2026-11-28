'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import SwipeCard from './SwipeCard';
import MatchOverlay from './MatchOverlay';

const EXIT_MS = 260;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(path, options) {
  const res = await fetch(path, { cache: 'no-store', ...options });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export default function Discover({ active }) {
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [feed, setFeed] = useState([]);
  const [matches, setMatches] = useState([]);
  const [view, setView] = useState('swipe'); // swipe | matches
  const [fly, setFly] = useState(null);
  const [matchProfile, setMatchProfile] = useState(null);
  const [toast, setToast] = useState('');
  const busy = useRef(false);
  const toastTimer = useRef();

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3200);
  }, []);

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const [f, m] = await Promise.all([api('/feed'), api('/matches')]);
      setFeed(f.profiles);
      setMatches(m.matches);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const swipe = useCallback(
    async (action) => {
      const profile = feed[0];
      if (!profile || busy.current) return;
      busy.current = true;
      setFly(action);
      const request = api('/swipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileId: profile.id, action }),
      });
      try {
        const [res] = await Promise.all([request, sleep(EXIT_MS)]);
        setFeed((f) => f.filter((p) => p.id !== profile.id));
        setFly(null);
        if (res.match && res.profile) {
          setMatches((m) => [{ ...res.profile, matchedAt: Date.now() }, ...m.filter((x) => x.id !== res.profile.id)]);
          setMatchProfile(res.profile);
        }
      } catch {
        setFly(null); // card slides back; nothing was saved
        showToast('Couldn’t save that swipe. Check your connection and try again.');
      } finally {
        busy.current = false;
      }
    },
    [feed, showToast],
  );

  // Keyboard: ← pass, → like
  useEffect(() => {
    if (!active || view !== 'swipe' || matchProfile) return undefined;
    const onKey = (e) => {
      if (e.key === 'ArrowRight') swipe('like');
      if (e.key === 'ArrowLeft') swipe('pass');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, view, matchProfile, swipe]);

  async function resetDemo() {
    try {
      await api('/api/reset', { method: 'POST' });
      await load();
      setView('swipe');
    } catch {
      showToast('Couldn’t reset. Try again.');
    }
  }

  const top = feed[0];
  const next = feed[1];

  return (
    <div className="discover">
      <header className="discover-head">
        <h1>Discover</h1>
        <div className="seg" role="tablist" aria-label="Discover views">
          <button role="tab" aria-selected={view === 'swipe'} className={view === 'swipe' ? 'on' : ''} onClick={() => setView('swipe')}>
            Swipe
          </button>
          <button role="tab" aria-selected={view === 'matches'} className={view === 'matches' ? 'on' : ''} onClick={() => setView('matches')}>
            Matches
            {matches.length > 0 && <span className="badge">{matches.length}</span>}
          </button>
        </div>
      </header>

      {status === 'loading' && <p className="state">Loading profiles…</p>}

      {status === 'error' && (
        <div className="state">
          <p>We couldn’t load your profiles.</p>
          <button className="btn btn-solid" onClick={load}>Try again</button>
        </div>
      )}

      {status === 'ready' && view === 'swipe' && (
        <>
          {top ? (
            <>
              <div className="deck">
                {next && (
                  <div className="card card-behind" aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="card-photo" src={next.photo} alt="" />
                    <div className="card-shade" />
                  </div>
                )}
                <SwipeCard key={top.id} profile={top} fly={fly} onSwipe={swipe} />
              </div>
              <div className="actions">
                <button className="round pass" onClick={() => swipe('pass')} aria-label={`Pass on ${top.name}`}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
                </button>
                <button className="round like" onClick={() => swipe('like')} aria-label={`Like ${top.name}`}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 21s-7.5-4.6-9.3-9.4C1.5 8.2 3.4 5 6.6 5c1.9 0 3.5 1 5.4 3 1.9-2 3.5-3 5.4-3 3.2 0 5.1 3.2 3.9 6.6C19.5 16.4 12 21 12 21z" />
                  </svg>
                </button>
              </div>
              <p className="hint">Swipe or tap. Likes stay private until they’re mutual.</p>
            </>
          ) : (
            <div className="state empty">
              <h2>You’ve seen everyone for now</h2>
              <p>New people show up here as they join. Your matches are waiting in the meantime.</p>
              <button className="btn btn-solid" onClick={() => setView('matches')}>View matches</button>
              <button className="btn btn-ghost" onClick={resetDemo}>Reset demo data</button>
            </div>
          )}
        </>
      )}

      {status === 'ready' && view === 'matches' && (
        <section className="matches" aria-label="Matches">
          {matches.length === 0 ? (
            <div className="state empty">
              <h2>No matches yet</h2>
              <p>A match appears only when you and someone else both like each other.</p>
              <button className="btn btn-solid" onClick={() => setView('swipe')}>Start swiping</button>
            </div>
          ) : (
            <ul className="match-list">
              {matches.map((m) => (
                <li key={m.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.photo} alt="" />
                  <div>
                    <strong>{m.name}, {m.age}</strong>
                    <span>{m.place}</span>
                    <span className="muted">{m.interests.join(', ')}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {matchProfile && (
        <MatchOverlay
          profile={matchProfile}
          onKeepSwiping={() => setMatchProfile(null)}
          onViewMatches={() => {
            setMatchProfile(null);
            setView('matches');
          }}
        />
      )}

      <div className="toast" role="status" aria-live="polite">{toast}</div>
    </div>
  );
}

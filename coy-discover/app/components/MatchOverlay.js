'use client';

import { useEffect } from 'react';

export default function MatchOverlay({ profile, onKeepSwiping, onViewMatches }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onKeepSwiping();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onKeepSwiping]);

  return (
    <div className="match" role="dialog" aria-modal="true" aria-labelledby="match-title">
      <div className="match-photos">
        <div className="match-photo you">
          <span>You</span>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="match-photo them" src={profile.photo} alt={profile.name} />
      </div>
      <h2 id="match-title">It&rsquo;s a match!</h2>
      <p>You and {profile.name} both liked each other.</p>
      <div className="match-actions">
        <button className="btn btn-solid" onClick={onViewMatches} autoFocus>
          See your matches
        </button>
        <button className="btn btn-ghost" onClick={onKeepSwiping}>
          Keep swiping
        </button>
      </div>
    </div>
  );
}

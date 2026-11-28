'use client';

import { useRef, useState } from 'react';

const THRESHOLD = 110; // px of horizontal drag that commits a swipe

/**
 * One draggable profile card.
 * `fly` ('like' | 'pass' | null) is controlled by the parent so buttons,
 * keyboard and drag all share the same exit animation.
 */
export default function SwipeCard({ profile, fly, onSwipe }) {
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false });
  const start = useRef(null);

  function down(e) {
    if (fly) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { x: e.clientX, y: e.clientY };
    setDrag({ x: 0, y: 0, active: true });
  }
  function move(e) {
    if (!start.current) return;
    setDrag({ x: e.clientX - start.current.x, y: (e.clientY - start.current.y) * 0.25, active: true });
  }
  function up() {
    if (!start.current) return;
    start.current = null;
    if (Math.abs(drag.x) > THRESHOLD) {
      onSwipe(drag.x > 0 ? 'like' : 'pass');
    } else {
      setDrag({ x: 0, y: 0, active: false });
    }
  }

  const dir = fly ?? (drag.x > 0 ? 'like' : drag.x < 0 ? 'pass' : null);
  const strength = fly ? 1 : Math.min(Math.abs(drag.x) / THRESHOLD, 1);

  let transform;
  if (fly) {
    transform = `translate3d(${fly === 'like' ? 140 : -140}vw, 0, 0) rotate(${fly === 'like' ? 24 : -24}deg)`;
  } else {
    transform = `translate3d(${drag.x}px, ${drag.y}px, 0) rotate(${drag.x / 18}deg)`;
  }

  return (
    <article
      className={`card ${drag.active && !fly ? 'is-dragging' : ''}`}
      style={{ transform }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      aria-label={`${profile.name}, ${profile.age}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="card-photo" src={profile.photo} alt="" draggable={false} />
      <div className="card-shade" />

      <span className="stamp stamp-like" style={{ opacity: dir === 'like' ? strength : 0 }}>Like</span>
      <span className="stamp stamp-pass" style={{ opacity: dir === 'pass' ? strength : 0 }}>Pass</span>

      <div className="card-info">
        <h2>
          {profile.name} <span className="age">{profile.age}</span>
        </h2>
        <p className="place">{profile.place}</p>
        <p className="bio">{profile.bio}</p>
        <ul className="chips">
          {profile.interests.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}

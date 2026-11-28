'use client';

import { useState } from 'react';
import Discover from './components/Discover';

const TABS = [
  { id: 'home', label: 'Home', icon: 'M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z' },
  {
    id: 'discover',
    label: 'Discover',
    icon: 'M12 21s-7.5-4.6-9.3-9.4C1.5 8.2 3.4 5 6.6 5c1.9 0 3.5 1 5.4 3 1.9-2 3.5-3 5.4-3 3.2 0 5.1 3.2 3.9 6.6C19.5 16.4 12 21 12 21z',
  },
];

export default function App() {
  const [tab, setTab] = useState('discover');

  return (
    <div className="shell">
      <main className="screen">
        {/* Home is intentionally blank: a placeholder for Coy's existing experience. */}
        {tab === 'home' && <section className="home-blank" aria-label="Home" />}
        {/* Discover stays mounted so swipe progress survives tab switches. */}
        <div hidden={tab !== 'discover'} className="screen-fill">
          <Discover active={tab === 'discover'} />
        </div>
      </main>

      <nav className="tabbar" aria-label="Main">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`tab ${tab === t.id ? 'is-active' : ''}`}
            aria-current={tab === t.id ? 'page' : undefined}
            onClick={() => setTab(t.id)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={t.icon} />
            </svg>
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

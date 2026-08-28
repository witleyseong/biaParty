import { useMemo } from 'react';

const EMOJIS = ['✨', '🎆', '🎇', '💫', '⭐', '💗', '🐾', '💜'];

function randomParticle(i) {
  const angle = Math.random() * Math.PI * 2;
  const distance = 90 + Math.random() * 170;
  const x = Math.cos(angle) * distance;
  const y = Math.sin(angle) * distance;
  return {
    key: i,
    emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
    style: {
      '--x': `${x}px`,
      '--y': `${y}px`,
      '--r': `${Math.round(Math.random() * 360)}deg`,
      animationDelay: `${Math.random() * 0.15}s`,
      fontSize: `${1.1 + Math.random() * 1.1}rem`,
    },
  };
}

export default function PartyBurst() {
  const particles = useMemo(() => Array.from({ length: 26 }, (_, i) => randomParticle(i)), []);

  return (
    <div className="party-burst" aria-hidden="true">
      {particles.map((p) => (
        <span key={p.key} className="party-burst-particle" style={p.style}>
          {p.emoji}
        </span>
      ))}
    </div>
  );
}

// Clean, crisp editorial SVG glyphs & graphic marks — zero floating blobs or AI-cliche shapes.
import React from 'react';

export function DomainIconSvg({ id, size = 20 }) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.1,
    strokeLinecap: 'square',
    strokeLinejoin: 'miter',
    'aria-hidden': 'true'
  };
  switch (id) {
    case 'technology':
    case 'tech':
      return <svg {...props}><rect x="3" y="4" width="18" height="12" /><path d="M8 20h8M12 16v4M9 8.5L6.5 10.5 9 12.5M15 8.5l2.5 2-2.5 2" /></svg>;
    case 'finance':
    case 'business':
      return <svg {...props}><path d="M3 19V5M3 19h18M7 15l4-5 4 3 5-6" /></svg>;
    case 'arts':
    case 'creative':
    case 'design':
      return <svg {...props}><path d="M4 20l4-1 11-11-3-3L5 16l-1 4zM14 6l3 3" /></svg>;
    case 'health':
    case 'healthcare':
      return <svg {...props}><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3z" /></svg>;
    case 'practical':
    case 'engineering':
      return <svg {...props}><circle cx="12" cy="12" r="4" /><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3" /></svg>;
    case 'social':
    case 'education':
      return <svg {...props}><path d="M4 19V5l8 3 8-3v14l-8 3-8-3zM12 8v14" /></svg>;
    case 'science':
      return <svg {...props}><path d="M9 3h6M10 3v6l-6 11h16L14 9V3M7 15h10" /></svg>;
    case 'law':
      return <svg {...props}><path d="M12 3v18M4 7h16M6 7l-3 7h6L6 7zM18 7l-3 7h6l-3-7zM8 21h8" /></svg>;
    case 'environment':
      return <svg {...props}><path d="M4 20C6 10 12 5 20 4c-1 8-6 14-16 16zM4 20l9-9" /></svg>;
    case 'architecture':
      return <svg {...props}><path d="M3 21h18M4 21V9l8-6 8 6v12M9 21v-7h6v7" /></svg>;
    case 'aviation':
      return <svg {...props}><path d="M2 15l20-9-7 15-3-6-10 0z" /></svg>;
    case 'agriculture':
      return <svg {...props}><path d="M12 21V8M12 8C12 4 8 3 4 3c0 4 3 5 8 5zM12 13c0-4 4-5 8-5 0 4-3 5-8 5z" /></svg>;
    case 'defence':
      return <svg {...props}><path d="M12 3 3.5 6v6c0 4.6 3.3 7.8 8.5 10 5.2-2.2 8.5-5.4 8.5-10V6zM8 12l3 3 5-6" /></svg>;
    case 'sports':
      return <svg {...props}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3v18" /></svg>;
    case 'emerging':
      return <svg {...props}><path d="M12 2l3 7h7l-5.5 4.5L18.5 21 12 16.5 5.5 21l2-7.5L2 9h7l3-7z" /></svg>;
    default:
      return <svg {...props}><rect x="4" y="4" width="16" height="16" /><path d="M9 12h6M12 9v6" /></svg>;
  }
}

// Typographic geometric emblem for empty states — crisp print mark, not a clip-art icon
export function EmptyIllustration() {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true">
      <rect x="6" y="6" width="60" height="60" fill="#d1f54f" stroke="#161412" strokeWidth="2.5" />
      <circle cx="33" cy="33" r="14" stroke="#161412" strokeWidth="2.5" fill="#fffcf7" />
      <path d="M43 43l12 12" stroke="#161412" strokeWidth="3.5" strokeLinecap="square" />
    </svg>
  );
}

// Kept as harmless no-ops in case imported elsewhere
export function HeroComposition() { return null; }
export function BannerArt() { return null; }

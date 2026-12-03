"use client";
import React from 'react';
import { ArtworkVariant } from '../../data/pimp-catalog';

interface ArtworkThumbnailProps {
  variant: ArtworkVariant;
  palette: [string, string, string];
  title?: string;
  className?: string;
}

export const ArtworkThumbnail: React.FC<ArtworkThumbnailProps> = ({
  variant,
  palette,
  className = '',
}) => {
  const [bg, primary, secondary] = palette;

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none ${className}`}
      style={{
        background: `radial-gradient(circle at 22% 20%, ${secondary}33 0%, transparent 55%), linear-gradient(135deg, ${bg} 0%, #241221 55%, ${bg} 100%)`,
      }}
    >
      <svg
        viewBox="0 0 320 180"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`grad-${variant}-${primary.replace('#', '')}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={primary} stopOpacity="0.85" />
            <stop offset="100%" stopColor={secondary} stopOpacity="0.25" />
          </linearGradient>
          <radialGradient id={`glow-${variant}-${primary.replace('#', '')}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={primary} stopOpacity="0.55" />
            <stop offset="100%" stopColor={bg} stopOpacity="0" />
          </radialGradient>
        </defs>

        {variant === 'anamorphic' && (
          <>
            <ellipse cx="160" cy="92" rx="140" ry="22" fill={`url(#glow-${variant}-${primary.replace('#', '')})`} />
            <rect x="0" y="88" width="320" height="4" fill={primary} fillOpacity="0.7" />
            <circle cx="95" cy="90" r="26" fill="none" stroke={secondary} strokeOpacity="0.45" strokeWidth="1.5" />
            <circle cx="225" cy="90" r="38" fill="none" stroke={primary} strokeOpacity="0.55" strokeWidth="2" />
            <path d="M20 150 L120 40 L190 40 L290 150 Z" fill={primary} fillOpacity="0.12" />
          </>
        )}

        {variant === 'prism' && (
          <>
            <polygon points="160,22 250,148 70,148" fill={`url(#grad-${variant}-${primary.replace('#', '')})`} fillOpacity="0.42" stroke={primary} strokeOpacity="0.7" strokeWidth="1.5" />
            <polygon points="160,44 218,138 102,138" fill="none" stroke={secondary} strokeOpacity="0.6" strokeWidth="1" />
            <line x1="0" y1="108" x2="132" y2="85" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="2" />
            <line x1="188" y1="85" x2="320" y2="62" stroke={primary} strokeOpacity="0.8" strokeWidth="3" />
            <line x1="194" y1="95" x2="320" y2="118" stroke={secondary} strokeOpacity="0.7" strokeWidth="2.5" />
          </>
        )}

        {variant === 'waveform' && (
          <>
            <rect x="28" y="34" width="264" height="112" rx="10" fill="#161015" fillOpacity="0.45" stroke={primary} strokeOpacity="0.25" />
            <path
              d="M36 90 Q 60 35, 84 90 T 132 90 T 180 90 T 228 90 T 276 90"
              fill="none"
              stroke={primary}
              strokeWidth="2.8"
            />
            <path
              d="M36 90 Q 64 135, 92 90 T 148 90 T 204 90 T 260 90"
              fill="none"
              stroke={secondary}
              strokeOpacity="0.65"
              strokeWidth="1.8"
            />
            <circle cx="84" cy="90" r="4" fill="#ffffff" />
            <circle cx="180" cy="90" r="4" fill={primary} />
          </>
        )}

        {variant === 'orbit' && (
          <>
            <circle cx="160" cy="90" r="72" fill="none" stroke={primary} strokeOpacity="0.25" strokeWidth="1" strokeDasharray="4 4" />
            <ellipse cx="160" cy="90" rx="115" ry="38" transform="rotate(-18 160 90)" fill="none" stroke={primary} strokeOpacity="0.8" strokeWidth="2" />
            <ellipse cx="160" cy="90" rx="95" ry="26" transform="rotate(22 160 90)" fill="none" stroke={secondary} strokeOpacity="0.65" strokeWidth="1.5" />
            <circle cx="160" cy="90" r="22" fill={`url(#grad-${variant}-${primary.replace('#', '')})`} />
            <circle cx="248" cy="60" r="6" fill={primary} />
          </>
        )}

        {variant === 'noir-grid' && (
          <>
            {[40, 80, 120, 160, 200, 240, 280].map((x) => (
              <line key={x} x1={x} y1="0" x2={x} y2="180" stroke="#f2f2f2" strokeOpacity="0.08" strokeWidth="1" />
            ))}
            {[36, 72, 108, 144].map((y) => (
              <line key={y} x1="0" y1={y} x2="320" y2={y} stroke="#f2f2f2" strokeOpacity="0.08" strokeWidth="1" />
            ))}
            <rect x="64" y="38" width="92" height="104" rx="4" fill={primary} fillOpacity="0.65" />
            <circle cx="212" cy="90" r="42" fill={secondary} fillOpacity="0.35" stroke={primary} strokeWidth="2" />
            <rect x="118" y="68" width="128" height="44" rx="22" fill="#161015" fillOpacity="0.7" stroke="#f2f2f2" strokeOpacity="0.35" />
          </>
        )}

        {variant === 'horizon' && (
          <>
            <circle cx="215" cy="68" r="34" fill={`url(#grad-${variant}-${primary.replace('#', '')})`} />
            <path d="M0 112 Q 90 92, 175 110 T 320 102 L 320 180 L 0 180 Z" fill={primary} fillOpacity="0.22" />
            <path d="M0 132 Q 110 118, 210 136 T 320 128 L 320 180 L 0 180 Z" fill={secondary} fillOpacity="0.18" />
            <line x1="0" y1="112" x2="320" y2="112" stroke={primary} strokeOpacity="0.4" strokeWidth="1" />
          </>
        )}

        {variant === 'monolith' && (
          <>
            <polygon points="122,165 142,26 178,26 198,165" fill={`url(#grad-${variant}-${primary.replace('#', '')})`} />
            <polygon points="178,26 198,165 224,155 192,34" fill={secondary} fillOpacity="0.35" />
            <ellipse cx="160" cy="162" rx="108" ry="12" fill={primary} fillOpacity="0.22" />
          </>
        )}

        {variant === 'neon-drift' && (
          <>
            <path d="M-20 140 C 60 30, 140 160, 220 55 S 310 110, 340 40" fill="none" stroke={primary} strokeWidth="5" strokeOpacity="0.8" />
            <path d="M-20 155 C 70 45, 150 175, 230 70 S 310 125, 340 55" fill="none" stroke={secondary} strokeWidth="2.5" strokeOpacity="0.65" />
            <circle cx="220" cy="55" r="24" fill={`url(#glow-${variant}-${primary.replace('#', '')})`} />
          </>
        )}

        {variant === 'studio' && (
          <>
            <circle cx="110" cy="70" r="64" fill={`url(#glow-${variant}-${primary.replace('#', '')})`} />
            <rect x="136" y="42" width="110" height="96" rx="12" fill="#161015" fillOpacity="0.55" stroke={primary} strokeOpacity="0.45" strokeWidth="1.5" />
            <circle cx="191" cy="90" r="26" fill="none" stroke={secondary} strokeWidth="2" strokeOpacity="0.7" />
            <circle cx="191" cy="90" r="10" fill={primary} fillOpacity="0.85" />
          </>
        )}

        {variant === 'terrace' && (
          <>
            <rect x="24" y="42" width="140" height="22" rx="4" fill={primary} fillOpacity="0.55" />
            <rect x="74" y="76" width="168" height="24" rx="4" fill={secondary} fillOpacity="0.45" />
            <rect x="128" y="112" width="168" height="26" rx="4" fill={primary} fillOpacity="0.35" />
            <circle cx="255" cy="48" r="16" fill={primary} fillOpacity="0.75" />
          </>
        )}

        {/* Subtle 35mm film frame corners */}
        <path d="M12 20 L12 12 L20 12" fill="none" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1.2" />
        <path d="M300 12 L308 12 L308 20" fill="none" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1.2" />
        <path d="M12 160 L12 168 L20 168" fill="none" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1.2" />
        <path d="M300 168 L308 168 L308 160" fill="none" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1.2" />
      </svg>
    </div>
  );
};

interface CreatorPortraitProps {
  seed: number;
  palette: [string, string, string];
  name: string;
}

export const CreatorPortrait: React.FC<CreatorPortraitProps> = ({ seed, palette, name }) => {
  const [bg, primary, secondary] = palette;
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className="relative w-full h-full overflow-hidden select-none flex items-center justify-center"
      style={{
        background: `radial-gradient(circle at ${25 + (seed * 13) % 50}% 25%, ${primary}55 0%, ${bg} 72%)`,
      }}
    >
      <svg viewBox="0 0 200 252" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id={`cp-${seed}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={primary} stopOpacity="0.75" />
            <stop offset="100%" stopColor={secondary} stopOpacity="0.3" />
          </linearGradient>
        </defs>
        <circle cx="100" cy="88" r="56" fill={`url(#cp-${seed})`} fillOpacity="0.32" />
        <circle cx="100" cy="88" r="34" fill={primary} fillOpacity="0.25" stroke={primary} strokeOpacity="0.65" strokeWidth="1.5" />
        <path
          d="M36 252 C36 184, 164 184, 164 252 Z"
          fill={secondary}
          fillOpacity="0.22"
          stroke={primary}
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        <text
          x="100"
          y="97"
          textAnchor="middle"
          fill="#f2f2f2"
          fontSize="24"
          fontFamily="'Londrina Solid', sans-serif"
          letterSpacing="2"
        >
          {initials}
        </text>
      </svg>
    </div>
  );
};

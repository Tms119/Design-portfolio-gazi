import React from 'react';
import { CaseStudy } from '../data/portfolio';

export const ScrollTrimSvg: React.FC = () => (
  <svg
    width="100%"
    height="44"
    preserveAspectRatio="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <pattern id="gold-cloud-trim" width="240" height="44" patternUnits="userSpaceOnUse">
        <rect width="240" height="44" fill="#ebe0c4" />
        <path
          d="M0 32 Q30 12 60 26 T120 22 T180 28 T240 22 L240 44 L0 44 Z"
          fill="#d9c38c"
          opacity="0.65"
        />
        <path
          d="M0 18 Q25 6 52 18 T108 16 T168 20 T240 14"
          fill="none"
          stroke="#fcfbe3"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M18 30 Q45 18 76 30 T142 28 T210 31"
          fill="none"
          stroke="#bb9b49"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="88" cy="11" r="2.2" fill="#bb9b49" opacity="0.8" />
        <circle cx="204" cy="10" r="1.8" fill="#8b2a22" opacity="0.4" />
      </pattern>
    </defs>
    <rect width="100%" height="44" fill="url(#gold-cloud-trim)" />
  </svg>
);

export const HeroSumiIllustration: React.FC = () => (
  <svg
    viewBox="0 0 320 380"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="Sumi-e editorial illustration of Gazi Al Sahab"
    style={{ width: '100%', height: 'auto' }}
  >
    {/* Crimson rising sun behind portrait */}
    <circle cx="166" cy="154" r="96" fill="#8b2a22" opacity="0.92" />
    <circle cx="166" cy="154" r="106" stroke="#8b2a22" strokeWidth="1.5" strokeDasharray="8 10" opacity="0.45" />

    {/* Subtle ink-wash cloud behind */}
    <path
      d="M42 252 C74 226, 128 228, 166 244 C212 262, 256 242, 286 226"
      stroke="#2c2c27"
      strokeWidth="3"
      strokeLinecap="round"
      opacity="0.22"
    />

    {/* Floating Figma vector bounding box & nodes */}
    <rect
      x="34"
      y="62"
      width="56"
      height="56"
      rx="4"
      stroke="#2c2c27"
      strokeWidth="1.6"
      strokeDasharray="4 4"
      opacity="0.7"
    />
    <rect x="30" y="58" width="8" height="8" fill="#fcfbe3" stroke="#8b2a22" strokeWidth="2" />
    <rect x="86" y="58" width="8" height="8" fill="#fcfbe3" stroke="#8b2a22" strokeWidth="2" />
    <rect x="30" y="114" width="8" height="8" fill="#fcfbe3" stroke="#8b2a22" strokeWidth="2" />
    <rect x="86" y="114" width="8" height="8" fill="#fcfbe3" stroke="#8b2a22" strokeWidth="2" />
    <text x="51" y="96" fill="#2c2c27" fontSize="18" fontWeight="700" fontFamily="Poppins, sans-serif">
      Fg
    </text>

    {/* Floating Photoshop badge */}
    <rect x="238" y="64" width="46" height="46" rx="8" fill="#1d1b18" />
    <text x="249" y="94" fill="#f6efe0" fontSize="19" fontWeight="700" fontFamily="Poppins, sans-serif">
      Ps
    </text>

    {/* Stylized sumi-e designer silhouette & robe */}
    <path
      d="M72 344 C82 276, 114 248, 160 246 C206 248, 240 278, 250 344 Z"
      fill="#242420"
    />
    {/* Kimono / collar fold */}
    <path d="M126 250 L162 296 L194 250" stroke="#f6efe0" strokeWidth="4" strokeLinecap="round" />
    <path d="M144 268 L178 312" stroke="#8b2a22" strokeWidth="3.5" strokeLinecap="round" />

    {/* Neck & head */}
    <rect x="147" y="216" width="26" height="34" rx="10" fill="#f6efe0" stroke="#242420" strokeWidth="3.5" />
    <path
      d="M112 162 C112 120, 134 98, 160 98 C186 98, 208 120, 208 162 C208 202, 188 228, 160 228 C132 228, 112 202, 112 162 Z"
      fill="#f6efe0"
      stroke="#242420"
      strokeWidth="4"
    />

    {/* Expressive sumi-e spiky brush hair */}
    <path
      d="M104 152 C98 112, 122 82, 158 78 C186 75, 214 96, 216 146 C208 128, 198 118, 184 114 C178 126, 166 130, 156 122 C142 132, 126 134, 114 146 Z"
      fill="#1d1b18"
    />
    <path d="M124 84 C112 68, 132 62, 148 76" stroke="#1d1b18" strokeWidth="5" strokeLinecap="round" />
    <path d="M174 78 C190 60, 208 66, 202 86" stroke="#1d1b18" strokeWidth="5" strokeLinecap="round" />

    {/* Glasses & confident creative expression */}
    <rect x="124" y="150" width="30" height="20" rx="6" fill="#fcfbe3" stroke="#1d1b18" strokeWidth="3.2" />
    <rect x="166" y="150" width="30" height="20" rx="6" fill="#fcfbe3" stroke="#1d1b18" strokeWidth="3.2" />
    <line x1="154" y1="159" x2="166" y2="159" stroke="#1d1b18" strokeWidth="3.2" />
    <circle cx="140" cy="160" r="3.5" fill="#1d1b18" />
    <circle cx="180" cy="160" r="3.5" fill="#1d1b18" />
    <path d="M148 192 Q160 202 174 190" stroke="#1d1b18" strokeWidth="3.2" strokeLinecap="round" />

    {/* Stylus / calligraphy brush held diagonally */}
    <path
      d="M214 294 L274 186"
      stroke="#1d1b18"
      strokeWidth="7"
      strokeLinecap="round"
    />
    <path d="M274 186 L284 166 L268 176 Z" fill="#8b2a22" />

    {/* Ink splatters & hanko red stamp */}
    <circle cx="286" cy="154" r="4.5" fill="#8b2a22" />
    <circle cx="297" cy="144" r="2.2" fill="#2c2c27" />
    <circle cx="62" cy="212" r="3.2" fill="#2c2c27" opacity="0.6" />

    {/* Hanko seal stamp */}
    <rect x="248" y="302" width="34" height="34" rx="4" stroke="#8b2a22" strokeWidth="2.5" fill="rgba(139,42,34,0.08)" />
    <text
      x="265"
      y="324"
      textAnchor="middle"
      fill="#8b2a22"
      fontSize="13"
      fontWeight="700"
      fontFamily="Noto Serif JP, serif"
    >
      匠
    </text>
  </svg>
);

export const SpecialtyVisual: React.FC<{ type: 'single-info' | 'carousel' | 'banner' }> = ({
  type,
}) => {
  if (type === 'single-info') {
    return (
      <svg viewBox="0 0 280 156" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <rect width="280" height="156" fill="#16181c" />
        {/* Single post cheat sheet card */}
        <rect x="18" y="14" width="114" height="128" rx="8" fill="#f6efe0" />
        <rect x="28" y="24" width="48" height="7" rx="3" fill="#8b2a22" />
        <rect x="28" y="37" width="90" height="10" rx="3" fill="#2c2c27" />
        <rect x="28" y="55" width="92" height="22" rx="5" fill="#e9dfc6" />
        <rect x="28" y="83" width="92" height="22" rx="5" fill="#e9dfc6" />
        <rect x="28" y="111" width="92" height="20" rx="5" fill="#8b2a22" opacity="0.16" />
        {/* Infographic flow on right */}
        <rect x="148" y="14" width="114" height="128" rx="8" fill="#22252b" stroke="#363b44" />
        <circle cx="174" cy="44" r="11" fill="#8b2a22" />
        <rect x="192" y="38" width="56" height="6" rx="3" fill="#f6efe0" />
        <rect x="192" y="48" width="40" height="5" rx="2" fill="#9aa3ad" />
        <line x1="174" y1="55" x2="174" y2="75" stroke="#bb9b49" strokeWidth="2" />
        <circle cx="174" cy="84" r="11" fill="#bb9b49" />
        <rect x="192" y="78" width="54" height="6" rx="3" fill="#f6efe0" />
        <rect x="192" y="88" width="44" height="5" rx="2" fill="#9aa3ad" />
        <line x1="174" y1="95" x2="174" y2="112" stroke="#bb9b49" strokeWidth="2" />
        <rect x="163" y="112" width="84" height="18" rx="9" fill="#8b2a22" />
      </svg>
    );
  }

  if (type === 'carousel') {
    return (
      <svg viewBox="0 0 280 156" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <rect width="280" height="156" fill="#18191d" />
        {/* Slide 1 */}
        <rect x="14" y="18" width="82" height="118" rx="8" fill="#8b2a22" />
        <rect x="24" y="34" width="58" height="9" rx="3" fill="#fcfbe3" />
        <rect x="24" y="48" width="44" height="9" rx="3" fill="#f3d79b" />
        <rect x="24" y="112" width="38" height="12" rx="6" fill="#18191d" opacity="0.45" />
        {/* Slide 2 */}
        <rect x="102" y="18" width="82" height="118" rx="8" fill="#f6efe0" />
        <text x="112" y="42" fill="#8b2a22" fontSize="14" fontWeight="700" fontFamily="Poppins, sans-serif">
          02
        </text>
        <rect x="112" y="52" width="60" height="7" rx="3" fill="#2c2c27" />
        <rect x="112" y="64" width="52" height="6" rx="3" fill="#6f675a" />
        <rect x="112" y="82" width="62" height="40" rx="6" fill="#e9dfc6" />
        {/* Slide 3 */}
        <rect x="190" y="18" width="82" height="118" rx="8" fill="#23262d" stroke="#3c404a" />
        <text x="200" y="42" fill="#f3d79b" fontSize="14" fontWeight="700" fontFamily="Poppins, sans-serif">
          03
        </text>
        <rect x="200" y="54" width="58" height="7" rx="3" fill="#fcfbe3" />
        <circle cx="230" cy="96" r="20" fill="#8b2a22" opacity="0.85" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 280 156" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect width="280" height="156" fill="#17191e" />
      {/* LinkedIn Profile Card Mockup */}
      <rect x="16" y="18" width="248" height="120" rx="10" fill="#f6efe0" />
      {/* Executive Banner */}
      <rect x="16" y="18" width="248" height="58" rx="10" fill="#23221f" />
      <rect x="16" y="62" width="248" height="14" fill="#23221f" />
      <rect x="96" y="31" width="110" height="9" rx="3" fill="#fcfbe3" />
      <rect x="96" y="46" width="82" height="6" rx="3" fill="#bb9b49" />
      <rect x="218" y="34" width="34" height="22" rx="11" fill="#8b2a22" />
      {/* Avatar circle */}
      <circle cx="52" cy="76" r="22" fill="#8b2a22" stroke="#f6efe0" strokeWidth="4" />
      {/* Bio bars */}
      <rect x="30" y="106" width="120" height="8" rx="3" fill="#2c2c27" />
      <rect x="30" y="119" width="176" height="6" rx="3" fill="#857d6e" />
    </svg>
  );
};

export const CaseStudyVisual: React.FC<{ styleType: CaseStudy['accentStyle'] }> = ({ styleType }) => {
  if (styleType === 'carousel') {
    return (
      <svg
        viewBox="0 0 420 220"
        width="100%"
        style={{ display: 'block', height: 'auto' }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="420" height="220" fill="#1c1d21" />
        <rect x="22" y="24" width="120" height="172" rx="10" fill="#8b2a22" />
        <text x="34" y="52" fill="#f3d79b" fontSize="10.5" fontWeight="700" fontFamily="Poppins, sans-serif">
          SWIPE 01/10 →
        </text>
        <rect x="34" y="68" width="88" height="12" rx="3" fill="#fcfbe3" />
        <rect x="34" y="86" width="76" height="12" rx="3" fill="#fcfbe3" />
        <rect x="34" y="104" width="58" height="10" rx="3" fill="#f3d79b" />
        <rect x="34" y="156" width="88" height="22" rx="11" fill="#1c1d21" opacity="0.4" />

        <rect x="152" y="24" width="120" height="172" rx="10" fill="#f6efe0" />
        <text x="164" y="50" fill="#8b2a22" fontSize="13" fontWeight="700" fontFamily="Poppins, sans-serif">
          02. Hook Grid
        </text>
        <rect x="164" y="64" width="96" height="50" rx="6" fill="#e9dfc6" />
        <rect x="164" y="124" width="96" height="8" rx="3" fill="#2c2c27" />
        <rect x="164" y="138" width="76" height="7" rx="3" fill="#6f675a" />
        <rect x="164" y="152" width="84" height="7" rx="3" fill="#6f675a" />

        <rect x="282" y="24" width="116" height="172" rx="10" fill="#272930" stroke="#3e424d" />
        <text x="294" y="50" fill="#f3d79b" fontSize="13" fontWeight="700" fontFamily="Poppins, sans-serif">
          03. Proof
        </text>
        <rect x="294" y="66" width="92" height="74" rx="8" fill="#18191d" />
        <path d="M306 126 L328 102 L348 112 L372 80" stroke="#bb9b49" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <circle cx="372" cy="80" r="4.5" fill="#8b2a22" />
        <rect x="294" y="154" width="92" height="20" rx="10" fill="#8b2a22" />
      </svg>
    );
  }

  return <SpecialtyVisual type={styleType === 'banner' ? 'banner' : 'single-info'} />;
};

export const InkBrushSweep: React.FC<{ progress?: number }> = ({ progress = 0.15 }) => {
  const safeProgress = Number.isFinite(progress) ? progress : 0.15;
  const clamped = Math.max(0.08, Math.min(1, safeProgress));
  const brushX = 40 + clamped * 720;

  return (
    <svg
      viewBox="0 0 820 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
      aria-hidden="true"
    >
      <defs>
        <clipPath id="ink-sweep-clip">
          <rect x="0" y="0" width={brushX} height="140" />
        </clipPath>
      </defs>
      <g clipPath="url(#ink-sweep-clip)" opacity="0.14">
        <path
          d="M-10 92 C160 16, 340 124, 540 46 C660 6, 740 62, 830 28"
          stroke="#2c2c27"
          strokeWidth="42"
          strokeLinecap="round"
        />
        <path
          d="M20 26 C230 98, 470 12, 790 98"
          stroke="#8b2a22"
          strokeWidth="14"
          strokeLinecap="round"
        />
      </g>
      {/* Animated bamboo calligraphy brush tip riding the sweep */}
      <g
        transform={`translate(${brushX - 16}, ${56 - Math.sin(clamped * Math.PI) * 18}) rotate(-28)`}
        opacity={clamped < 0.98 ? 0.85 : 0.25}
      >
        <rect x="0" y="-58" width="10" height="58" rx="4" fill="#6b4423" />
        <rect x="-1" y="-8" width="12" height="8" rx="2" fill="#bb9b49" />
        <path d="M0 0 L10 0 L6 26 Q5 32 4 26 Z" fill="#1d1b18" />
        <circle cx="5" cy="29" r="3" fill="#8b2a22" />
      </g>
    </svg>
  );
};

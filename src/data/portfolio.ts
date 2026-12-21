export interface CaseStudy {
  id: string;
  category: 'CAROUSEL DESIGN' | 'SINGLE POST' | 'INFOGRAPHIC' | 'BANNER DESIGN' | 'BRAND SYSTEM';
  title: string;
  summary: string;
  metric: string;
  tools: string[];
  deliverables: string[];
  challenge: string;
  approach: string;
  accentStyle: 'carousel' | 'single' | 'infographic' | 'banner' | 'audit' | 'kit';
  coverUrl?: string;
  slides?: string[];
  featured?: boolean;
}

export interface ShogiTool {
  id: string;
  symbol: string;
  name: string;
  level: string;
  note: string;
}

export interface SpecialtyCard {
  id: string;
  title: string;
  tag: string;
  visualType: 'single-info' | 'carousel' | 'banner';
  bullets: string[];
}

export interface Testimonial {
  id: string;
  fakeQuote: string;
  realQuote: string;
  author: string;
  role: string;
}

export const SECTIONS = [
  { id: 'welcome', chapter: 'CH. 01', label: 'The Spark', icon: 'torii' },
  { id: 'craftstack', chapter: 'CH. 02', label: 'The Craft', icon: 'shogi' },
  { id: 'work', chapter: 'CH. 03', label: 'The Proof', icon: 'layers' },
  { id: 'specialties', chapter: 'CH. 04', label: 'The Formats', icon: 'brush' },
  { id: 'toolkit', chapter: 'CH. 05', label: 'The Discipline', icon: 'grid' },
  { id: 'testimonials', chapter: 'CH. 06', label: 'The Echo', icon: 'quote' },
  { id: 'results', chapter: 'CH. 07', label: 'The Milestone', icon: 'chart' },
  { id: 'explore', chapter: 'CH. 08', label: 'The Ritual', icon: 'enso' },
  { id: 'contact', chapter: 'CH. 09', label: 'Your Turn', icon: 'mail' },
] as const;

export const SHOGI_TOOLS: ShogiTool[] = [
  {
    id: 'figma',
    symbol: 'Fg',
    name: 'Figma',
    level: 'Primary Weapon',
    note: 'Modular carousel grids, auto-layout infographic systems, and creator brand kits.',
  },
  {
    id: 'photoshop',
    symbol: 'Ps',
    name: 'Photoshop',
    level: 'Daily Driver',
    note: 'High-impact lighting, portrait compositing, texture work, and scroll-stopping single posts.',
  },
  {
    id: 'type',
    symbol: 'Aa',
    name: 'Typography',
    level: 'Core Craft',
    note: 'Micro-hierarchy engineered for mobile LinkedIn feeds so readers never squint or swipe away.',
  },
  {
    id: 'grid',
    symbol: '⊞',
    name: 'Visual Systems',
    level: '1,000+ Shipped',
    note: 'Repeatable layout architecture that makes a creator instantly recognizable without looking templated.',
  },
  {
    id: 'hooks',
    symbol: '✦',
    name: 'Scroll Hooks',
    level: 'Top 1% Standard',
    note: 'Thumb-stopping cover slides and visual metaphors built for saves, shares, and inbound DMs.',
  },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'executive-carousel-system',
    category: 'CAROUSEL DESIGN',
    title: 'Executive Carousel Engine',
    summary:
      'A modular 10-slide storytelling system designed in Figma for top 1% LinkedIn founders — built for effortless mobile reading and 3.4x higher save rates.',
    metric: '3.4× avg. saves · 120+ decks',
    tools: ['Figma', 'Photoshop'],
    deliverables: ['Cover Hook Architecture', '10-Slide Narrative Grid', 'Mobile Typography Scale', 'CTA Closer Cards'],
    challenge:
      'Top founders had sharp ideas buried in walls of text. Generic Canva templates blended into the feed and killed authority.',
    approach:
      'Built a bespoke editorial carousel language in Figma with crisp pacing, breathing room, custom Photoshop cutouts, and rhythmic slide-to-slide curiosity gaps.',
    accentStyle: 'carousel',
    featured: true,
  },
  {
    id: 'viral-cheatsheet-posts',
    category: 'SINGLE POST',
    title: 'Scroll-Stopping Single Posts',
    summary:
      'High-contrast single-frame visual hooks and cheat sheets engineered to stop thumbs in under 0.4 seconds on LinkedIn.',
    metric: '400+ single posts shipped',
    tools: ['Photoshop', 'Figma'],
    deliverables: ['1080×1350 Portrait Graphics', 'Visual Metaphor Art', 'Annotated UI Breakdowns'],
    challenge:
      'Single-image posts only get one frame to earn attention — cluttered graphics get scrolled past immediately.',
    approach:
      'Combined bold editorial focal points in Photoshop with razor-sharp visual hierarchy in Figma so the entire takeaway lands in one glance.',
    accentStyle: 'single',
  },
  {
    id: 'saas-infographics',
    category: 'INFOGRAPHIC',
    title: 'Complex Frameworks, One Glance',
    summary:
      'Turning dense B2B playbooks, AI workflows, and growth funnels into clean, bookmark-worthy infographics.',
    metric: '250+ infographics designed',
    tools: ['Figma', 'Photoshop'],
    deliverables: ['System Architecture Maps', 'Step-by-Step Flowcharts', 'Comparison Matrices'],
    challenge:
      'Technical founders struggled to make multi-step frameworks approachable without dumbing down the substance.',
    approach:
      'Structured information into clear visual lanes, numbered anchors, and crisp iconography that audiences save and repost.',
    accentStyle: 'infographic',
  },
  {
    id: 'linkedin-banners',
    category: 'BANNER DESIGN',
    title: 'Top 1% Profile Banner Makeovers',
    summary:
      'Authority-first LinkedIn header banners designed to turn profile clicks into booked discovery calls within 3 seconds.',
    metric: '90+ executive banners',
    tools: ['Photoshop', 'Figma'],
    deliverables: ['Desktop + Mobile Safe-Zone Layout', 'Portrait Retouching', 'Value-Prop Positioning'],
    challenge:
      'Most LinkedIn banners get obscured by the profile photo on mobile or say nothing memorable about what the creator actually solves.',
    approach:
      'Mapped strict desktop/mobile safe zones, blended custom Photoshop lighting with clean positioning copy, and aligned every pixel with the creator’s feed aesthetic.',
    accentStyle: 'banner',
  },
  {
    id: 'before-after-audits',
    category: 'SINGLE POST',
    title: 'High-Velocity Visual Audits',
    summary:
      'Side-by-side "Before vs. After" breakdown graphics crafted for agencies and coaches to spark massive comment threads.',
    metric: '2.6× comment velocity',
    tools: ['Figma', 'Photoshop'],
    deliverables: ['Comparison Layouts', 'Callout Annotations', 'Brand-Matched Color Coding'],
    challenge:
      'Audiences love tangible proof, but raw screenshots look messy and unreadable on small screens.',
    approach:
      'Rebuilt raw examples into clean, annotated visual stories with crimson/ink contrast cues that guide the eye straight to the insight.',
    accentStyle: 'audit',
  },
  {
    id: 'creator-brand-kits',
    category: 'BRAND SYSTEM',
    title: 'Creator Visual Identity Kits',
    summary:
      'Complete Figma + Photoshop design kits giving top creators a signature look across every post, carousel, and banner.',
    metric: '15+ top 1% creator systems',
    tools: ['Figma', 'Photoshop'],
    deliverables: ['Color & Type Tokens', 'Reusable Slide Components', 'Photoshop Lighting Actions'],
    challenge:
      'Posting 5x a week often leads to inconsistent visuals when creators juggle multiple freelancers or ad-hoc files.',
    approach:
      'Created cohesive, unmistakable visual identities that keep daily shipping fast while looking effortlessly bespoke.',
    accentStyle: 'kit',
  },
];

export const SPECIALTIES: SpecialtyCard[] = [
  {
    id: 'single-info',
    title: 'Single Posts & Infographics',
    tag: 'HIGH-SAVE VISUALS',
    visualType: 'single-info',
    bullets: [
      'Thumb-stopping 4:5 single posts built for feed velocity',
      'Dense frameworks distilled into crisp, save-worthy infographics',
      'Custom Photoshop lighting, cutouts & tactile editorial polish',
    ],
  },
  {
    id: 'carousels',
    title: 'Carousel Storytelling',
    tag: 'RETENTION DECKS',
    visualType: 'carousel',
    bullets: [
      'Hook covers engineered to earn the very first swipe',
      'Rhythmic pacing & mobile-first typography across every slide',
      'Modular Figma component systems for fast weekly output',
    ],
  },
  {
    id: 'banners',
    title: 'Banners & Brand Systems',
    tag: 'AUTHORITY DESIGN',
    visualType: 'banner',
    bullets: [
      'Conversion-focused LinkedIn banners with mobile safe-zones',
      'Signature color, type & layout systems for top 1% creators',
      '1,000+ shipped assets with zero generic template fatigue',
    ],
  },
];

export const TOOLKIT_SHIELDS = [
  'Figma',
  'Photoshop',
  'Auto Layout',
  'Smart Objects',
  'Typography',
  'Grid Systems',
  'Color Grading',
  'Retouching',
  'Infographics',
  'Carousels',
  'Banners',
  'Brand Kits',
];

export const FLOATING_SKILLS = [
  { label: 'Single Post Design', rotate: -5, top: '5%', left: '3%' },
  { label: 'Carousel Design', rotate: 4, top: '7%', left: '37%' },
  { label: 'Infographics', rotate: -3, top: '4%', left: '72%' },
  { label: 'Banner Design', rotate: 5, top: '26%', left: '10%' },
  { label: 'Figma Systems', rotate: -4, top: '28%', left: '43%' },
  { label: 'Photoshop Craft', rotate: 3, top: '25%', left: '73%' },
  { label: 'Visual Hooks', rotate: -6, top: '49%', left: '4%' },
  { label: 'Mobile Typography', rotate: 4, top: '51%', left: '32%' },
  { label: 'LinkedIn Branding', rotate: -3, top: '48%', left: '68%' },
  { label: 'Photo Manipulation', rotate: 5, top: '72%', left: '8%' },
  { label: 'Data Storytelling', rotate: -4, top: '74%', left: '45%' },
  { label: 'Rapid Turnaround', rotate: 4, top: '71%', left: '74%' },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    fakeQuote: '"LinkedIn literally called us to ask how his carousels broke the algorithm."',
    realQuote:
      '"Gazi takes a rough Google Doc and turns it into the cleanest carousel on my feed — every single week, zero hand-holding."',
    author: 'Top 1% SaaS Founder',
    role: '140K+ LinkedIn Followers',
  },
  {
    id: 't2',
    fakeQuote: '"Photoshop offered him equity just to stop making everyone else look amateur."',
    realQuote:
      '"Our single-post saves tripled in the first month. His eye for typography, contrast, and pacing is miles ahead of typical social designers."',
    author: 'Ghostwriting Agency Director',
    role: 'B2B Executive Branding',
  },
  {
    id: 't3',
    fakeQuote: '"His LinkedIn banner alone closed a Series B round overnight."',
    realQuote:
      '"Hand it to Gazi and consider it done. Fast turnarounds, crisp infographics, and visuals that actually feel like our brand."',
    author: 'Creator & Growth Advisor',
    role: 'Top 1% LinkedIn Voice',
  },
];

export const RESULTS_PROOF = [
  { label: '2+ YEARS', sub: 'Focused LinkedIn & visual design craft' },
  { label: '1,000+ DESIGNS', sub: 'Posts, carousels, infographics & banners shipped' },
  { label: 'TOP 1% CREATORS', sub: 'Trusted behind-the-scenes by leading LinkedIn voices' },
  { label: 'FIGMA + PHOTOSHOP', sub: 'Systems-grade precision meets studio-grade polish' },
];

export const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Deconstruct the Hook',
    desc: 'Read the raw draft or brief, spot the core tension, and decide what deserves the visual spotlight.',
  },
  {
    step: '02',
    title: 'Map Hierarchy & Pacing',
    desc: 'Wireframe slide flow or single-frame reading order so a busy executive gets it in 2 seconds.',
  },
  {
    step: '03',
    title: 'Figma + Photoshop Craft',
    desc: 'Build razor-sharp grids in Figma and elevate imagery, lighting, and texture in Photoshop.',
  },
  {
    step: '04',
    title: 'Export & Ship Ready',
    desc: 'Pixel-checked for LinkedIn mobile compression, delivered clean, on time, and ready to post.',
  },
];

export const REASONS_TO_WORK = [
  'Designed 1,000+ LinkedIn visuals — posts, carousels, infographics, and banners.',
  'Trusted by top 1% LinkedIn creators who cannot afford generic templates.',
  '2+ years focused specifically on what stops thumbs and earns saves.',
  'Pairs Figma’s clean layout systems with Photoshop’s high-impact visual polish.',
  'Obsesses over mobile readability, spacing, and hook-slide psychology.',
  'Ships fast and reliably — built for high-volume creators and agencies.',
];

export type DomainId =
  | 'intelligence'
  | 'data'
  | 'machine'
  | 'cosmic'
  | 'digital'
  | 'quantum'
  | 'creation';

export type SceneId =
  /** @deprecated 2.0 alias retained for legacy scene helpers. */
  | 'first-contact'
  | 'signal'
  | 'birth'
  | 'void'
  | 'intelligence'
  | 'domains'
  | DomainId
  | 'vault'
  | 'forge'
  | 'future'
  | 'truth'
  | 'revelation'
  | 'connection';

export type ChapterScene = SceneId;

export type QualityTier = 'high' | 'balanced' | 'performance';

export interface NexusLine {
  /** Chapter progress (0–1) at which this line is delivered. */
  at: number;
  text: string;
}

export interface Chapter {
  /** DOM id and stable key, e.g. "prologue" or "truth". */
  id: string;
  /** Visual index label: "PROLOGUE" or "01". */
  number: string;
  /** Full chapter title used in HUD and section headers. */
  title: string;
  /** Compact title for the rail and world map. */
  shortTitle: string;
  /** 3D scene rendered while this chapter is active. */
  scene: ChapterScene;
  /** Scroll length on desktop (viewport heights). */
  heightVh: number;
  /** Scroll length override for small screens. */
  mobileHeightVh?: number;
  /** Two-colour atmospheric signature. */
  accent: [string, string];
  /** NEXUS dialogue keyed to chapter progress. */
  dialogue: NexusLine[];
  /** One-line description shown in the world map. */
  worldMapLine: string;
}

export interface DomainPalette {
  /** Primary energy colour. */
  primary: string;
  /** Secondary energy colour. */
  secondary: string;
  /** Scene background / fog colour. */
  background: string;
}

export interface DomainSignal {
  label: string;
  items: string[];
}

export interface Domain {
  id: DomainId;
  index: string;
  name: string;
  epithet: string;
  represents: string[];
  summary: string;
  experience: string;
  signals: DomainSignal[];
  nexusLine: string;
  /** Honest boundary of what this dimension claims. */
  honesty?: string;
  palette: DomainPalette;
  relatedProjectIds?: string[];
}

export type ProjectStatusKind = 'live' | 'built' | 'archive' | 'concept';

export interface ProjectMedia {
  type: 'image' | 'schematic';
  src?: string;
  alt: string;
  caption: string;
}

export interface ProjectLink {
  label: string;
  href: string;
  kind: 'live' | 'github' | 'profile';
}

export interface ProjectFeature {
  title: string;
  detail: string;
}

export interface Project {
  id: string;
  /** Display order label, generated from array position when omitted. */
  index?: string;
  title: string;
  subtitle: string;
  category: string;
  statusKind: ProjectStatusKind;
  statusLabel: string;
  summary: string;
  overview: string[];
  purpose: string;
  features?: ProjectFeature[];
  services?: string[];
  technologies: string[];
  media: ProjectMedia[];
  links: ProjectLink[];
  /** Honest limitations, verification notes and disclosures. */
  notes?: string[];
  /** 3D installation archetype for the Creator's Forge scene. */
  installation: 'veyra' | 'voxalarm' | 'archive';
  accent: string;
  featured: boolean;
  /** Extra keywords for the 3D glyph variety across archive projects. */
  glyphSeed?: number;
}

export interface Memory {
  id: string;
  code: string;
  title: string;
  kicker: string;
  summary: string;
  paragraphs: string[];
  facts: { label: string; value: string }[];
  accent: string;
  glyph: 'spark' | 'path' | 'neural' | 'data' | 'code' | 'studio' | 'device' | 'compass';
}

export interface SkillGroup {
  id: string;
  title: string;
  /** Context / honesty note shown with the group. */
  note: string;
  accent: string;
  skills: string[];
}

export interface Milestone {
  id: string;
  status: string;
  title: string;
  detail: string;
  href?: string;
  linkLabel?: string;
}

export interface SocialLink {
  id: string;
  label: string;
  display: string;
  href: string;
  kind: 'email' | 'linkedin' | 'github' | 'studio';
}

export interface FutureAmbition {
  id: string;
  index: string;
  title: string;
  detail: string;
  /** A locked portal direction that is deliberately not yet built. */
  portalLabel: string;
  portalNote: string;
}

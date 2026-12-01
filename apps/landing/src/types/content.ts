import type { LucideIcon } from 'lucide-react';

export interface Feature {
  readonly icon: LucideIcon;
  readonly title: string;
  readonly body: string;
}

export interface QuickstartStep {
  readonly title: string;
  readonly file: string;
  readonly lang: 'ts' | 'tsx' | 'bash';
  readonly code: string;
}

export interface FaqItem {
  readonly q: string;
  readonly a: string;
}

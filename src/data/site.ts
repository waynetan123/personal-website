export type Shape = 'circle' | 'square' | 'triangle' | 'mark';

export interface Project {
  name: string;
  summary: string;
  year: number;
  shape: Shape;
  href: string;
  /** Optional screenshot, for example '/projects/atlas.png' in public/. Without it, the card draws the shape. */
  image?: string;
}

export interface Skill {
  name: string;
  detail: string;
  /** Self-rating from 1 to 5. */
  level: 1 | 2 | 3 | 4 | 5;
}

export const site = {
  name: 'Wayne Tan',
  title: 'Wayne Tan — Engineer',
  description: 'Engineer. I build software that is clear, calm, and built to last.',
  // Placeholder. Replace with your public contact address.
  email: 'hello@example.com',
  links: [
    { label: 'GitHub', href: 'https://github.com/' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/' },
  ],
};

// Placeholder projects. Replace with your own.
export const projects: Project[] = [
  { name: 'Project Atlas', summary: 'A small tool that does one job very well.', year: 2026, shape: 'circle', href: '#' },
  { name: 'Northwind CLI', summary: 'An open-source command-line tool for teams.', year: 2025, shape: 'square', href: '#' },
  { name: 'Field Notes', summary: 'Essays on craft, systems, and simplicity.', year: 2025, shape: 'triangle', href: '#' },
  { name: 'Signal / Noise', summary: 'A talk on clear technical writing.', year: 2024, shape: 'mark', href: '#' },
];

export const skills: Skill[] = [
  { name: 'TypeScript', detail: 'Frontend and Node', level: 5 },
  { name: 'Python', detail: 'Services and data', level: 4 },
  { name: 'Systems design', detail: 'Scale and reliability', level: 4 },
  { name: 'Go', detail: 'CLIs and tools', level: 3 },
  { name: 'Writing', detail: 'Docs and essays', level: 4 },
];

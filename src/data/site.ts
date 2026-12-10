export type Shape = 'circle' | 'square' | 'triangle' | 'mark';

export interface Media {
  /** A file in public/ (for example '/media/clip.gif') or a full URL. */
  src: string;
  /** 'image' for a GIF, PNG or JPEG. 'video' for a short silent MP4 that loops like a GIF. */
  kind: 'image' | 'video';
  /**
   * 'cover' (default) fills the card and crops the edges. 'contain' shows the whole clip.
   * Use 'contain' for a clip with a black background, because the card is black.
   */
  fit?: 'cover' | 'contain';
  /** What the clip shows, for screen readers. */
  alt: string;
  /** Who made the clip. Also add it to public/media/CREDITS.md. */
  credit: string;
}

export interface Project {
  name: string;
  summary: string;
  shape: Shape;
  /** Public link. Leave it out for a private project: the card then shows no link. */
  href?: string;
  /** Optional clip or screenshot that fills the card. Without it, the card shows the shape wallpaper. */
  media?: Media;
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
  // The two lines in the grey bar under the W1 chip. The first line is bold.
  tagline: 'Full stack engineer and AI safety advocate',
  status: 'Open to new roles and research collaborations',
  // Used by "Say hello", "Contact me" and the footer.
  email: 'waynetan_work@icloud.com',
  links: [
    { label: 'GitHub', href: 'https://github.com/waynetan123' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/wayne-tan-wei-en/' },
  ],
  // The resume PDF in public/. Its file name is also the name of the download.
  resume: '/wayne-tan-resume.pdf',
};

// The highlights carousel shows one card for each project, in this order.
// To add a project, add an entry. The dots and autoplay adjust to the number of cards.
// The four shapes set the wallpaper of the card. Reuse a shape after all four are taken.
export const projects: Project[] = [
  // Private repository, so the card has no link.
  {
    name: 'SSIP',
    summary: 'Splashtop Sales Intelligence Platform. An accounts generator and tracker for sales and marketing teams.',
    shape: 'circle',
    media: {
      // GIPHY serves this clip. Its MP4 is 0.7 MB, and its GIF is 2.1 MB.
      src: 'https://media.giphy.com/media/4059oTcBztBdu/giphy.mp4',
      kind: 'video',
      alt: 'A table of contacts that a user filters and scrolls',
      credit: '"Cells Interactive Table" on GIPHY',
    },
  },
  {
    name: 'Preflight',
    summary: 'A firewall that tests each robot action in simulation first.',
    shape: 'square',
    href: 'https://github.com/waynetan123/preflight',
    media: {
      src: '/media/mujoco-humanoid.gif',
      kind: 'image',
      alt: 'A MuJoCo simulation of a humanoid that falls to the floor',
      credit: 'Google DeepMind, MuJoCo documentation (Apache 2.0)',
    },
  },
  {
    name: 'OPDiverse',
    summary: 'Do different post-training methods teach different skills?',
    shape: 'triangle',
    href: 'https://github.com/waynetan123/OPDiverse',
    media: {
      // An original animated SVG in the style of the 3Blue1Brown neural-network lesson.
      // To change it, edit and run scripts/make-network-svg.py.
      src: '/media/opdiverse-network.svg',
      kind: 'image',
      fit: 'contain',
      alt: 'A neural network reads a handwritten 2. Its layers light up, and the output 2 lights up last.',
      credit: 'Original animation for this site',
    },
  },
];

export const skills: Skill[] = [
  { name: 'TypeScript', detail: 'Frontend and Node', level: 5 },
  { name: 'Python', detail: 'Services and data', level: 4 },
  { name: 'Systems design', detail: 'Scale and reliability', level: 4 },
  { name: 'Go', detail: 'CLIs and tools', level: 3 },
  { name: 'Writing', detail: 'Docs and essays', level: 4 },
];

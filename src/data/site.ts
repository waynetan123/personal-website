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
  /**
   * Which part of the clip stays in view when 'cover' crops it, as a CSS object-position.
   * The default is 'center'. On a phone the card is tall, so the sides of a wide clip are cut off.
   */
  position?: string;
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
  /** The bold start of the caption. */
  name: string;
  /** The rest of the caption, in grey. It continues the sentence that `name` starts. */
  detail: string;
  /** The photo on the card. Add its credit to public/media/CREDITS.md too. */
  image: { src: string; alt: string; credit: string };
}

export interface Profile {
  name: string;
  /** A file on this site (for example the resume PDF) or a full URL. Each card opens it in a new tab. */
  href: string;
  /** A screenshot of the page, 640 x 905. Add its source to public/media/CREDITS.md too. */
  image: { src: string; alt: string };
}

export const site = {
  name: 'Wayne Tan',
  title: 'Wayne Tan — Engineer',
  description: 'Engineer. I build software that is clear, calm, and built to last.',
  // The two lines in the grey bar under the photo. The first line is bold.
  tagline: 'Full stack engineer and AI safety advocate',
  status: 'Open to new roles and research collaborations',
  // Used by "Say hello", "Contact me" and the footer.
  email: 'waynetan_work@icloud.com',
  // The nav and the footer show the links in this order, after "Resume".
  links: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/wayne-tan-wei-en/' },
    { label: 'GitHub', href: 'https://github.com/waynetan123' },
  ],
  // The resume PDF in public/. The nav and the "Find me" card open it in a new tab, in the PDF viewer of the browser.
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
      // A render from the Preflight repository: build/videos/no-guard/pinch_hand-0020.mp4.
      src: '/media/preflight-pinch-hand.mp4',
      kind: 'video',
      // Keep the gripper and the hand on the right in view on a phone.
      position: '78% center',
      alt: 'In a MuJoCo simulation, a Franka robot arm with no guard closes its gripper on a human hand',
      credit: 'Preflight, waynetan123/preflight',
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

// The skill cards. Each caption comes from the resume in public/wayne-tan-resume.pdf.
export const skills: Skill[] = [
  {
    name: 'Machine learning',
    detail:
      'from training to evaluation: 40 LoRA runs with SFT, DPO and GRPO at NExT Research Centre, and a 13-benchmark harness for 31B models at Sanscritic Neolab.',
    image: {
      src: '/media/skills/machine-learning.jpg',
      // An original render in the style of the 3Blue1Brown lessons. Make it again with scripts/make-loss-surface.py.
      alt: 'A red loss surface on black, with a yellow gradient descent path down to the lowest valley',
      credit: 'Original render for this site',
    },
  },
  {
    name: 'AI safety research',
    detail:
      'with Preflight, a library that simulates each action an LLM-driven robot proposes and blocks unsafe ones.',
    image: {
      src: '/media/skills/ai-safety.jpg',
      alt: 'Two white Franka Research 3 robot arms hold a red ball between their grippers',
      credit: 'Franka Robotics, franka.de',
    },
  },
  {
    name: 'System design',
    detail:
      'for production: a sales intelligence platform on AWS with a PostgreSQL job queue at Splashtop, and end-to-end cloud architectures for Tencent and Shopee at Huawei Cloud.',
    image: {
      src: '/media/skills/system-design.jpg',
      alt: 'The book Designing Data-Intensive Applications by Martin Kleppmann, with coloured tabs in its pages, on a wooden floor',
      credit: 'Photo supplied by Wayne Tan. Author not known.',
    },
  },
  {
    name: 'Product management',
    detail:
      'that starts with the user: an AI chat in SSIP at Splashtop, so sales and marketing teams can use the platform without technical skills, and client requirements turned into six-figure contracts at Huawei Cloud.',
    image: {
      src: '/media/skills/product-management.jpg',
      alt: 'A wall covered in colourful handwritten sticky notes',
      credit: 'rawpixel, CC0',
    },
  },
];

const link = (label: string) => site.links.find((l) => l.label === label)!.href;

// The carousel under the skills, in this order. The first entry starts in the middle.
export const profiles: Profile[] = [
  {
    name: 'Resume',
    href: site.resume,
    image: {
      // The first page of the resume PDF. If you change the PDF, make this image again.
      src: '/media/elsewhere/resume.jpg',
      alt: 'The first page of my resume',
    },
  },
  {
    name: 'LinkedIn',
    href: link('LinkedIn'),
    image: {
      src: '/media/elsewhere/linkedin.jpg',
      alt: 'The LinkedIn page "What topics do you want to explore?"',
    },
  },
  {
    name: 'GitHub',
    href: link('GitHub'),
    image: {
      src: '/media/elsewhere/github.jpg',
      alt: 'The commit history of Preflight on GitHub',
    },
  },
];

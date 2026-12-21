// The projects shown in "Selected work" and in the portfolio chat.
export interface Project {
  id: number;
  /** Stable id the portfolio chat uses to show this project (keep in step with the chatbot backend catalog). */
  slug: string;
  title: string;
  description: string;
  /** One plain sentence on what it achieves, for readers who don't read code. */
  outcome: string;
  image?: string;
  imageAlt?: string;
  /** object-position for the thumbnail crop */
  imagePosition?: string;
  /** Shown in place of an image: a real input/output pair from the tool. */
  codePreview?: { input: string; output: string };
  /** Spans both grid columns, with the media beside the text on md+. */
  wide?: boolean;
  category: string;
  /** In-site route to the working tool. */
  appPath?: string;
  liveUrl?: string;
  githubUrl?: string;
  /** Short, scannable facts shown as chips instead of more description. */
  highlights?: string[];
  /** Slug of the post in src/blog/ that tells this project's story. */
  blogSlug?: string;
}

export const projects: Project[] = [
  {
    id: 1,
    slug: "platform",
    title: "Platform",
    description:
      "A phone-first map of every train journey I've taken across India, on a design system sampled from real railway paint.",
    outcome: "Logging a journey takes under 15 seconds, and you don't need an account to try it.",
    highlights: ["13 typed components", "21 guideline pages", "15 product decisions"],
    image: "/project-platform.png",
    imageAlt: "Platform: a map of India with train journeys drawn as coloured lines",
    category: "Personal product · In progress",
    liveUrl: "https://platform.saikatbishal.com",
    githubUrl: "https://github.com/saikatbishal/platform",
    blogSlug: "platform",
  },
  {
    id: 2,
    slug: "react-perf-dashboard",
    title: "React Perf Dashboard",
    description:
      "A live overlay for React apps: FPS, memory, Web Vitals and API timings, without leaving the page.",
    outcome: "Shows developers the moment a page gets slow, while they're still looking at it.",
    highlights: ["npm package", "Zero dependencies", "Core Web Vitals"],
    image: "/performance-monitor.png",
    imageAlt: "React Perf Dashboard overlay showing FPS, memory and Web Vitals on a live page",
    imagePosition: "left center",
    category: "npm package",
    liveUrl: "https://www.npmjs.com/package/@saikat786/react-perf-dashboard",
    githubUrl: "https://github.com/saikatbishal/react-perf-dashboard",
    blogSlug: "perf-monitor",
  },
  {
    id: 3,
    slug: "css-to-tailwind",
    title: "CSS to Tailwind",
    description:
      "A browser tool that parses CSS into a syntax tree and maps each declaration to a Tailwind class, with a live preview and the tree alongside.",
    outcome: "Paste CSS and get the Tailwind classes back as you type, matched to Tailwind's own scales and colours.",
    highlights: ["AST-based (css-tree)", "Live preview", "Runs in the browser"],
    // Output is what compileCssToTailwind actually returns for this input.
    codePreview: {
      input:
        ".button {\n  display: inline-flex;\n  padding: 8px 16px;\n  border: 1px solid #e5e7eb;\n  border-radius: 6px;\n  color: #2563eb;\n}",
      output: "inline-flex py-2 px-4 border border-solid border-gray-200 rounded-md text-blue-600",
    },
    wide: true,
    category: "Developer tool",
    appPath: "/ast-transpiler",
    githubUrl: "https://github.com/saikatbishal/portfolio/tree/main/src/transpiler",
  },
];

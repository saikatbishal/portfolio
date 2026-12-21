// Turns the ids the chat sends into real links, cards and places on the site.
// The backend's catalog.py lists the same ids; an id missing here is simply not drawn.
import { EMAIL, FREELANCER_URL, GITHUB_URL, LINKEDIN_URL, MEDIUM_URL, RESUME_FILENAME, RESUME_URL, X_URL } from "../data/links";
import { projects, type Project } from "../data/projects";

export type LinkIcon = "linkedin" | "github" | "x" | "medium" | "web" | "email" | "resume" | "code" | "post" | "app";

export interface ChatLink {
  label: string;
  href: string;
  icon: LinkIcon;
  /** In-site route: opened with the router, chat stays open. */
  internal?: boolean;
  /** Download attribute value, for same-origin files. */
  download?: string;
}

export const projectsBySlug: Record<string, Project> = Object.fromEntries(projects.map((p) => [p.slug, p]));

/** The links a project card shows, in the order a reader wants them. */
export function projectLinks(p: Project): ChatLink[] {
  const links: ChatLink[] = [];
  if (p.appPath) links.push({ label: "Try it", href: p.appPath, icon: "app", internal: true });
  if (p.liveUrl) {
    const isNpm = p.liveUrl.includes("npmjs.com");
    links.push({ label: isNpm ? "npm" : "Live", href: p.liveUrl, icon: isNpm ? "code" : "web" });
  }
  if (p.githubUrl) links.push({ label: "Code", href: p.githubUrl, icon: "github" });
  if (p.blogSlug) links.push({ label: "Case study", href: `/blogs/${p.blogSlug}`, icon: "post", internal: true });
  return links;
}

const byProject = (slug: string, pick: (p: Project) => ChatLink | undefined) => {
  const p = projectsBySlug[slug];
  return p ? pick(p) : undefined;
};
const find = (slug: string, icon: LinkIcon) =>
  byProject(slug, (p) => {
    const l = projectLinks(p).find((x) => x.icon === icon);
    return l && { ...l, label: `${p.title}: ${l.label}` };
  });

const entries: Record<string, ChatLink | undefined> = {
  linkedin: { label: "LinkedIn", href: LINKEDIN_URL, icon: "linkedin" },
  github: { label: "GitHub", href: GITHUB_URL, icon: "github" },
  x: { label: "X", href: X_URL, icon: "x" },
  medium: { label: "Medium", href: MEDIUM_URL, icon: "medium" },
  freelancer: { label: "Freelancer", href: FREELANCER_URL, icon: "web" },
  email: { label: "Email", href: `mailto:${EMAIL}`, icon: "email" },
  resume: { label: "Resume (PDF)", href: RESUME_URL, icon: "resume", download: RESUME_FILENAME },
  "platform.live": find("platform", "web"),
  "platform.repo": find("platform", "github"),
  "platform.post": find("platform", "post"),
  "react-perf-dashboard.npm": find("react-perf-dashboard", "code"),
  "react-perf-dashboard.repo": find("react-perf-dashboard", "github"),
  "react-perf-dashboard.post": find("react-perf-dashboard", "post"),
  "css-to-tailwind.app": find("css-to-tailwind", "app"),
  "css-to-tailwind.repo": find("css-to-tailwind", "github"),
};
export const chatLinks: Record<string, ChatLink> = Object.fromEntries(
  Object.entries(entries).filter((e): e is [string, ChatLink] => Boolean(e[1])),
);

/** Where a navigate block may take the visitor. */
export const navTargets: Record<string, { label: string; path: string; sectionId?: string }> = {
  "section:hero": { label: "the top", path: "/", sectionId: "hero" },
  "section:projects": { label: "Selected work", path: "/", sectionId: "projects" },
  "section:experience": { label: "Experience", path: "/", sectionId: "experience" },
  "section:testimonials": { label: "Testimonials", path: "/", sectionId: "testimonials" },
  "section:about": { label: "About", path: "/", sectionId: "about" },
  "section:education": { label: "Education", path: "/", sectionId: "education" },
  "section:contact": { label: "Contact", path: "/", sectionId: "contact" },
  "route:blogs": { label: "the blog", path: "/blogs" },
  "route:games": { label: "Games", path: "/games" },
  "route:ast-transpiler": { label: "the CSS to Tailwind tool", path: "/ast-transpiler" },
};

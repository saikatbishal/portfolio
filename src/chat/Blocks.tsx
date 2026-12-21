import React from "react";
import { Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import GitHubIcon from "@mui/icons-material/GitHub";
import XIcon from "@mui/icons-material/X";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import LanguageIcon from "@mui/icons-material/Language";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import CodeIcon from "@mui/icons-material/Code";
import ArrowOutwardOutlinedIcon from "@mui/icons-material/ArrowOutwardOutlined";
import type { ChatBlock } from "./types";
import { chatLinks, navTargets, projectLinks, projectsBySlug, type ChatLink, type LinkIcon } from "./catalog";

const icons: Record<LinkIcon, React.ElementType> = {
  linkedin: LinkedInIcon,
  github: GitHubIcon,
  x: XIcon,
  medium: ArticleOutlinedIcon,
  post: ArticleOutlinedIcon,
  web: LanguageIcon,
  email: MailOutlineIcon,
  resume: DownloadOutlinedIcon,
  code: CodeIcon,
  app: ArrowOutwardOutlinedIcon,
};

const chip =
  "inline-flex items-center gap-1.5 rounded-full border border-gray-300 dark:border-gray-700 px-3 py-1.5 text-xs font-medium text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900 dark:focus-visible:outline-white";

export const LinkChip: React.FC<{ link: ChatLink; onInternal?: () => void }> = ({ link, onInternal }) => {
  const Icon = icons[link.icon];
  const body = (
    <>
      <Icon sx={{ fontSize: 16 }} aria-hidden />
      {link.label}
    </>
  );
  if (link.internal) {
    return (
      <Link to={link.href} className={chip} onClick={onInternal}>
        {body}
      </Link>
    );
  }
  const external = !link.download && !link.href.startsWith("mailto:");
  return (
    <a
      href={link.href}
      className={chip}
      download={link.download}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {body}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
};

// Text from the model renders as light markdown only: no links, images or raw HTML.
const TextBlock: React.FC<{ text: string }> = ({ text }) => (
  <div className="text-sm leading-relaxed text-gray-800 dark:text-gray-100 [&_p+p]:mt-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5">
    <ReactMarkdown skipHtml allowedElements={["p", "strong", "em", "ul", "ol", "li", "code", "br"]} unwrapDisallowed>
      {text}
    </ReactMarkdown>
  </div>
);

const ProjectCard: React.FC<{ slug: string; onInternal?: () => void }> = ({ slug, onInternal }) => {
  const p = projectsBySlug[slug];
  if (!p) return null;
  return (
    <article className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
      {p.image ? (
        <img
          src={p.image}
          alt={p.imageAlt ?? ""}
          loading="lazy"
          className="h-28 w-full object-cover"
          style={{ objectPosition: p.imagePosition ?? "center" }}
        />
      ) : p.codePreview ? (
        <pre className="h-20 overflow-hidden whitespace-pre-wrap break-words bg-gray-950 p-3 text-[11px] leading-snug text-gray-200" aria-hidden>
          {p.codePreview.output}
        </pre>
      ) : null}
      <div className="p-3">
        <p className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">{p.category}</p>
        <h3 className="mt-0.5 text-sm font-semibold text-gray-900 dark:text-white">{p.title}</h3>
        <p className="mt-1 text-xs leading-relaxed text-gray-700 dark:text-gray-300">{p.outcome}</p>
        {p.highlights && (
          <ul className="mt-2 flex flex-wrap gap-1" aria-label="Highlights">
            {p.highlights.map((h) => (
              <li key={h} className="rounded bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 text-[11px] text-gray-700 dark:text-gray-300">
                {h}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {projectLinks(p).map((l) => (
            <LinkChip key={l.href} link={{ ...l, label: l.label }} onInternal={onInternal} />
          ))}
        </div>
      </div>
    </article>
  );
};

export interface BlockHandlers {
  /** Send a tapped suggestion as the visitor's next message. */
  onSuggestion: (text: string) => void;
  /** Called after an in-site link is followed, e.g. to shrink the chat on phones. */
  onInternalLink?: () => void;
  /** Only the latest reply's suggestions stay tappable. */
  suggestionsEnabled: boolean;
}

export const Blocks: React.FC<{ blocks: ChatBlock[] } & BlockHandlers> = ({
  blocks,
  onSuggestion,
  onInternalLink,
  suggestionsEnabled,
}) => (
  <div className="space-y-3">
    {blocks.map((block, i) => {
      switch (block.type) {
        case "text":
          return <TextBlock key={i} text={block.text} />;
        case "project_cards":
          return (
            <div key={i} className="grid gap-2">
              {block.ids.map((id) => (
                <ProjectCard key={id} slug={id} onInternal={onInternalLink} />
              ))}
            </div>
          );
        case "link_buttons": {
          const links = block.ids.map((id) => chatLinks[id]).filter(Boolean);
          return links.length ? (
            <div key={i} className="flex flex-wrap gap-1.5">
              {links.map((l) => (
                <LinkChip key={l.href} link={l} onInternal={onInternalLink} />
              ))}
            </div>
          ) : null;
        }
        case "navigate": {
          const t = navTargets[block.target];
          return t ? (
            <p key={i} className="text-xs text-gray-500 dark:text-gray-400">
              ↳ Took you to {t.label}
            </p>
          ) : null;
        }
        case "suggestions":
          return suggestionsEnabled ? (
            <div key={i} className="flex flex-wrap gap-1.5" aria-label="Suggested questions">
              {block.items.map((s) => (
                <button key={s} type="button" className={chip} onClick={() => onSuggestion(s)}>
                  {s}
                </button>
              ))}
            </div>
          ) : null;
        default:
          return null;
      }
    })}
  </div>
);

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import { Blocks } from "../chat/Blocks";
import { navTargets } from "../chat/catalog";
import { parseReply, type ChatBlock, type ChatMessage } from "../chat/types";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL as string | undefined;
const REQUEST_TIMEOUT_MS = 90_000;

const WELCOME: ChatBlock[] = [
  { type: "text", text: "Hi! Ask me about Saikat's work: projects, experience, skills, or how to reach him." },
  {
    type: "suggestions",
    items: ["Show me his projects", "What did he do at Rifa.ai?", "Where can I find him online?"],
  },
];

const ERROR_BLOCKS = (text: string): ChatBlock[] => [
  { type: "text", text },
  { type: "link_buttons", ids: ["email", "linkedin"] },
];

function sessionId(): string {
  const key = "portfolio-chat-session";
  try {
    let id = sessionStorage.getItem(key);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(key, id);
    }
    return id;
  } catch {
    return "anonymous";
  }
}

const isSmallScreen = () => window.matchMedia("(max-width: 639px)").matches;
const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Scroll to a section once it exists; home sections load lazily, so wait for a moment. */
function scrollToSection(id: string) {
  const started = performance.now();
  const tryScroll = () => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    } else if (performance.now() - started < 3000) {
      requestAnimationFrame(tryScroll);
    }
  };
  tryScroll();
}

let nextId = 0;
const newId = () => `m${++nextId}`;

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: newId(), role: "assistant", blocks: WELCOME }]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, isLoading, isOpen]);

  // Focus the input on open; hand focus back to the launcher on close (it re-mounts then).
  const hasOpened = useRef(false);
  useEffect(() => {
    if (isOpen) {
      hasOpened.current = true;
      inputRef.current?.focus();
    } else if (hasOpened.current) {
      launcherRef.current?.focus();
    }
  }, [isOpen]);

  const close = useCallback(() => setIsOpen(false), []);

  // Esc closes from anywhere while open, even if focus fell back to the page.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, close]);

  // On phones the panel covers the page, so get out of the way after moving the visitor.
  const afterPageMove = useCallback(() => {
    if (isSmallScreen()) setIsOpen(false);
  }, []);

  const runNavigation = useCallback(
    (blocks: ChatBlock[]) => {
      const nav = blocks.find((b) => b.type === "navigate");
      const target = nav && navTargets[nav.target];
      if (!target) return;
      if (location.pathname !== target.path) navigate(target.path);
      if (target.sectionId) scrollToSection(target.sectionId);
      else window.scrollTo({ top: 0 });
      afterPageMove();
    },
    [afterPageMove, location.pathname, navigate],
  );

  const send = useCallback(
    async (text: string) => {
      const question = text.trim();
      if (!question || isLoading) return;
      setMessages((m) => [...m, { id: newId(), role: "user", text: question }]);
      setInput("");
      setIsLoading(true);

      let blocks: ChatBlock[];
      if (!BACKEND_URL) {
        blocks = ERROR_BLOCKS("The chat isn't connected right now. You can reach Saikat directly:");
      } else {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
        try {
          const res = await fetch(`${BACKEND_URL}/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({ question, session_id: sessionId() }),
            signal: controller.signal,
          });
          // Error responses carry blocks too (a polite message plus contact links).
          blocks = parseReply(await res.json().catch(() => null));
          if (!blocks.length) blocks = ERROR_BLOCKS("Sorry, I couldn't answer that. You can reach Saikat directly:");
        } catch (err) {
          const timedOut = err instanceof Error && err.name === "AbortError";
          blocks = ERROR_BLOCKS(
            timedOut
              ? "That took too long. Please try again, or reach Saikat directly:"
              : "I can't reach the server right now. You can reach Saikat directly:",
          );
        } finally {
          clearTimeout(timer);
        }
      }

      setMessages((m) => [...m, { id: newId(), role: "assistant", blocks }]);
      setIsLoading(false);
      runNavigation(blocks);
      // A tapped suggestion disappears with focus on it; put focus back where typing happens.
      requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
    },
    [isLoading, runNavigation],
  );

  const lastAssistantId = [...messages].reverse().find((m) => m.role === "assistant")?.id;

  return (
    <>
      {!isOpen && (
        <button
          ref={launcherRef}
          type="button"
          onClick={() => setIsOpen(true)}
          aria-expanded={false}
          aria-controls="portfolio-chat"
          className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full bg-gray-900 px-4 py-3 text-sm font-medium text-white shadow-lg hover:bg-gray-700 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
        >
          <ChatBubbleOutlineIcon sx={{ fontSize: 18 }} aria-hidden />
          Ask about my work
        </button>
      )}

      {isOpen && (
        <section
          id="portfolio-chat"
          role="dialog"
          aria-label="Chat about Saikat's work"
          className="fixed inset-0 z-50 flex flex-col bg-white dark:bg-gray-950 sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[min(640px,calc(100vh-2.5rem))] sm:w-[400px] sm:rounded-xl sm:border sm:border-gray-200 sm:shadow-2xl dark:sm:border-gray-800 motion-safe:animate-[fadeIn_150ms_ease-out]"
        >
          <header className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-800">
            <div>
              <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Portfolio</h2>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">AI answers from Saikat's own material. May contain errors.</p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close chat"
              className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-white"
            >
              <CloseIcon sx={{ fontSize: 20 }} aria-hidden />
            </button>
          </header>

          <div role="log" aria-live="polite" aria-relevant="additions" className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {messages.map((m) =>
              m.role === "user" ? (
                <div key={m.id} className="flex justify-end">
                  <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-gray-900 px-3 py-2 text-sm text-white dark:bg-white dark:text-gray-900">
                    <span className="sr-only">You: </span>
                    {m.text}
                  </p>
                </div>
              ) : (
                <div key={m.id} className="max-w-[95%]">
                  <span className="sr-only">Portfolio: </span>
                  <Blocks
                    blocks={m.blocks}
                    onSuggestion={send}
                    onInternalLink={afterPageMove}
                    suggestionsEnabled={m.id === lastAssistantId && !isLoading}
                  />
                </div>
              ),
            )}
            {isLoading && (
              <p role="status" className="text-xs text-gray-500 dark:text-gray-400 motion-safe:animate-pulse">
                Thinking…
              </p>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-center gap-2 border-t border-gray-200 p-3 dark:border-gray-800"
          >
            <label htmlFor="portfolio-chat-input" className="sr-only">
              Your question
            </label>
            <input
              id="portfolio-chat-input"
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={2000}
              placeholder="Ask about projects, skills, experience…"
              autoComplete="off"
              className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-gray-900 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:border-white"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="Send"
              className="rounded-lg bg-gray-900 p-2 text-white disabled:opacity-40 dark:bg-white dark:text-gray-900"
            >
              <SendIcon sx={{ fontSize: 18 }} aria-hidden />
            </button>
          </form>
        </section>
      )}
    </>
  );
};

export default Chatbot;

// The reply shape the chatbot backend sends (reply.py there). One component per block type.

export type ChatBlock =
  | { type: "text"; text: string }
  | { type: "project_cards"; ids: string[] }
  | { type: "link_buttons"; ids: string[] }
  | { type: "navigate"; target: string }
  | { type: "suggestions"; items: string[] };

export interface ChatReply {
  blocks: ChatBlock[];
}

export type ChatMessage =
  | { id: string; role: "user"; text: string }
  | { id: string; role: "assistant"; blocks: ChatBlock[] };

const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string");

/** Keep only blocks this frontend knows how to draw; anything else is dropped. */
export function parseReply(data: unknown): ChatBlock[] {
  const blocks = (data as { blocks?: unknown })?.blocks;
  if (!Array.isArray(blocks)) return [];
  return blocks.filter((b): b is ChatBlock => {
    if (!b || typeof b !== "object") return false;
    const block = b as Record<string, unknown>;
    switch (block.type) {
      case "text":
        return typeof block.text === "string";
      case "project_cards":
      case "link_buttons":
        return isStringArray(block.ids);
      case "navigate":
        return typeof block.target === "string";
      case "suggestions":
        return isStringArray(block.items);
      default:
        return false;
    }
  });
}

import type { ChatMessage, ChatState, Conversation } from "./chat-types";

export type ChatAction =
  | { type: "HYDRATE"; state: ChatState }
  | { type: "NEW_CONVERSATION"; id: string; title?: string }
  | { type: "SELECT_CONVERSATION"; id: string }
  | { type: "DELETE_CONVERSATION"; id: string }
  | { type: "RENAME_CONVERSATION"; id: string; title: string }
  | { type: "APPEND_MESSAGE"; conversationId: string; message: ChatMessage }
  | { type: "REPLACE_LAST_ASSISTANT"; conversationId: string; message: ChatMessage }
  | {
      type: "PATCH_MESSAGE";
      conversationId: string;
      messageId: string;
      patch: Partial<ChatMessage>;
    }
  | { type: "APPEND_TOKEN"; conversationId: string; messageId: string; token: string }
  | { type: "POP_LAST_ASSISTANT"; conversationId: string }
  | { type: "CLEAR_ALL" };

export const initialChatState: ChatState = {
  conversations: [],
  activeId: null,
};

export function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case "HYDRATE":
      return action.state;

    case "NEW_CONVERSATION": {
      const now = Date.now();
      const conv: Conversation = {
        id: action.id,
        title: action.title ?? "Yangi suhbat",
        messages: [],
        createdAt: now,
        updatedAt: now,
      };
      return {
        conversations: [conv, ...state.conversations],
        activeId: conv.id,
      };
    }

    case "SELECT_CONVERSATION":
      return { ...state, activeId: action.id };

    case "DELETE_CONVERSATION": {
      const next = state.conversations.filter((c) => c.id !== action.id);
      const stillActive = state.activeId === action.id ? null : state.activeId;
      return {
        conversations: next,
        activeId: stillActive ?? next[0]?.id ?? null,
      };
    }

    case "RENAME_CONVERSATION":
      return mapConv(state, action.id, (c) => ({
        ...c,
        title: action.title.trim() || "Yangi suhbat",
        updatedAt: Date.now(),
      }));

    case "APPEND_MESSAGE":
      return mapConv(state, action.conversationId, (c) => ({
        ...c,
        messages: [...c.messages, action.message],
        updatedAt: Date.now(),
      }));

    case "REPLACE_LAST_ASSISTANT":
      return mapConv(state, action.conversationId, (c) => {
        const idx = lastAssistantIdx(c);
        if (idx < 0) return c;
        const next = [...c.messages];
        next[idx] = action.message;
        return { ...c, messages: next, updatedAt: Date.now() };
      });

    case "PATCH_MESSAGE":
      return mapConv(state, action.conversationId, (c) => ({
        ...c,
        messages: c.messages.map((m) =>
          m.id === action.messageId ? { ...m, ...action.patch } : m,
        ),
        updatedAt: Date.now(),
      }));

    case "APPEND_TOKEN":
      return mapConv(state, action.conversationId, (c) => ({
        ...c,
        messages: c.messages.map((m) =>
          m.id === action.messageId
            ? { ...m, content: m.content + action.token }
            : m,
        ),
        updatedAt: Date.now(),
      }));

    case "POP_LAST_ASSISTANT":
      return mapConv(state, action.conversationId, (c) => {
        const idx = lastAssistantIdx(c);
        if (idx < 0) return c;
        return {
          ...c,
          messages: c.messages.slice(0, idx),
          updatedAt: Date.now(),
        };
      });

    case "CLEAR_ALL":
      return initialChatState;

    default:
      return state;
  }
}

function mapConv(
  state: ChatState,
  id: string,
  update: (c: Conversation) => Conversation,
): ChatState {
  return {
    ...state,
    conversations: state.conversations.map((c) => (c.id === id ? update(c) : c)),
  };
}

function lastAssistantIdx(c: Conversation): number {
  for (let i = c.messages.length - 1; i >= 0; i--) {
    if (c.messages[i].role === "assistant") return i;
  }
  return -1;
}

export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

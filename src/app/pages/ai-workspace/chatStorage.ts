import { useEffect, useRef } from "react";
import type { ChatState } from "./chat-types";
import type { ChatAction } from "./chatReducer";

const STORAGE_KEY = "qatra.aiChat.v1";

export function useChatPersistence(
  state: ChatState,
  dispatch: React.Dispatch<ChatAction>,
): void {
  const hydrated = useRef(false);

  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as ChatState;
      if (parsed && Array.isArray(parsed.conversations)) {
        // Drop any "streaming" flag — it's runtime-only.
        const cleaned: ChatState = {
          ...parsed,
          conversations: parsed.conversations.map((c) => ({
            ...c,
            messages: c.messages.map((m) => ({ ...m, streaming: false })),
          })),
        };
        dispatch({ type: "HYDRATE", state: cleaned });
      }
    } catch {
      /* ignore corrupt payload */
    }
  }, [dispatch]);

  useEffect(() => {
    if (!hydrated.current) return;
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* quota / disabled */
    }
  }, [state]);
}

export function clearChatStorage(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}

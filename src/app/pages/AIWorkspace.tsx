import { useCallback, useMemo, useReducer, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { ConversationSidebar } from "./ai-workspace/ConversationSidebar";
import { ChatMessages } from "./ai-workspace/ChatMessages";
import { ChatComposer } from "./ai-workspace/ChatComposer";
import { EmptyChat } from "./ai-workspace/EmptyChat";
import {
  chatReducer,
  initialChatState,
  newId,
  type ChatAction,
} from "./ai-workspace/chatReducer";
import { useChatPersistence, clearChatStorage } from "./ai-workspace/chatStorage";
import { deriveTitle, streamChatReply } from "./ai-workspace/chatService";
import type { ChatMessage } from "./ai-workspace/chat-types";

export function AIWorkspace() {
  const [state, dispatch] = useReducer(chatReducer, initialChatState);
  useChatPersistence(state, dispatch);

  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const activeConv = useMemo(
    () => state.conversations.find((c) => c.id === state.activeId) ?? null,
    [state.conversations, state.activeId],
  );

  /** Ensure there's an active conversation; create one if not. */
  const ensureConversation = useCallback(
    (title?: string): string => {
      if (state.activeId) return state.activeId;
      const id = newId();
      dispatch({ type: "NEW_CONVERSATION", id, title });
      return id;
    },
    [state.activeId],
  );

  /** Run the streaming reply against the given conversation. */
  const runAssistant = useCallback(
    async (conversationId: string, history: ChatMessage[]) => {
      const assistantId = newId();
      const placeholder: ChatMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
        createdAt: Date.now(),
        streaming: true,
      };
      dispatch({
        type: "APPEND_MESSAGE",
        conversationId,
        message: placeholder,
      });

      const controller = new AbortController();
      abortRef.current = controller;
      setStreaming(true);

      try {
        for await (const token of streamChatReply(history, {
          signal: controller.signal,
        })) {
          if (controller.signal.aborted) break;
          dispatch({
            type: "APPEND_TOKEN",
            conversationId,
            messageId: assistantId,
            token,
          });
        }
        dispatch({
          type: "PATCH_MESSAGE",
          conversationId,
          messageId: assistantId,
          patch: { streaming: false, aborted: controller.signal.aborted },
        });
      } catch {
        dispatch({
          type: "PATCH_MESSAGE",
          conversationId,
          messageId: assistantId,
          patch: { streaming: false, aborted: true },
        });
      } finally {
        setStreaming(false);
        abortRef.current = null;
      }
    },
    [],
  );

  const handleSend = useCallback(
    (raw?: string) => {
      const text = (raw ?? input).trim();
      if (!text || streaming) return;
      setInput("");

      const isFirstMessage = !activeConv || activeConv.messages.length === 0;
      const conversationId = ensureConversation(
        isFirstMessage ? deriveTitle(text) : undefined,
      );

      const userMessage: ChatMessage = {
        id: newId(),
        role: "user",
        content: text,
        createdAt: Date.now(),
      };
      dispatch({
        type: "APPEND_MESSAGE",
        conversationId,
        message: userMessage,
      });

      // If we just created the conversation we need its title to reflect prompt
      if (isFirstMessage && activeConv) {
        dispatch({
          type: "RENAME_CONVERSATION",
          id: conversationId,
          title: deriveTitle(text),
        });
      }

      // Build the new history (current messages + the user message we just queued)
      const history = [
        ...(activeConv?.messages ?? []),
        userMessage,
      ];
      void runAssistant(conversationId, history);
    },
    [input, streaming, activeConv, ensureConversation, runAssistant],
  );

  const handleStop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const handleRegenerate = useCallback(() => {
    if (!activeConv || streaming) return;
    // Drop the last assistant message and re-run with the prior user history.
    dispatch({ type: "POP_LAST_ASSISTANT", conversationId: activeConv.id });
    const history = [...activeConv.messages].filter((m, i, arr) => {
      // Keep everything up to (and including) the last user message
      const lastUserIdx = (() => {
        for (let j = arr.length - 1; j >= 0; j--) {
          if (arr[j].role === "user") return j;
        }
        return -1;
      })();
      return i <= lastUserIdx;
    });
    void runAssistant(activeConv.id, history);
  }, [activeConv, streaming, runAssistant]);

  const handleNewChat = useCallback(() => {
    if (streaming) return;
    const id = newId();
    dispatch({ type: "NEW_CONVERSATION", id });
    setInput("");
  }, [streaming]);

  const handleDelete = useCallback(
    (id: string) => {
      if (streaming && id === state.activeId) abortRef.current?.abort();
      dispatch({ type: "DELETE_CONVERSATION", id });
    },
    [streaming, state.activeId],
  );

  const handleClearAll = useCallback(() => {
    abortRef.current?.abort();
    dispatch({ type: "CLEAR_ALL" });
    clearChatStorage();
  }, []);

  return (
    <div className="h-[calc(100vh-3.5rem)] flex bg-background">
      <ConversationSidebar
        conversations={state.conversations}
        activeId={state.activeId}
        onNew={handleNewChat}
        onSelect={(id: string) =>
          dispatch<ChatAction>({ type: "SELECT_CONVERSATION", id })
        }
        onRename={(id, title) =>
          dispatch<ChatAction>({ type: "RENAME_CONVERSATION", id, title })
        }
        onDelete={handleDelete}
        onClearAll={handleClearAll}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="px-6 py-3 border-b border-border-default bg-card flex items-center gap-3">
          <div className="w-7 h-7 bg-ai-purple-100 rounded-full flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-ai-purple-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-navy-900 truncate">
              {activeConv?.title ?? "Erply AI"}
            </div>
            {activeConv && (
              <div className="text-[11px] text-text-tertiary">
                {activeConv.messages.length} xabar
              </div>
            )}
          </div>
        </header>

        {!activeConv || activeConv.messages.length === 0 ? (
          <EmptyChat onPick={(p) => handleSend(p)} />
        ) : (
          <ChatMessages
            messages={activeConv.messages}
            streaming={streaming}
            onRegenerate={handleRegenerate}
          />
        )}

        <ChatComposer
          value={input}
          onChange={setInput}
          onSend={() => handleSend()}
          onStop={handleStop}
          streaming={streaming}
        />
      </div>
    </div>
  );
}

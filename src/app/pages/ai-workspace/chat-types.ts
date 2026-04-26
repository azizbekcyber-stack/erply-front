// Chat domain types — local to the AI workspace.

export type ChatRole = "user" | "assistant" | "system";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  /** Epoch ms */
  createdAt: number;
  /** Set while the assistant is streaming this message in. */
  streaming?: boolean;
  /** Set if generation was aborted by the user. */
  aborted?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

export interface ChatState {
  conversations: Conversation[];
  activeId: string | null;
}

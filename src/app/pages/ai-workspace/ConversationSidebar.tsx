import { useState } from "react";
import { Plus, MessageSquare, Trash2, Pencil, Check, X } from "lucide-react";
import { cn } from "../../../lib/utils";
import { Button } from "../../components/ui/Button";
import type { Conversation } from "./chat-types";

interface ConversationSidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  onNew: () => void;
  onSelect: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export function ConversationSidebar({
  conversations,
  activeId,
  onNew,
  onSelect,
  onRename,
  onDelete,
  onClearAll,
}: ConversationSidebarProps) {
  return (
    <aside className="w-64 border-r border-border-default bg-card flex flex-col">
      <div className="p-3 border-b border-border-default">
        <Button onClick={onNew} className="w-full">
          <Plus className="w-4 h-4" /> Yangi suhbat
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {conversations.length === 0 ? (
          <div className="text-center text-xs text-text-tertiary py-8">
            Hozircha suhbatlar yo'q
          </div>
        ) : (
          conversations.map((c) => (
            <ConversationRow
              key={c.id}
              conversation={c}
              active={c.id === activeId}
              onSelect={() => onSelect(c.id)}
              onRename={(title) => onRename(c.id, title)}
              onDelete={() => onDelete(c.id)}
            />
          ))
        )}
      </div>

      {conversations.length > 0 && (
        <div className="p-2 border-t border-border-default">
          <button
            onClick={onClearAll}
            className="w-full text-xs text-text-tertiary hover:text-danger-600 transition-colors px-2 py-1.5"
          >
            Barcha suhbatlarni tozalash
          </button>
        </div>
      )}
    </aside>
  );
}

interface RowProps {
  conversation: Conversation;
  active: boolean;
  onSelect: () => void;
  onRename: (title: string) => void;
  onDelete: () => void;
}

function ConversationRow({ conversation, active, onSelect, onRename, onDelete }: RowProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(conversation.title);

  const commit = () => {
    onRename(draft);
    setEditing(false);
  };

  return (
    <div
      className={cn(
        "group flex items-center gap-2 px-2 py-2 rounded-[8px] cursor-pointer transition-colors",
        active ? "bg-blue-100 text-blue-600" : "text-navy-900 hover:bg-cream-50",
      )}
      onClick={editing ? undefined : onSelect}
    >
      <MessageSquare className="w-4 h-4 shrink-0" />

      {editing ? (
        <>
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") commit();
              if (e.key === "Escape") {
                setEditing(false);
                setDraft(conversation.title);
              }
            }}
            className="flex-1 min-w-0 bg-card border border-border-default rounded px-1.5 py-0.5 text-sm outline-none focus:border-blue-600"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            onClick={(e) => {
              e.stopPropagation();
              commit();
            }}
            className="p-1 rounded hover:bg-cream-100"
          >
            <Check className="w-3.5 h-3.5 text-success-600" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setEditing(false);
              setDraft(conversation.title);
            }}
            className="p-1 rounded hover:bg-cream-100"
          >
            <X className="w-3.5 h-3.5 text-text-tertiary" />
          </button>
        </>
      ) : (
        <>
          <span className="flex-1 min-w-0 truncate text-sm font-medium">
            {conversation.title}
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setDraft(conversation.title);
              setEditing(true);
            }}
            className="p-1 rounded hover:bg-cream-100 opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Nomini o'zgartirish"
          >
            <Pencil className="w-3.5 h-3.5 text-text-tertiary" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="p-1 rounded hover:bg-cream-100 opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="O'chirish"
          >
            <Trash2 className="w-3.5 h-3.5 text-danger-600" />
          </button>
        </>
      )}
    </div>
  );
}

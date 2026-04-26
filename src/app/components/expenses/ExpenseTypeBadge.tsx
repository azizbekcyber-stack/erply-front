import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { Badge } from "../ui/Badge";
import type { ExpenseType } from "../../../api";

interface ExpenseTypeBadgeProps {
  type: ExpenseType;
}

export function ExpenseTypeBadge({ type }: ExpenseTypeBadgeProps) {
  if (type === "KIRIM") {
    return (
      <Badge variant="success" className="gap-1">
        <ArrowDownLeft className="w-3 h-3" />
        KIRIM
      </Badge>
    );
  }
  return (
    <Badge variant="danger" className="gap-1">
      <ArrowUpRight className="w-3 h-3" />
      CHIQIM
    </Badge>
  );
}

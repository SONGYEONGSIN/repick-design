import {
  FileText,
  UserPlus,
  MessageSquareText,
  PackageCheck,
  TrendingDown,
  Database,
  type LucideIcon,
} from "lucide-react";
import type { WorkflowIconKey } from "../data";

export const WORKFLOW_ICONS: Record<WorkflowIconKey, LucideIcon> = {
  invoice: FileText,
  lead: UserPlus,
  alert: MessageSquareText,
  fulfillment: PackageCheck,
  churn: TrendingDown,
  etl: Database,
};

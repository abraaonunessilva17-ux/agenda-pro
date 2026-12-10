import { AlertCircle, CheckCircle2, Info, AlertTriangle } from "lucide-react";

export type FeedbackVariant = "error" | "success" | "info" | "warning";

interface FeedbackBannerProps {
  variant?: FeedbackVariant;
  message?: string | null;
  className?: string;
}

const VARIANT_STYLES: Record<
  FeedbackVariant,
  {
    container: string;
    icon: typeof AlertCircle;
  }
> = {
  error: {
    container: "border-red-500/40 bg-red-950/60 text-red-200",
    icon: AlertCircle,
  },
  success: {
    container: "border-emerald-500/40 bg-emerald-950/60 text-emerald-200",
    icon: CheckCircle2,
  },
  warning: {
    container: "border-amber-500/40 bg-amber-950/50 text-amber-200",
    icon: AlertTriangle,
  },
  info: {
    container: "border-sky-500/40 bg-sky-950/50 text-sky-200",
    icon: Info,
  },
};

export function FeedbackBanner({
  variant = "error",
  message,
  className = "",
}: FeedbackBannerProps) {
  if (!message) return null;

  const { container, icon: Icon } = VARIANT_STYLES[variant];

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs sm:text-sm ${container} ${className}`}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}
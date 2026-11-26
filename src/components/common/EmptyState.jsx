import React from "react";
import { Typography, Button } from "@material-tailwind/react";
import { InboxIcon } from "@heroicons/react/24/outline";

export default function EmptyState({
  icon: Icon = InboxIcon,
  title = "Không có dữ liệu",
  description = "Hiện tại chưa có bản ghi nào phù hợp với điều kiện tìm kiếm.",
  actionText,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center p-8 sm:p-12 text-center bg-brand-50/20 dark:bg-brand-950/20 rounded-2xl border border-dashed border-border my-4">
      <div className="w-14 h-14 rounded-2xl bg-surface border border-border flex items-center justify-center text-content-muted mb-3.5 shadow-2xs">
        <Icon className="w-7 h-7" />
      </div>
      <Typography variant="h6" className="font-bold text-content-primary">
        {title}
      </Typography>
      <Typography variant="small" className="mt-1 max-w-sm text-xs sm:text-sm text-content-secondary">
        {description}
      </Typography>
      {actionText && onAction && (
        <Button
          size="sm"
          onClick={onAction}
          className="mt-4 normal-case font-bold shadow-xs bg-brand-600 hover:bg-brand-700 active:scale-[0.98] text-white rounded-xl px-4 py-2 transition"
        >
          {actionText}
        </Button>
      )}
    </div>
  );
}

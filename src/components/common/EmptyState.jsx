import React from "react";
import { Button } from "@material-tailwind/react";
import { InboxIcon } from "@heroicons/react/24/outline";

export default function EmptyState({
  icon: Icon = InboxIcon,
  title = "Không có dữ liệu",
  description = "Hiện tại chưa có bản ghi nào phù hợp với điều kiện tìm kiếm.",
  actionText,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center p-8 sm:p-12 text-center bg-canvas-subtle/50 rounded-xl border border-dashed border-border my-2">
      <div className="w-12 h-12 rounded-xl bg-surface border border-border flex items-center justify-center text-content-muted mb-3">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-sm sm:text-base font-semibold text-content-heading">
        {title}
      </h3>
      <p className="mt-1 max-w-sm text-xs sm:text-sm text-content-secondary leading-relaxed">
        {description}
      </p>
      {actionText && onAction && (
        <Button
          size="sm"
          onClick={onAction}
          className="mt-4 h-9 normal-case font-semibold bg-brand-600 hover:bg-brand-700 text-white rounded-lg px-4 shadow-none transition-colors"
        >
          {actionText}
        </Button>
      )}
    </div>
  );
}

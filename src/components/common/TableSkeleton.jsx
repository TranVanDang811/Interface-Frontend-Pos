import React from "react";

export default function TableSkeleton({ rows = 5, cols = 6 }) {
  return (
    <tbody className="animate-pulse divide-y divide-border">
      {Array.from({ length: rows }).map((_, rIdx) => (
        <tr key={`skeleton-row-${rIdx}`} className="bg-surface">
          {Array.from({ length: cols }).map((_, cIdx) => (
            <td key={`skeleton-col-${cIdx}`} className="py-4 px-5">
              <div
                className="h-4 bg-canvas-subtle dark:bg-surface-elevated rounded-md"
                style={{
                  width: `${Math.floor(50 + Math.sin(rIdx + cIdx) * 35)}%`,
                }}
              />
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}

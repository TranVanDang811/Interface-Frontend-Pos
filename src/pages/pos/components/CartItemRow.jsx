import React, { useState } from "react";
import PropTypes from "prop-types";
import { PlusIcon, MinusIcon, TrashIcon, ChatBubbleBottomCenterTextIcon, CheckIcon, XMarkIcon } from "@heroicons/react/24/solid";

const QUICK_COFFEE_NOTES = ["Ít đá", "Không đá", "Ít đường", "Không đường", "Nóng", "Mang đi"];

export default function CartItemRow({
  item,
  onQtyChange,
  onDirectQty,
  onRemove,
  onUpdateNote,
}) {
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [noteText, setNoteText] = useState(item.note || "");

  const handleSaveNote = () => {
    onUpdateNote?.(item.id, noteText);
    setShowNoteInput(false);
  };

  const handleSelectQuickNote = (quick) => {
    let next = noteText ? `${noteText}, ${quick}` : quick;
    setNoteText(next);
    onUpdateNote?.(item.id, next);
  };

  const handleClearNote = () => {
    setNoteText("");
    onUpdateNote?.(item.id, "");
  };

  return (
    <div className="bg-surface rounded-xl p-3 border border-border transition-colors hover:border-brand-400 dark:hover:border-brand-500/50 shadow-xs space-y-2">
      <div className="flex items-center gap-3">
        {/* Thumbnail */}
        <img
          src={
            item.image ||
            "https://images.unsplash.com/photo-1544816155-12df9643f363?w=80"
          }
          alt={item.name}
          className="w-12 h-12 rounded-lg object-contain bg-canvas-subtle border border-border flex-shrink-0"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src =
              "https://images.unsplash.com/photo-1544816155-12df9643f363?w=80";
          }}
        />

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div
            className="font-bold text-sm text-content-primary truncate"
            title={item.name}
          >
            {item.name}
          </div>
          {item.productCode && (
            <div className="text-[11px] text-content-muted font-mono font-medium">
              {item.productCode}
            </div>
          )}
          <div className="text-brand-600 dark:text-accent-400 font-extrabold text-sm mt-0.5 tracking-tight">
            {((Number(item.price) || 0) * (Number(item.quantity) || 1)).toLocaleString()} đ
          </div>
        </div>

        {/* Quantity Controls */}
        <div className="flex items-center bg-canvas dark:bg-surface-elevated border border-border rounded-lg p-0.5 shadow-sm">
          <button
            type="button"
            onClick={() => onQtyChange(item.id, -1)}
            className="w-7 h-7 flex items-center justify-center text-content-secondary hover:text-content-primary hover:bg-canvas-subtle rounded text-sm font-bold transition active:scale-95 focus:outline-none"
            title="Giảm số lượng"
            aria-label="Giảm số lượng"
          >
            <MinusIcon className="h-3 w-3" />
          </button>

          <input
            type="number"
            min="1"
            max={item.stock || 999}
            value={item.quantity}
            onChange={(e) => onDirectQty(item.id, e.target.value)}
            className="w-9 text-center text-xs font-mono font-black text-content-primary bg-transparent focus:outline-none"
            aria-label={`Số lượng ${item.name}`}
          />

          <button
            type="button"
            onClick={() => onQtyChange(item.id, 1)}
            disabled={item.stock != null && item.quantity >= item.stock}
            className="w-7 h-7 flex items-center justify-center text-content-secondary hover:text-content-primary hover:bg-canvas-subtle disabled:opacity-30 disabled:pointer-events-none rounded text-sm font-bold transition active:scale-95 focus:outline-none"
            title="Tăng số lượng"
            aria-label="Tăng số lượng"
          >
            <PlusIcon className="h-3 w-3" />
          </button>
        </div>

        {/* Note button */}
        <button
          type="button"
          onClick={() => setShowNoteInput((prev) => !prev)}
          className={`p-1.5 rounded-lg border transition ${
            item.note
              ? "bg-amber-50 dark:bg-amber-950/40 text-amber-600 border-amber-300 dark:border-amber-800"
              : "text-content-muted border-border hover:text-content-primary hover:bg-canvas"
          }`}
          title="Thêm ghi chú pha chế"
        >
          <ChatBubbleBottomCenterTextIcon className="h-4 w-4" />
        </button>

        {/* Remove Button */}
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          className="p-1.5 text-content-muted hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition"
          title="Xóa món này"
          aria-label="Xóa món này"
        >
          <TrashIcon className="h-4 w-4" />
        </button>
      </div>

      {/* Note badge if already present */}
      {item.note && !showNoteInput && (
        <div className="flex items-center justify-between bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/40 rounded-lg px-2.5 py-1 text-[11px] text-amber-900 dark:text-amber-200">
          <span className="truncate">📝 {item.note}</span>
          <button
            type="button"
            onClick={handleClearNote}
            className="text-amber-700 dark:text-amber-400 hover:text-red-500 ml-1 p-0.5"
            title="Xóa ghi chú"
          >
            <XMarkIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Expandable Note Input & Quick Chips */}
      {showNoteInput && (
        <div className="pt-2 border-t border-border space-y-2">
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              placeholder="Ghi chú (VD: Ít đá, 70% đường)..."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSaveNote();
                }
              }}
              className="flex-1 h-8 px-2.5 text-xs border border-border rounded-lg bg-canvas text-content-primary focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
            <button
              type="button"
              onClick={handleSaveNote}
              className="h-8 px-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1"
            >
              <CheckIcon className="w-3.5 h-3.5" />
              <span>Lưu</span>
            </button>
          </div>

          {/* Quick tags */}
          <div className="flex flex-wrap items-center gap-1">
            {QUICK_COFFEE_NOTES.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleSelectQuickNote(chip)}
                className="text-[10px] font-semibold bg-canvas-subtle hover:bg-brand-50 dark:hover:bg-brand-950/40 text-content-secondary hover:text-brand-600 px-2 py-0.5 rounded border border-border transition"
              >
                +{chip}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

CartItemRow.propTypes = {
  item: PropTypes.object.isRequired,
  onQtyChange: PropTypes.func.isRequired,
  onDirectQty: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
  onUpdateNote: PropTypes.func,
};

const TERMINAL_STORAGE_KEY = "pos_terminal_id";
export const KNOWN_POS_TERMINALS = [
  { id: "POS_1", label: "Quầy POS 1", desc: "Máy bán hàng chính" },
  { id: "POS_2", label: "Quầy POS 2", desc: "Máy phụ / Mang đi" },
];

export const normalizeTerminalId = (value) => {
  if (!value || typeof value !== "string") {
    return "POS_1";
  }
  const normalized = value.trim().toUpperCase();
  if (!normalized) {
    return "POS_1";
  }
  return normalized;
};

export const getPosTerminalId = () => {
  try {
    const sessionVal = sessionStorage.getItem(TERMINAL_STORAGE_KEY);
    if (sessionVal && sessionVal.trim()) {
      return normalizeTerminalId(sessionVal);
    }
    const legacyVal = localStorage.getItem(TERMINAL_STORAGE_KEY);
    if (legacyVal && legacyVal.trim()) {
      const normalized = normalizeTerminalId(legacyVal);
      sessionStorage.setItem(TERMINAL_STORAGE_KEY, normalized);
      return normalized;
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }
  return "POS_1";
};

export const setPosTerminalId = (terminalId) => {
  const normalized = normalizeTerminalId(terminalId);
  try {
    sessionStorage.setItem(TERMINAL_STORAGE_KEY, normalized);
    localStorage.removeItem(TERMINAL_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
  return normalized;
};

export const clearPosShiftStorage = () => {
  try {
    sessionStorage.removeItem("shiftCode");
    localStorage.removeItem("shiftCode");
  } catch {
    // Ignore storage access errors
  }
};

export const formatTerminalLabel = (terminalId) => {
  if (!terminalId || typeof terminalId !== "string") {
    return "";
  }
  const upper = terminalId.trim().toUpperCase();
  if (upper === "POS_1" || upper === "POS1") return "POS 1";
  if (upper === "POS_2" || upper === "POS2") return "POS 2";
  return upper;
};

export const formatShiftCodePreview = (terminalId) => {
  const compact = normalizeTerminalId(terminalId).replace("_", "");
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `SHIFT-${compact}-${y}${m}${d}-...`;
};

export const getHeldOrdersStorageKey = (terminalId) =>
  `pos_held_orders_${normalizeTerminalId(terminalId || getPosTerminalId())}`;

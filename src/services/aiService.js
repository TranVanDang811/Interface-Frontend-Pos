import axiosInstance, { getToken } from "./axiosInstance";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || (import.meta.env.PROD ? "/backend" : "http://localhost:8080/backend");

export const aiService = {
  /**
   * Synchronous chat call
   */
  async sendMessage(message, conversationId = null) {
    const response = await axiosInstance.post("/ai/chat", {
      message,
      conversationId,
    });
    return response.data?.result;
  },

  /**
   * Streaming chat via Server-Sent Events (SSE)
   */
  async streamMessage(message, conversationId = null, { onChunk, onMeta, onDone, onError }) {
    const token = getToken();
    const url = `${BASE_URL}/ai/chat/stream`;

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify({ message, conversationId }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";
      let doneNotified = false;

      const notifyDone = () => {
        if (!doneNotified) {
          doneNotified = true;
          if (onDone) onDone();
        }
      };

      const processBlock = (block) => {
        if (!block || !block.trim()) return;

        let eventName = "message";
        const dataLines = [];

        for (const rawLine of block.split("\n")) {
          if (rawLine.startsWith("event:")) {
            eventName = rawLine.slice(6).trim();
          } else if (rawLine.startsWith("data:")) {
            // SSE spec strips only a single optional leading space after "data:", never trailing spaces
            const valuePart = rawLine.startsWith("data: ") ? rawLine.slice(6) : rawLine.slice(5);
            dataLines.push(valuePart);
          }
        }

        if (dataLines.length === 0) return;
        const data = dataLines.join("\n");

        if (eventName === "message") {
          let chunkText = data;
          try {
            const parsed = JSON.parse(data);
            if (parsed && typeof parsed.text === "string") {
              chunkText = parsed.text;
            }
          } catch (_) {
            // Backward compatibility with plain-text chunks
          }
          if (onChunk) onChunk(chunkText);
        } else if (eventName === "meta") {
          try {
            const metaObj = JSON.parse(data);
            if (onMeta) onMeta(metaObj);
          } catch (e) {
            console.warn("Failed to parse AI meta event", e);
          }
        } else if (eventName === "done") {
          notifyDone();
        } else if (eventName === "error") {
          if (onError) onError(new Error(data));
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");
        const blocks = buffer.split("\n\n");
        buffer = blocks.pop() || ""; // keep last incomplete block

        for (const block of blocks) {
          processBlock(block);
        }
      }

      if (buffer.trim()) {
        processBlock(buffer);
      }

      notifyDone();
    } catch (err) {
      console.error("AI Streaming error:", err);
      if (onError) onError(err);
    }
  },

  /**
   * Get all active conversations for current user
   */
  async getConversations() {
    const response = await axiosInstance.get("/ai/conversations");
    return response.data?.result || [];
  },

  /**
   * Get message history for a conversation
   */
  async getConversationMessages(conversationId) {
    const response = await axiosInstance.get(`/ai/conversations/${conversationId}/messages`);
    return response.data?.result || [];
  },

  /**
   * Delete or archive a conversation
   */
  async deleteConversation(conversationId) {
    const response = await axiosInstance.delete(`/ai/conversations/${conversationId}`);
    return response.data;
  },

  /**
   * Get token and cost usage summary
   */
  async getUsageSummary() {
    const response = await axiosInstance.get("/ai/usage");
    return response.data?.result;
  },

  /**
   * Direct Business Tool Queries
   */
  async getSalesSummary(fromDate, toDate) {
    const params = {};
    if (fromDate) params.fromDate = fromDate;
    if (toDate) params.toDate = toDate;
    const response = await axiosInstance.get("/ai/tools/sales-summary", { params });
    return response.data?.result;
  },

  async getTopSellingProducts(limit = 5, fromDate, toDate) {
    const params = { limit };
    if (fromDate) params.fromDate = fromDate;
    if (toDate) params.toDate = toDate;
    const response = await axiosInstance.get("/ai/tools/top-products", { params });
    return response.data?.result;
  },

  async getInventoryStatus(threshold = 10) {
    const response = await axiosInstance.get("/ai/tools/inventory-status", { params: { threshold } });
    return response.data?.result;
  },

  async getShiftRevenue(terminalId, shiftCode) {
    const params = {};
    if (terminalId) params.terminalId = terminalId;
    if (shiftCode) params.shiftCode = shiftCode;
    const response = await axiosInstance.get("/ai/tools/shift-revenue", { params });
    return response.data?.result;
  },

  async compareRevenue(period1Start, period1End, period2Start, period2End) {
    const response = await axiosInstance.get("/ai/tools/revenue-comparison", {
      params: { period1Start, period1End, period2Start, period2End },
    });
    return response.data?.result;
  },

  async getProfitability(limit = 10) {
    const response = await axiosInstance.get("/ai/tools/profitability", { params: { limit } });
    return response.data?.result;
  },
};

export default aiService;

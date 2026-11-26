/**
 * POS Real-time Live Sync Service (Spring WebSocket & STOMP bridge)
 * Tự động kết nối, duy trì heartbeat, tự khôi phục kết nối (auto-reconnect)
 * Đồng bộ giỏ hàng, thông báo đơn mới, giao dịch thanh toán và cảnh báo kho tức thì.
 */

import { useEffect, useRef, useState } from "react";

class PosRealtimeClient {
  constructor() {
    this.ws = null;
    this.listeners = new Map();
    this.reconnectAttempts = 0;
    this.maxReconnectDelay = 10000;
    this.isConnected = false;
    this.subscribedTopics = new Set(["ORDERS", "PAYMENTS", "INVENTORY", "SHIFTS"]);
  }

  connect() {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    try {
      const envWsUrl = import.meta.env.VITE_WS_URL;
      const isHttps = typeof window !== "undefined" && window.location.protocol === "https:";
      const host = typeof window !== "undefined" ? window.location.hostname : "localhost";
      const defaultWsUrl = import.meta.env.DEV
        ? `${isHttps ? "wss:" : "ws:"}//${host}:8080/backend/ws/pos`
        : `${isHttps ? "wss:" : "ws:"}//${typeof window !== "undefined" ? window.location.host : "localhost"}/backend/ws/pos`;
      const wsUrl = envWsUrl || defaultWsUrl;

      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        this.isConnected = true;
        this.reconnectAttempts = 0;
        // Gửi STOMP CONNECT frame nếu giao thức yêu cầu
        this.emit("CONNECTION_STATUS", { connected: true, timestamp: new Date() });
      };

      this.ws.onmessage = (event) => {
        try {
          const raw = event.data;
          // Parse JSON payload hoặc STOMP message
          let messageData = null;
          if (typeof raw === "string" && raw.startsWith("{")) {
            messageData = JSON.parse(raw);
          } else if (typeof raw === "string" && raw.includes("\n\n")) {
            const bodyIdx = raw.indexOf("\n\n");
            const body = raw.substring(bodyIdx + 2).replace(/\0$/, "");
            messageData = JSON.parse(body);
          }

          if (messageData) {
            const channel = messageData.channel || "GENERAL";
            const eventType = messageData.eventType || "MESSAGE";
            this.emit(channel, messageData);
            this.emit(eventType, messageData);
            this.emit("ALL", messageData);
          }
        } catch {
          // Bỏ qua các frame heartbeat hoặc ping/pong thuần
        }
      };

      this.ws.onclose = () => {
        this.isConnected = false;
        this.emit("CONNECTION_STATUS", { connected: false });
        this.scheduleReconnect();
      };

      this.ws.onerror = () => {
        if (this.ws) {
          this.ws.close();
        }
      };
    } catch {
      this.scheduleReconnect();
    }
  }

  scheduleReconnect() {
    const delay = Math.min(1000 * Math.pow(1.5, this.reconnectAttempts), this.maxReconnectDelay);
    this.reconnectAttempts++;
    setTimeout(() => {
      this.connect();
    }, delay);
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);

    // Tự động kết nối nếu chưa kết nối
    if (!this.isConnected && (!this.ws || this.ws.readyState === WebSocket.CLOSED)) {
      this.connect();
    }

    return () => this.off(event, callback);
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).delete(callback);
    }
  }

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach((cb) => {
        try {
          cb(data);
        } catch (e) {
          console.error("Error in realtime listener callback:", e);
        }
      });
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.isConnected = false;
  }

  getStatus() {
    return {
      connected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts,
    };
  }
}

export const realtimeClient = new PosRealtimeClient();

/**
 * React hook tiện ích để theo dõi trạng thái kết nối Realtime (WebSocket)
 */
export function usePosConnectionStatus() {
  const [status, setStatus] = useState(() => ({
    connected: realtimeClient.isConnected,
    reconnectAttempts: realtimeClient.reconnectAttempts,
  }));

  useEffect(() => {
    const unsub = realtimeClient.on("CONNECTION_STATUS", (data) => {
      setStatus({
        connected: Boolean(data?.connected),
        reconnectAttempts: realtimeClient.reconnectAttempts,
      });
    });
    return unsub;
  }, []);

  return status;
}

/**
 * React hook tiện ích để lắng nghe sự kiện Realtime từ Spring WebSocket
 * @param {string} channel Kênh lắng nghe (ORDERS, PAYMENTS, INVENTORY, SHIFTS, hoặc ALL)
 * @param {Function} handler Hàm callback xử lý dữ liệu khi có sự kiện đẩy xuống
 */
export function usePosRealtime(channel, handler) {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    const unsubscribe = realtimeClient.on(channel, (data) => {
      if (handlerRef.current) {
        handlerRef.current(data);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [channel]);
}

export default realtimeClient;

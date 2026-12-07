/**
 * POS Real-time Live Sync Service (Spring WebSocket & STOMP Protocol Bridge)
 * Tự động kết nối, đàm phán STOMP 1.1/1.2 frame, duy trì heartbeat, tự khôi phục kết nối.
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
    this.heartbeatTimer = null;
    this.serverHeartbeatTimeout = null;
    this.reconnectTimer = null;
    this.manualDisconnect = false;
    this.subscribedTopics = new Set([
      "/topic/orders",
      "/topic/payments",
      "/topic/inventory",
      "/topic/shifts",
    ]);
  }

  connect() {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    let token = null;
    try {
      if (typeof window !== "undefined") {
        token = sessionStorage.getItem("token") || localStorage.getItem("token");
      }
    } catch {
      // Ignore storage access errors
    }
    if (!token) {
      return;
    }

    this.manualDisconnect = false;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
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
        // Gửi STOMP CONNECT frame với JWT token nếu có
        this.sendConnectFrame();
      };

      this.ws.onmessage = (event) => {
        this.handleRawMessage(event.data);
      };

      this.ws.onclose = () => {
        this.cleanupConnection();
        this.scheduleReconnect();
      };

      this.ws.onerror = () => {
        if (this.ws) {
          this.ws.close();
        }
      };
    } catch {
      this.cleanupConnection();
      this.scheduleReconnect();
    }
  }

  sendConnectFrame() {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;

    let token = null;
    try {
      if (typeof window !== "undefined") {
        token = sessionStorage.getItem("token") || localStorage.getItem("token");
      }
    } catch {
      // Bỏ qua lỗi truy cập storage
    }

    let frame = "CONNECT\naccept-version:1.1,1.2\nheart-beat:10000,10000\n";
    if (token) {
      frame += `authorization:Bearer ${token}\n`;
      frame += `passcode:${token}\n`;
    }
    frame += "\n\0";

    this.ws.send(frame);
  }

  sendSubscriptions() {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;

    let subIndex = 0;
    this.subscribedTopics.forEach((topic) => {
      const subFrame = `SUBSCRIBE\nid:sub-${subIndex++}\ndestination:${topic}\nack:auto\n\n\0`;
      this.ws.send(subFrame);
    });
  }

  startHeartbeat() {
    this.stopHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send("\n");
      }
    }, 10000);
  }

  stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    if (this.serverHeartbeatTimeout) {
      clearTimeout(this.serverHeartbeatTimeout);
      this.serverHeartbeatTimeout = null;
    }
  }

  cleanupConnection() {
    this.stopHeartbeat();
    if (this.isConnected) {
      this.isConnected = false;
      this.emit("CONNECTION_STATUS", { connected: false });
    }
  }

  handleRawMessage(raw) {
    if (!raw) return;

    // Heartbeat từ server (\n hoặc \r\n)
    if (raw === "\n" || raw === "\r\n") {
      return;
    }

    // Tách các STOMP frame kết thúc bằng \0
    const rawFrames = typeof raw === "string" ? raw.split("\0") : [];
    for (const rawFrame of rawFrames) {
      const trimmed = rawFrame.trim();
      if (!trimmed) continue;

      // Phân tách Header và Body của STOMP frame
      const splitIndex = trimmed.indexOf("\n\n");
      const headerPart = splitIndex !== -1 ? trimmed.substring(0, splitIndex) : trimmed;
      const bodyPart = splitIndex !== -1 ? trimmed.substring(splitIndex + 2) : "";

      const headerLines = headerPart.split("\n").map((l) => l.trim()).filter(Boolean);
      const command = headerLines[0];
      const headers = {};

      for (let i = 1; i < headerLines.length; i++) {
        const colonIdx = headerLines[i].indexOf(":");
        if (colonIdx !== -1) {
          const key = headerLines[i].substring(0, colonIdx).trim().toLowerCase();
          const val = headerLines[i].substring(colonIdx + 1).trim();
          headers[key] = val;
        }
      }

      if (command === "CONNECTED") {
        this.isConnected = true;
        this.reconnectAttempts = 0;
        this.startHeartbeat();
        this.sendSubscriptions();
        this.emit("CONNECTION_STATUS", { connected: true, timestamp: new Date() });
      } else if (command === "MESSAGE") {
        let messageData = null;
        try {
          if (bodyPart) {
            messageData = JSON.parse(bodyPart);
          }
        } catch {
          messageData = { raw: bodyPart };
        }

        if (messageData) {
          const destination = headers["destination"] || "";
          let channel = messageData.channel;
          if (!channel) {
            if (destination.includes("orders")) channel = "ORDERS";
            else if (destination.includes("payments")) channel = "PAYMENTS";
            else if (destination.includes("inventory")) channel = "INVENTORY";
            else if (destination.includes("shifts")) channel = "SHIFTS";
            else channel = "GENERAL";
          }

          const eventType = messageData.eventType || "MESSAGE";
          this.emit(channel, messageData);
          this.emit(eventType, messageData);
          this.emit("ALL", messageData);
        }
      } else if (command === "ERROR") {
        console.warn("STOMP Error frame:", headers["message"] || bodyPart);
      } else if (typeof raw === "string" && raw.startsWith("{")) {
        // Fallback xử lý direct JSON payload nếu không qua STOMP frame
        try {
          const messageData = JSON.parse(raw);
          const channel = messageData.channel || "GENERAL";
          const eventType = messageData.eventType || "MESSAGE";
          this.emit(channel, messageData);
          this.emit(eventType, messageData);
          this.emit("ALL", messageData);
        } catch {
          // Bỏ qua lỗi parse
        }
      }
    }
  }

  scheduleReconnect() {
    if (this.manualDisconnect) return;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }
    const delay = Math.min(1000 * Math.pow(1.5, this.reconnectAttempts), this.maxReconnectDelay);
    this.reconnectAttempts++;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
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
    this.manualDisconnect = true;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.cleanupConnection();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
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

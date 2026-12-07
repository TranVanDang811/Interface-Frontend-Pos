import React, { useState, useEffect, useRef } from "react";
import {
  Card,
  CardBody,
  Typography,
  Button,
  Chip,
  IconButton,
  Tooltip,
} from "@material-tailwind/react";
import {
  SparklesIcon,
  PaperAirplaneIcon,
  TrashIcon,
  ArrowPathIcon,
  ChatBubbleLeftRightIcon,
  PlusIcon,
  ShieldCheckIcon,
  CpuChipIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/solid";
import aiService from "@/services/aiService";

const SUGGESTED_QUESTIONS = [
  { label: "Doanh thu hôm nay?", icon: "☕" },
  { label: "Tổng số đơn hàng hôm nay?", icon: "📦" },
  { label: "Sản phẩm bán chạy nhất?", icon: "🏆" },
  { label: "Sản phẩm có lợi nhuận cao nhất?", icon: "📈" },
  { label: "Sản phẩm sắp hết hàng?", icon: "⚠️" },
  { label: "Doanh thu theo ca?", icon: "🕒" },
  { label: "So sánh doanh thu tuần này và tuần trước?", icon: "📊" },
  { label: "Phân tích xu hướng kinh doanh?", icon: "🔍" },
];

export function AiAssistant() {
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [useStreaming, setUseStreaming] = useState(true);
  const [isStreamingActive, setIsStreamingActive] = useState(false);
  const [usageSummary, setUsageSummary] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const skipNextLoadRef = useRef(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingText]);

  // Load conversations and usage on mount
  useEffect(() => {
    loadConversations();
    loadUsage();
  }, []);

  // Load messages when conversation changes
  useEffect(() => {
    if (activeConversationId) {
      if (skipNextLoadRef.current) {
        skipNextLoadRef.current = false;
        return;
      }
      loadMessages(activeConversationId);
    } else {
      setMessages([]);
    }
  }, [activeConversationId]);

  const loadConversations = async () => {
    try {
      const list = await aiService.getConversations();
      setConversations(list);
      if (list.length > 0 && !activeConversationId) {
        setActiveConversationId(list[0].id);
      }
    } catch (err) {
      console.error("Failed to load conversations:", err);
    }
  };

  const loadMessages = async (convId) => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const msgList = await aiService.getConversationMessages(convId);
      setMessages(msgList);
    } catch (err) {
      setErrorMsg("Không thể tải lịch sử tin nhắn: " + (err.message || err));
    } finally {
      setLoading(false);
    }
  };

  const loadUsage = async () => {
    try {
      const usage = await aiService.getUsageSummary();
      setUsageSummary(usage);
    } catch (err) {
      console.error("Failed to load AI usage:", err);
    }
  };

  const handleNewConversation = () => {
    setActiveConversationId(null);
    setMessages([]);
    setErrorMsg(null);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const handleDeleteConversation = async (convId, e) => {
    e.stopPropagation();
    if (!window.confirm("Bạn có chắc chắn muốn xóa cuộc trò chuyện này?")) return;
    try {
      await aiService.deleteConversation(convId);
      setConversations((prev) => prev.filter((c) => c.id !== convId));
      if (activeConversationId === convId) {
        handleNewConversation();
      }
    } catch (err) {
      alert("Lỗi khi xóa cuộc trò chuyện: " + err.message);
    }
  };

  const fallbackSyncChat = async (trimmed) => {
    try {
      const response = await aiService.sendMessage(trimmed, activeConversationId);
      if (!activeConversationId && response?.conversationId) {
        skipNextLoadRef.current = true;
        setActiveConversationId(response.conversationId);
      }
      const assistantMsg = {
        id: response?.messageId || "msg-" + Date.now(),
        role: "ASSISTANT",
        content: response?.reply || "Đã xử lý yêu cầu.",
        toolCallsJson: response?.executedTools ? JSON.stringify(response.executedTools) : null,
        createdAt: response?.createdAt || new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
      loadConversations();
      loadUsage();
    } catch (err) {
      console.error("Chat error:", err);
      const errorContent = err.response?.data?.message || err.message || "Đã xảy ra lỗi khi trao đổi với AI.";
      setErrorMsg(errorContent);
      setMessages((prev) => [
        ...prev,
        {
          id: "err-" + Date.now(),
          role: "ASSISTANT",
          content: `⚠️ **Lỗi:** ${errorContent}`,
          createdAt: new Date().toISOString(),
        },
      ]);
    }
  };

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputText;
    if (!text || !text.trim() || loading || isStreamingActive) return;

    const trimmed = text.trim();
    setInputText("");
    setErrorMsg(null);

    // Optimistic user message append
    const tempUserMsg = {
      id: "temp-" + Date.now(),
      role: "USER",
      content: trimmed,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);
    setLoading(true);

    if (useStreaming) {
      setIsStreamingActive(true);
      let fullContent = "";
      let capturedMeta = null;

      try {
        await aiService.streamMessage(trimmed, activeConversationId, {
          onChunk: (chunk) => {
            fullContent += chunk;
            setStreamingText(fullContent);
          },
          onMeta: (meta) => {
            capturedMeta = meta;
            if (meta?.conversationId && !activeConversationId) {
              skipNextLoadRef.current = true;
              setActiveConversationId(meta.conversationId);
            }
          },
          onDone: () => {
            setIsStreamingActive(false);
            setStreamingText("");
            setLoading(false);
            if (fullContent.trim()) {
              const assistantMsg = {
                id: capturedMeta?.messageId || "msg-" + Date.now(),
                role: "ASSISTANT",
                content: fullContent,
                toolCallsJson: capturedMeta?.executedTools
                  ? JSON.stringify(capturedMeta.executedTools)
                  : null,
                createdAt: new Date().toISOString(),
              };
              setMessages((prev) => [...prev, assistantMsg]);
              loadConversations();
              loadUsage();
            }
          },
          onError: (streamErr) => {
            console.warn("SSE stream failed, falling back to REST sync chat:", streamErr);
            setIsStreamingActive(false);
            setStreamingText("");
            fallbackSyncChat(trimmed).finally(() => setLoading(false));
          },
        });
      } catch (streamErr) {
        setIsStreamingActive(false);
        setStreamingText("");
        await fallbackSyncChat(trimmed);
        setLoading(false);
      }
    } else {
      try {
        await fallbackSyncChat(trimmed);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Simple Markdown Parser to render tables, bold, lists cleanly
  const renderMarkdown = (content) => {
    if (!content) return null;

    const lines = content.split("\n");
    const elements = [];
    let inTable = false;
    let tableHeaders = [];
    let tableRows = [];

    const flushTable = (key) => {
      if (!inTable) return;
      elements.push(
        <div key={key} className="overflow-x-auto my-3 border border-amber-900/20 dark:border-amber-700/30 rounded-lg">
          <table className="min-w-full text-xs text-left">
            <thead className="bg-amber-100/70 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 uppercase font-semibold">
              <tr>
                {tableHeaders.map((th, idx) => (
                  <th key={idx} className="px-3 py-2 border-b border-amber-900/10">
                    {th}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-900/10 dark:divide-amber-800/20">
              {tableRows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-amber-50/50 dark:hover:bg-amber-900/10">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3 py-2 text-content-primary">
                      {cell.replace(/`/g, "").replace(/\*\*/g, "")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      inTable = false;
      tableHeaders = [];
      tableRows = [];
    };

    lines.forEach((line, lineIdx) => {
      const trimmed = line.trim();

      // Check table row
      if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
        const cols = trimmed.split("|").slice(1, -1).map((c) => c.trim());
        if (!inTable) {
          inTable = true;
          tableHeaders = cols;
        } else if (cols.every((c) => c.match(/^:?-+:?$/))) {
          // separator line, skip
        } else {
          tableRows.push(cols);
        }
        return;
      }

      if (inTable) {
        flushTable(`table-${lineIdx}`);
      }

      // Headers
      if (trimmed.startsWith("### ") || trimmed.startsWith("## ") || trimmed.startsWith("# ")) {
        const headingText = trimmed.replace(/^#{1,3}\s+/, "");
        elements.push(
          <Typography key={lineIdx} variant="h6" className="text-amber-800 dark:text-amber-300 font-bold mt-3 mb-1">
            {formatInlineMarkdown(headingText)}
          </Typography>
        );
      } else if (trimmed.startsWith("#### ")) {
        elements.push(
          <Typography key={lineIdx} variant="small" className="text-amber-700 dark:text-amber-400 font-bold mt-2 mb-1">
            {formatInlineMarkdown(trimmed.replace("#### ", ""))}
          </Typography>
        );
      } else if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
        // Bullet list
        const text = trimmed.slice(2);
        elements.push(
          <div key={lineIdx} className="flex items-start gap-2 my-0.5 text-xs text-content-primary">
            <span className="text-amber-500 font-bold mt-0.5">•</span>
            <span>{formatInlineMarkdown(text)}</span>
          </div>
        );
      } else if (trimmed.length > 0) {
        elements.push(
          <Typography key={lineIdx} className="text-xs my-1 text-content-primary leading-relaxed">
            {formatInlineMarkdown(trimmed)}
          </Typography>
        );
      }
    });

    if (inTable) {
      flushTable(`table-end`);
    }

    return elements;
  };

  const formatInlineMarkdown = (text) => {
    // Bold, inline code, emojis
    const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i} className="font-semibold text-amber-900 dark:text-amber-200">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code key={i} className="px-1.5 py-0.5 bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 rounded font-mono text-[11px]">
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });
  };

  return (
    <div className="flex flex-col lg:flex-row gap-4 min-h-[calc(100dvh-140px)] lg:h-[calc(100vh-140px)] lg:h-[calc(100dvh-140px)]">
      {/* LEFT SIDEBAR: Conversations List */}
      <Card className="w-full lg:w-72 xl:w-80 max-h-60 lg:max-h-none flex flex-col bg-surface border border-border rounded-xl shrink-0 shadow-none">
        <div className="p-3 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SparklesIcon className="w-5 h-5 text-brand-600 dark:text-accent-400" />
            <Typography variant="h6" className="text-content-heading text-sm font-semibold">
              AI Conversations
            </Typography>
          </div>
          <Button
            size="sm"
            onClick={handleNewConversation}
            className="flex items-center gap-1 px-3 py-1.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-semibold normal-case shadow-none"
          >
            <PlusIcon className="w-3.5 h-3.5" /> Mới
          </Button>
        </div>

        {/* Usage stats strip */}
        {usageSummary && (
          <div className="px-3 py-2 bg-canvas-subtle border-b border-border text-xs flex justify-between items-center text-content-secondary">
            <span>Tokens hôm nay: <strong className="text-content-heading">{usageSummary.todayTokens.toLocaleString()}</strong></span>
            <Chip
              size="sm"
              variant="ghost"
              color={usageSummary.quotaExceeded ? "red" : "amber"}
              value={`${Math.round((usageSummary.todayTokens / usageSummary.dailyLimit) * 100)}%`}
              className="text-xs py-0 px-1.5"
            />
          </div>
        )}

        {/* Conversation list */}
        <div className="flex-1 overflow-y-auto divide-y divide-border/50 p-1">
          {conversations.length === 0 ? (
            <div className="p-6 text-center text-content-muted text-xs">
              <ChatBubbleLeftRightIcon className="w-8 h-8 mx-auto mb-2 opacity-40" />
              Chưa có cuộc trò chuyện nào. Bấm "+ Mới" để bắt đầu!
            </div>
          ) : (
            conversations.map((conv) => {
              const isActive = conv.id === activeConversationId;
              return (
                <div
                  key={conv.id}
                  onClick={() => setActiveConversationId(conv.id)}
                  className={`group flex items-center justify-between p-2.5 rounded-lg cursor-pointer transition-colors text-xs ${
                    isActive
                      ? "bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-accent-300 font-semibold"
                      : "hover:bg-hover text-content-primary"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <ChatBubbleLeftRightIcon className="w-4 h-4 shrink-0 text-brand-600 dark:text-accent-400" />
                    <span className="truncate">{conv.title}</span>
                  </div>
                  <IconButton
                    size="sm"
                    variant="text"
                    color="red"
                    onClick={(e) => handleDeleteConversation(conv.id, e)}
                    className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity w-7 h-7 sm:w-6 sm:h-6 shrink-0"
                  >
                    <TrashIcon className="w-3.5 h-3.5" />
                  </IconButton>
                </div>
              );
            })
          )}
        </div>
      </Card>

      {/* RIGHT MAIN: Chat thread & Composer */}
      <Card className="flex-1 min-w-0 min-h-[460px] lg:min-h-0 flex flex-col bg-surface border border-border rounded-xl overflow-hidden shadow-none">
        {/* Header */}
        <div className="px-4 py-3 border-b border-border flex flex-wrap items-center justify-between gap-2 bg-canvas-subtle/40">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-8 h-8 rounded-lg bg-canvas-subtle border border-border flex items-center justify-center text-brand-700 dark:text-accent-300 shrink-0">
              <CpuChipIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <Typography variant="small" className="font-semibold text-content-heading truncate">
                Trợ Lý Phân Tích Kinh Doanh Đẳng Cấp Coffee
              </Typography>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-content-muted">
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <CheckCircleIcon className="w-3.5 h-3.5 shrink-0" /> Chế độ Read-Only an toàn
                </span>
                <span className="hidden sm:inline">•</span>
                <span className="hidden sm:inline">Công cụ: Spring AI Tool Calling</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setUseStreaming((prev) => !prev)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors flex items-center gap-1.5 ${
                useStreaming
                  ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/50"
                  : "bg-canvas-subtle text-content-muted border-border"
              }`}
              title="Bật/Tắt phản hồi dạng Streaming trực tiếp từng ký tự"
            >
              <span className={`w-2 h-2 rounded-full ${useStreaming ? "bg-emerald-500" : "bg-content-muted/40"}`} />
              <span className="hidden sm:inline">{useStreaming ? "SSE: Trực tiếp" : "SSE: Tiêu chuẩn"}</span>
            </button>

            <Tooltip content="Làm mới cuộc trò chuyện">
              <IconButton
                size="sm"
                variant="text"
                color="blue-gray"
                onClick={() => activeConversationId && loadMessages(activeConversationId)}
              >
                <ArrowPathIcon className="w-4 h-4" />
              </IconButton>
            </Tooltip>
          </div>
        </div>

        {/* Message Thread */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 max-w-lg mx-auto">
              <div className="w-12 h-12 rounded-xl bg-canvas-subtle border border-border flex items-center justify-center text-brand-700 dark:text-accent-300 mb-3">
                <SparklesIcon className="w-6 h-6" />
              </div>
              <Typography variant="h6" className="text-content-primary font-bold mb-1">
                Chào bạn! Tôi có thể giúp gì cho việc kinh doanh hôm nay?
              </Typography>
              <Typography className="text-xs text-content-muted mb-6">
                Đặt câu hỏi bằng tiếng Việt tự nhiên để tra cứu doanh thu, lợi nhuận món, cảnh báo tồn kho và xu hướng bán hàng.
              </Typography>

              {/* Quick Questions Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full text-left">
                {SUGGESTED_QUESTIONS.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(q.label)}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl border border-border bg-card/60 hover:bg-amber-500/10 hover:border-amber-500/30 transition-all text-xs text-content-primary text-left"
                  >
                    <span className="text-base">{q.icon}</span>
                    <span className="font-medium truncate">{q.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isUser = msg.role === "USER";
              let executedTools = [];
              if (msg.toolCallsJson) {
                try {
                  executedTools = JSON.parse(msg.toolCallsJson);
                } catch (e) {}
              }

              return (
                <div
                  key={msg.id || idx}
                  className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}
                >
                  {!isUser && (
                    <div className="w-7 h-7 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-600 shrink-0 mt-0.5">
                      <SparklesIcon className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-[92%] sm:max-w-[78%] min-w-0 break-words rounded-2xl p-3 text-xs ${
                      isUser
                        ? "bg-brand-600 text-white rounded-tr-none"
                        : "bg-canvas-subtle border border-border rounded-tl-none text-content-primary"
                    }`}
                  >
                    {/* Tool execution badge */}
                    {!isUser && executedTools.length > 0 && (
                      <div className="mb-2 flex flex-wrap gap-1">
                        {executedTools.map((tool, tIdx) => (
                          <span
                            key={tIdx}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-accent-300 font-mono"
                          >
                            ⚡ Tool: {tool}
                          </span>
                        ))}
                      </div>
                    )}

                    {isUser ? (
                      <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    ) : (
                      <div className="space-y-1">{renderMarkdown(msg.content)}</div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {/* Active Streaming SSE Message Bubble */}
          {streamingText && (
            <div className="flex gap-3 justify-start animate-fade-in">
              <div className="w-7 h-7 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-600 shrink-0 mt-0.5">
                <SparklesIcon className="w-4 h-4 animate-spin text-amber-500" />
              </div>
              <div className="max-w-[92%] sm:max-w-[78%] min-w-0 break-words rounded-2xl p-3 text-xs bg-canvas-subtle border border-brand-200 dark:border-brand-700/50 rounded-tl-none text-content-primary">
                <div className="flex items-center gap-1.5 mb-1.5 text-xs text-brand-600 dark:text-accent-400 font-semibold">
                  <span className="w-2 h-2 rounded-full bg-brand-600" />
                  <span>AI đang trả lời...</span>
                </div>
                <div className="space-y-1">{renderMarkdown(streamingText)}</div>
              </div>
            </div>
          )}

          {/* Loading typing indicator */}
          {loading && !streamingText && (
            <div className="flex gap-3 justify-start">
              <div className="w-7 h-7 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-600 shrink-0">
                <SparklesIcon className="w-4 h-4 animate-spin" />
              </div>
              <div className="bg-card border border-border rounded-2xl rounded-tl-none p-3 text-xs flex items-center gap-2 text-content-muted">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-bounce [animation-delay:0.2s]" />
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-bounce [animation-delay:0.4s]" />
                <span className="text-xs ml-1">Đang phân tích số liệu kinh doanh...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Quick Question Pills Bar */}
        {messages.length > 0 && (
          <div className="px-4 py-1.5 border-t border-border/60 bg-canvas/30 flex gap-2 overflow-x-auto scrollbar-none">
            {SUGGESTED_QUESTIONS.slice(0, 4).map((q, idx) => (
              <button
                key={idx}
                disabled={loading}
                onClick={() => handleSendMessage(q.label)}
                className="shrink-0 text-xs px-2.5 py-1 rounded-full border border-border bg-surface hover:bg-canvas-subtle transition-colors text-content-primary"
              >
                {q.icon} {q.label}
              </button>
            ))}
          </div>
        )}

        {/* Input composer */}
        <div className="p-3 border-t border-border bg-surface">
          <div className="flex items-end gap-2 bg-canvas/70 rounded-xl border border-border p-2 focus-within:border-amber-500 transition-colors">
            <textarea
              ref={textareaRef}
              rows={2}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Nhập câu hỏi phân tích kinh doanh... (Enter để gửi, Shift+Enter xuống dòng)"
              className="flex-1 bg-transparent border-0 outline-none resize-none text-xs text-content-primary placeholder:text-content-muted"
            />
            <IconButton
              size="sm"
              color="amber"
              disabled={loading || !inputText.trim()}
              onClick={() => handleSendMessage()}
              className="shrink-0 rounded-lg shadow-none"
            >
              <PaperAirplaneIcon className="w-4 h-4" />
            </IconButton>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default AiAssistant;

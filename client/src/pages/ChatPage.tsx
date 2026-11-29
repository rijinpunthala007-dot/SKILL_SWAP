import { useState, useRef, useEffect, useCallback, useMemo, memo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Send,
  ArrowLeft,
  Video,
  VideoOff,
  Paperclip,
  File as FileIcon,
  Loader2,
  Gamepad2,
  X,
  Check,
  Download,
  Copy,
  Code2,
  Maximize2,
  Clock,
  Trash2,
  Ban,
} from 'lucide-react';
import { conversationsApi, uploadsApi } from '../services/api.service';
import { useAuthStore } from '../store/authStore';
import { useSocketChat } from '../hooks/useSocketChat';
import { getSocket } from '../lib/socket';
import { MessageSkeleton } from '../components/ui/Skeletons';
import { format } from 'date-fns';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { Message } from '../types';
import clsx from 'clsx';
import toast from 'react-hot-toast';
import hljs from 'highlight.js/lib/common';

const RAW_CODE_PATTERN =
  /^\s*(import\s+|export\s+|from\s+\S+\s+import|def\s+|class\s+|function\s+|const\s+|let\s+|var\s+|#include\b|SELECT\s+|INSERT\s+|UPDATE\s+|DELETE\s+FROM|CREATE\s+TABLE|public\s+static\s+void|<(!DOCTYPE|html|div|script|style)\b|package\s+|func\s+|fn\s+)/im;

function isLikelyRawCode(text: string): boolean {
  const lines = text.trim().split(/\r?\n/);
  return lines.length >= 3 && RAW_CODE_PATTERN.test(text);
}

function getAttachmentExpiryInfo(
  attachment: NonNullable<Message['attachment']>,
  createdAt: string
): { expired: boolean; label: string } {
  const expiresAtDate = attachment.expiresAt
    ? new Date(attachment.expiresAt)
    : new Date(new Date(createdAt).getTime() + 5 * 24 * 60 * 60 * 1000);
  const msLeft = expiresAtDate.getTime() - Date.now();
  const expired = Boolean(attachment.isExpired) || !attachment.url || msLeft <= 0;

  if (expired) {
    return { expired: true, label: 'Attachment expired' };
  }

  const hoursLeft = msLeft / (60 * 60 * 1000);
  if (hoursLeft >= 24) {
    const days = Math.min(5, Math.ceil(hoursLeft / 24));
    return { expired: false, label: `Expires in ${days}d` };
  }
  if (hoursLeft >= 1) {
    return { expired: false, label: `Expires in ${Math.ceil(hoursLeft)}h` };
  }
  return { expired: false, label: 'Expires soon' };
}

const SUPPORTED_LANGS = [
  'python', 'javascript', 'typescript', 'java', 'cpp', 'c', 'csharp',
  'sql', 'xml', 'css', 'bash', 'json', 'go', 'rust', 'php', 'kotlin', 'swift', 'dart',
];

function detectFastLanguage(code: string): string | null {
  if (/\b(console\.log|const\s+\w+\s*=|let\s+\w+\s*=|=>)\b/.test(code)) return 'javascript';
  if (/\b(SELECT\s+.+\s+FROM|CREATE\s+TABLE|INSERT\s+INTO)\b/i.test(code)) return 'sql';
  if (/#include\s*<|std::/.test(code)) return 'cpp';
  if (/\bpublic\s+(static\s+void\s+main|class)\b/.test(code)) return 'java';
  if (/^\s*(from\s+\S+\s+import|import\s+\S+|def\s+\w+\s*\(|print\s*\()/m.test(code)) return 'python';
  return null;
}

const CodeBlockCard = memo(function CodeBlockCard({
  language,
  code,
}: {
  language?: string;
  code: string;
}) {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    return () => clearTimeout(copyTimerRef.current);
  }, []);

  const { detectedLanguage, highlightedHtml } = useMemo(() => {
    const explicitLang = language?.trim().toLowerCase();
    if (explicitLang && explicitLang !== 'code' && hljs.getLanguage(explicitLang)) {
      const res = hljs.highlight(code, { language: explicitLang });
      return {
        detectedLanguage: explicitLang === 'xml' ? 'html' : explicitLang,
        highlightedHtml: res.value,
      };
    }

    const fastLang = detectFastLanguage(code);
    if (fastLang && hljs.getLanguage(fastLang)) {
      const res = hljs.highlight(code, { language: fastLang });
      return {
        detectedLanguage: fastLang,
        highlightedHtml: res.value,
      };
    }

    const detected = hljs.highlightAuto(code, SUPPORTED_LANGS);
    return {
      detectedLanguage:
        detected.language === 'xml'
          ? 'html'
          : detected.language || (explicitLang && explicitLang !== 'code' ? explicitLang : 'code'),
      highlightedHtml: detected.value,
    };
  }, [code, language]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy code');
    }
  };

  return (
    <div className="my-1.5 max-w-full rounded-xl overflow-hidden border border-[#264D45] bg-[#0F1E1A] text-[#F5F4F0] text-left">
      <div className="px-3.5 py-2 bg-[#16302B] border-b border-[#264D45] flex items-center justify-between text-xs">
        <span className="font-mono text-[#8FB3A6]">{detectedLanguage}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-[#C2D6CE] hover:text-white transition-colors duration-150 font-medium"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#28A745]" />
              <span>Copied ✓</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3.5 max-w-full overflow-x-auto font-mono text-[13px] leading-relaxed">
        <code
          className="hljs whitespace-pre"
          dangerouslySetInnerHTML={{ __html: highlightedHtml }}
        />
      </pre>
    </div>
  );
});

function renderInlineCode(text: string, isMine: boolean) {
  const parts = text.split(/(`[^`\n]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={idx}
          className={clsx(
            'font-mono text-xs px-1.5 py-0.5 rounded',
            isMine ? 'bg-black/15' : 'bg-[#F5F4F0] text-[#16302B] border border-[#E5E4DF]'
          )}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

const MessageContent = memo(function MessageContent({
  content,
  isMine,
}: {
  content: string;
  isMine: boolean;
}) {
  const parts = useMemo(
    () => (content ? content.split(/(```[\w-]*\r?\n[\s\S]*?```)/g) : []),
    [content]
  );

  if (!content) return null;

  return (
    <div className="space-y-1.5 min-w-0">
      {parts.map((part, idx) => {
        if (!part) return null;
        const fencedMatch = part.match(/^```([\w-]*)\r?\n([\s\S]*?)```$/);
        if (fencedMatch) {
          const language = fencedMatch[1] || 'code';
          const code = fencedMatch[2].replace(/\r?\n$/, '');
          return <CodeBlockCard key={idx} language={language} code={code} />;
        }
        if (isLikelyRawCode(part)) {
          return <CodeBlockCard key={idx} code={part.trim()} />;
        }
        return (
          <span key={idx} className="whitespace-pre-wrap break-words block">
            {renderInlineCode(part, isMine)}
          </span>
        );
      })}
    </div>
  );
});

export function ChatPage() {
  useDocumentTitle('Messages — SkillSwap');
  const { conversationId } = useParams<{ conversationId: string }>();
  const user = useAuthStore((s) => s.user);
  const qc = useQueryClient();
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const [showVideoCall, setShowVideoCall] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [downloadingUrl, setDownloadingUrl] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<{ url: string; name: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastSeenRef = useRef<string | undefined>(undefined);

  const [challengeState, setChallengeState] = useState<{
    status: 'idle' | 'requested' | 'receiving_request' | 'active' | 'finished';
    skill?: string;
    challengeId?: string;
    challengerId?: string;
    opponentId?: string;
    currentQuestion?: { questionText: string; choices: string[] };
    questionIndex?: number;
    totalQuestions?: number;
    scores?: Record<string, number>;
    roundResult?: { correctOptionIndex: number; scores: Record<string, number> };
    timeLeft?: number;
    myAnswer?: number;
  }>({ status: 'idle' });
  const challengeTimerRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const challengeEndTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Jitsi Video Call embed logic
  useEffect(() => {
    if (showVideoCall && conversationId && user) {
      const JitsiAPI = (
        window as unknown as {
          JitsiMeetExternalAPI?: new (domain: string, options: Record<string, unknown>) => {
            dispose: () => void;
          };
        }
      ).JitsiMeetExternalAPI;

      if (!JitsiAPI) {
        toast.error('Video service failed to load. Please refresh and try again.');
        setShowVideoCall(false);
        return;
      }

      const domain = 'meet.jit.si';
      const options = {
        roomName: `SkillSwap-${conversationId}`,
        width: '100%',
        height: '100%',
        parentNode: document.querySelector('#jitsi-container'),
        userInfo: {
          displayName: user.name,
          email: user.email,
        },
        interfaceConfigOverwrite: {
          TILE_VIEW_MAX_COLUMNS: 2,
        },
        configOverwrite: {
          startWithAudioMuted: true,
          startWithVideoMuted: true,
        },
      };
      const api = new JitsiAPI(domain, options);

      return () => {
        api.dispose();
      };
    }
  }, [showVideoCall, conversationId, user]);

  // Load initial messages
  const {
    data: convData,
    isLoading: loadingConv,
    isError: errorConv,
    refetch: refetchConv,
  } = useQuery({
    queryKey: ['conversation', conversationId],
    queryFn: () => conversationsApi.getMessages(conversationId!, { limit: 50 }),
    enabled: !!conversationId,
  });

  useEffect(() => {
    if (convData?.data?.data) {
      const msgs = convData.data.data;
      setMessages(msgs);
      if (msgs.length > 0) {
        lastSeenRef.current = msgs[msgs.length - 1]._id;
      }
    }
  }, [convData]);

  // Scroll to bottom on initial load
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const onMessageReceived = useCallback(
    (msg: Message) => {
      setMessages((prev) => {
        const existingIndex = prev.findIndex((m) => m.tempId && m.tempId === msg.tempId);
        if (existingIndex !== -1) {
          const updated = [...prev];
          updated[existingIndex] = { ...msg, pending: false };
          return updated;
        }
        if (prev.some((m) => m._id === msg._id)) return prev;
        return [...prev, msg];
      });
      lastSeenRef.current = msg._id;
      qc.invalidateQueries({ queryKey: ['conversations'] });
    },
    [qc]
  );

  const onTyping = useCallback(
    (userId: string) => {
      if (userId !== user?.id) {
        setTypingUsers((prev) => new Set([...prev, userId]));
      }
    },
    [user?.id]
  );

  const onStopTyping = useCallback((userId: string) => {
    setTypingUsers((prev) => {
      const next = new Set(prev);
      next.delete(userId);
      return next;
    });
  }, []);

  const onMessagesRead = useCallback((_userId: string) => {
    setMessages((prev) =>
      prev.map((m) => ({ ...m, readBy: [...new Set([...m.readBy, _userId])] }))
    );
  }, []);

  const onBackfill = useCallback((backfillMessages: Message[]) => {
    setMessages((prev) => {
      const existingIds = new Set(prev.map((m) => m._id));
      const newMsgs = backfillMessages.filter((m) => !existingIds.has(m._id));
      return [...prev, ...newMsgs].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    });
  }, []);

  const onMessageDeleted = useCallback(
    ({ messageId }: { conversationId: string; messageId: string }) => {
      setMessages((prev) =>
        prev.map((m) =>
          m._id === messageId
            ? { ...m, isDeleted: true, content: '', attachment: undefined }
            : m
        )
      );
      qc.invalidateQueries({ queryKey: ['conversations'] });
    },
    [qc]
  );

  const { sendMessage, sendTyping, markRead, deleteMessage } = useSocketChat({
    conversationId: conversationId!,
    onMessageReceived,
    onTyping,
    onStopTyping,
    onMessagesRead,
    lastSeenMessageId: lastSeenRef.current,
    onBackfill,
    onMessageDeleted,
    onChallengeRequestReceived: (data) => {
      const myId = user?.id || (user as any)?._id;
      if (String(data.challengerId) === String(myId)) return;
      setChallengeState((prev) => ({
        ...prev,
        status: 'receiving_request',
        challengeId: data.challengeId,
        challengerId: data.challengerId,
        skill: data.skill,
      }));
    },
    onChallengeDeclined: () => {
      setChallengeState({ status: 'idle' });
      toast.error('Challenge was declined.');
    },
    onChallengeStart: (data) => {
      setChallengeState({
        status: 'active',
        challengeId: data.challengeId,
        challengerId: data.challengerId,
        opponentId: data.opponentId,
        skill: data.skill,
        scores: { [data.challengerId]: 0, [data.opponentId]: 0 },
      });
    },
    onChallengeQuestion: (data) => {
      setChallengeState((prev) => ({
        ...prev,
        status: 'active',
        currentQuestion: data.question,
        questionIndex: data.questionIndex,
        totalQuestions: data.totalQuestions,
        scores: data.scores,
        roundResult: undefined,
        myAnswer: undefined,
        timeLeft: 15,
      }));
      if (challengeTimerRef.current) clearInterval(challengeTimerRef.current);
      challengeTimerRef.current = setInterval(() => {
        setChallengeState((prev) =>
          prev.timeLeft && prev.timeLeft > 0 ? { ...prev, timeLeft: prev.timeLeft - 1 } : prev
        );
      }, 1000);
    },
    onChallengeRoundResult: (data) => {
      if (challengeTimerRef.current) clearInterval(challengeTimerRef.current);
      setChallengeState((prev) => ({
        ...prev,
        roundResult: { correctOptionIndex: data.correctOptionIndex, scores: data.scores },
        scores: data.scores,
      }));
    },
    onChallengeEnd: (data) => {
      if (challengeTimerRef.current) clearInterval(challengeTimerRef.current);
      setChallengeState((prev) => ({
        ...prev,
        status: 'finished',
        scores: data.scores,
      }));
      clearTimeout(challengeEndTimerRef.current);
      challengeEndTimerRef.current = setTimeout(() => setChallengeState({ status: 'idle' }), 5000);
    },
  });

  useEffect(() => {
    return () => {
      if (challengeTimerRef.current) clearInterval(challengeTimerRef.current);
      clearTimeout(challengeEndTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!lightboxImage) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxImage(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxImage]);

  useEffect(() => {
    if (!confirmDeleteId) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setConfirmDeleteId(null);
    };
    const handleClickOutside = () => {
      setConfirmDeleteId(null);
    };
    window.addEventListener('keydown', handleKey);
    window.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('mousedown', handleClickOutside);
    };
  }, [confirmDeleteId]);

  const handleDownloadFile = async (url: string, fileName: string) => {
    setDownloadingUrl(url);
    const cleanUrl = url.replace('/raw/upload/fl_attachment/', '/raw/upload/');
    try {
      const response = await fetch(cleanUrl);
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName || 'attachment';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(cleanUrl, '_blank', 'noopener,noreferrer');
    } finally {
      setDownloadingUrl(null);
    }
  };

  const handleInsertCodeBlock = () => {
    const el = textareaRef.current;
    if (inputValue.includes('```')) {
      el?.focus();
      return;
    }

    if (!inputValue.trim()) {
      const snippet = '```\n\n```';
      setInputValue(snippet);
      requestAnimationFrame(() => {
        el?.focus();
        el?.setSelectionRange(4, 4);
      });
      return;
    }

    if (!el) {
      setInputValue((prev) => `${prev}\n\`\`\`\n\n\`\`\``);
      return;
    }

    const start = el.selectionStart ?? inputValue.length;
    const end = el.selectionEnd ?? inputValue.length;
    const selected = inputValue.slice(start, end);
    const snippet = selected ? `\`\`\`\n${selected}\n\`\`\`` : `\n\`\`\`\n\n\`\`\``;
    const nextValue = inputValue.slice(0, start) + snippet + inputValue.slice(end);
    setInputValue(nextValue);

    requestAnimationFrame(() => {
      el.focus();
      const cursorPos = selected ? start + snippet.length : start + 5;
      el.setSelectionRange(cursorPos, cursorPos);
    });
  };

  useEffect(() => {
    markRead();
  }, [messages.length, markRead]);

  const sendChatMessage = (content: string, attachment?: any) => {
    const tempId = crypto.randomUUID();
    const optimisticMsg: Message = {
      _id: tempId,
      conversationId: conversationId!,
      sender: { _id: (user as any)._id || user!.id, name: user!.name, avatar: user?.avatar },
      content,
      attachment,
      readBy: [(user as any)._id || user!.id],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tempId,
      pending: true,
    };

    setMessages((prev) => [...prev, optimisticMsg]);
    sendMessage(content, tempId, attachment);
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = () => {
    const content = inputValue.trim();
    if (!content && !isUploading) return;
    setInputValue('');
    sendChatMessage(content);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be under 5MB');
      return;
    }

    setIsUploading(true);
    try {
      const res = await uploadsApi.uploadAttachment(file);
      if (res.data.success) {
        sendChatMessage('', res.data.data);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Failed to upload file');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
    sendTyping();
  };

  const { data: convDetailsData } = useQuery({
    queryKey: ['conversationDetails', conversationId],
    queryFn: () => conversationsApi.getConversation(conversationId!),
    enabled: !!conversationId,
  });
  const otherParticipant = convDetailsData?.data?.data?.participants?.find((p) => {
    const pId = p._id || (p as any).id;
    const myId = user?.id || (user as any)?._id;
    return String(pId) !== String(myId);
  });

  if (loadingConv) {
    return (
      <div className="flex flex-col h-full">
        <MessageSkeleton />
      </div>
    );
  }

  if (errorConv) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-4 text-center bg-neutral-50">
        <p className="font-heading text-base font-semibold text-[#14231D]">
          Unable to load conversation
        </p>
        <p className="text-sm text-[#757D78] mt-1">
          Please check your connection and try again.
        </p>
        <div className="flex items-center gap-3 mt-4">
          <button type="button" onClick={() => void refetchConv()} className="btn-primary text-xs">
            Retry
          </button>
          <Link to="/chats" className="btn-secondary text-xs">
            Back to messages
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full min-h-0 bg-neutral-50">
      {/* Chat header */}
      <div className="flex items-center justify-between px-4 h-16 border-b border-[#E5E4DF] bg-white flex-shrink-0">
        <div className="flex items-center gap-4">
          <Link
            to="/chats"
            className="text-neutral-300 hover:text-neutral-500 transition-colors duration-150"
            aria-label="Back to messages"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>

          {otherParticipant?.avatar ? (
            <img
              src={otherParticipant.avatar}
              alt={otherParticipant.name}
              loading="lazy"
              decoding="async"
              className="w-9 h-9 avatar"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-[#16302B] text-white flex items-center justify-center font-bold text-sm">
              {otherParticipant?.name?.[0]}
            </div>
          )}

          <div>
            <p className="font-heading font-semibold text-neutral-500 text-sm">
              {otherParticipant?.name ?? 'Conversation'}
            </p>
            {typingUsers.size > 0 ? (
              <p className="text-xs text-[#16302B] font-medium">Typing...</p>
            ) : (
              <p className="text-xs text-neutral-200">Active</p>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          {challengeState.status === 'idle' && (
            <button
              type="button"
              onClick={() => {
                const socket = getSocket();
                if (socket) {
                  socket.emit('challenge_request', {
                    conversationId,
                    opponentId: otherParticipant?._id || (otherParticipant as any)?.id,
                    skill: 'React',
                  });
                  setChallengeState({ status: 'requested' });
                }
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors duration-150 bg-neutral-50 border border-neutral-75 text-neutral-400 hover:border-neutral-100"
            >
              <Gamepad2 className="w-4 h-4 text-[#16302B]" />
              <span className="hidden sm:inline">Challenge</span>
            </button>
          )}
          {challengeState.status === 'requested' && (
            <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-neutral-50 border border-neutral-75 text-neutral-200 cursor-not-allowed">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="hidden sm:inline">Waiting...</span>
            </div>
          )}
          {challengeState.status === 'receiving_request' && (
            <button
              type="button"
              onClick={() => {
                const socket = getSocket();
                socket?.emit('challenge_response', { conversationId, accept: true });
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors duration-150 bg-success-50 border border-success-100 text-success-500 hover:bg-success-75/50"
            >
              <Gamepad2 className="w-4 h-4 text-success-300" />
              <span className="hidden sm:inline">Accept</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowVideoCall(!showVideoCall)}
            className={clsx(
              'flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors duration-150',
              showVideoCall
                ? 'bg-error-50 border border-error-100 text-error-500 hover:bg-error-75/50'
                : 'bg-neutral-50 border border-neutral-75 text-neutral-400 hover:border-neutral-100'
            )}
          >
            {showVideoCall ? (
              <>
                <VideoOff className="w-4 h-4 text-error-300" />
                <span className="hidden sm:inline">End video</span>
              </>
            ) : (
              <>
                <Video className="w-4 h-4 text-[#16302B]" />
                <span className="hidden sm:inline">Start video</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main chat layout */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Jitsi Video Container */}
        {showVideoCall && (
          <div className="w-full md:w-[60%] h-[40vh] md:h-full border-b md:border-b-0 md:border-r border-neutral-75 bg-neutral-500 flex items-center justify-center relative">
            <div id="jitsi-container" className="w-full h-full" />
          </div>
        )}

        {/* Text Chat History & Input */}
        <div className="flex-1 flex flex-col min-w-0 h-full relative">
          {/* Live Quiz Overlay */}
          {challengeState.status !== 'idle' && (
            <div className="absolute inset-x-2 md:inset-x-4 top-2 md:top-4 z-10 glass-card rounded-2xl p-4 md:p-6 border-[#8FB3A6] shadow-dropdown">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2 text-[#16302B] font-semibold">
                  <Gamepad2 className="w-5 h-5" />
                  Live Challenge: {challengeState.skill}
                </div>
                {challengeState.status === 'requested' ||
                challengeState.status === 'receiving_request' ? (
                  <button
                    type="button"
                    onClick={() => {
                      const socket = getSocket();
                      socket?.emit('challenge_response', { conversationId, accept: false });
                      setChallengeState({ status: 'idle' });
                    }}
                    aria-label="Close challenge overlay"
                    className="text-neutral-200 hover:text-neutral-400 transition-colors duration-150"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : null}
              </div>

              {challengeState.status === 'requested' && (
                <div className="text-center py-4">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#16302B] mb-2" />
                  <p className="text-sm text-neutral-300">Waiting for opponent to accept...</p>
                </div>
              )}

              {challengeState.status === 'receiving_request' && (
                <div className="text-center py-4">
                  <p className="text-sm text-neutral-400 font-medium mb-4">
                    You received a {challengeState.skill} quiz challenge.
                  </p>
                  <div className="flex justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        const socket = getSocket();
                        socket?.emit('challenge_response', { conversationId, accept: false });
                        setChallengeState({ status: 'idle' });
                      }}
                      className="btn-secondary py-1.5 px-4 text-xs"
                    >
                      Decline
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const socket = getSocket();
                        socket?.emit('challenge_response', { conversationId, accept: true });
                      }}
                      className="btn-primary bg-[#16302B] hover:bg-[#0F221E] text-white py-1.5 px-4 text-xs"
                    >
                      Accept
                    </button>
                  </div>
                </div>
              )}

              {challengeState.status === 'active' && !challengeState.currentQuestion && (
                <div className="text-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#16302B] mb-3" />
                  <p className="text-sm text-neutral-400 font-medium">Preparing quiz</p>
                  <p className="text-xs text-neutral-200 mt-1">First question arriving shortly...</p>
                </div>
              )}

              {challengeState.status === 'active' && challengeState.currentQuestion && (
                <div>
                  <div className="flex justify-between items-center text-xs text-neutral-300 mb-2 font-mono tabular-nums">
                    <span>
                      Question {(challengeState.questionIndex ?? 0) + 1} of{' '}
                      {challengeState.totalQuestions}
                    </span>
                    <span
                      className={clsx(
                        'font-semibold',
                        (challengeState.timeLeft ?? 15) <= 5
                          ? 'text-error-300'
                          : 'text-warning-400'
                      )}
                    >
                      {challengeState.timeLeft}s
                    </span>
                  </div>
                  <div className="w-full bg-neutral-50 border border-neutral-75 h-2 rounded-full mb-4 overflow-hidden">
                    <div
                      className={clsx(
                        'h-full rounded-full transition-colors duration-150',
                        (challengeState.timeLeft ?? 15) <= 5 ? 'bg-error-300' : 'bg-[#16302B]'
                      )}
                      style={{ width: `${((challengeState.timeLeft ?? 0) / 15) * 100}%` }}
                    />
                  </div>

                  <p className="text-sm font-semibold text-neutral-500 mb-4">
                    {challengeState.currentQuestion.questionText}
                  </p>

                  <div className="space-y-2">
                    {(challengeState.currentQuestion.choices ?? []).map(
                      (choice: string, idx: number) => {
                        const isRevealed = challengeState.roundResult !== undefined;
                        const isCorrect =
                          isRevealed && challengeState.roundResult?.correctOptionIndex === idx;
                        const isWrong = isRevealed && challengeState.myAnswer === idx && !isCorrect;
                        const isMyPick = !isRevealed && challengeState.myAnswer === idx;

                        return (
                          <button
                            type="button"
                            key={idx}
                            disabled={isRevealed || challengeState.myAnswer !== undefined}
                            onClick={() => {
                              if (isRevealed || challengeState.myAnswer !== undefined) return;
                              setChallengeState((prev) => ({ ...prev, myAnswer: idx }));
                              const socket = getSocket();
                              socket?.emit('challenge_answer', {
                                conversationId,
                                answerIndex: idx,
                              });
                            }}
                            className={clsx(
                              'w-full text-left p-3.5 rounded-xl border text-sm transition-colors duration-150',
                              isCorrect
                                ? 'bg-success-50 border-success-200 text-success-500 font-medium'
                                : isWrong
                                  ? 'bg-error-50 border-error-200 text-error-500 font-medium'
                                  : isMyPick
                                    ? 'bg-[#EBF2EF] border-[#16302B] text-neutral-500 font-semibold ring-1 ring-[#16302B]/20'
                                    : isRevealed
                                      ? 'bg-neutral-50 border-neutral-75 text-neutral-200'
                                      : 'bg-white border-neutral-75 text-neutral-300 hover:bg-neutral-50 hover:border-[#8FB3A6] hover:text-neutral-400 cursor-pointer'
                            )}
                          >
                            <div className="flex justify-between items-center gap-2">
                              <span>{choice}</span>
                              {isCorrect && <Check className="w-4 h-4 text-success-300" />}
                              {isWrong && <X className="w-4 h-4 text-error-300" />}
                              {isMyPick && !isRevealed && (
                                <span className="text-xs text-[#16302B] font-semibold">
                                  Selected
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      }
                    )}
                  </div>

                  <div className="mt-4 pt-4 border-t border-neutral-75 flex justify-between items-center text-xs font-mono tabular-nums font-semibold">
                    <span className="text-[#16302B]">
                      You: {challengeState.scores?.[user?.id || (user as any)?._id] || 0}
                    </span>
                    <span className="text-neutral-400">
                      Opponent:{' '}
                      {challengeState.scores?.[
                        otherParticipant?._id || (otherParticipant as any)?.id
                      ] || 0}
                    </span>
                  </div>
                </div>
              )}

              {challengeState.status === 'finished' && (
                <div className="text-center py-6">
                  <Gamepad2 className="w-10 h-10 mx-auto text-[#16302B] mb-3" />
                  <h3 className="font-heading text-lg font-bold text-neutral-500 mb-2">
                    Quiz finished
                  </h3>
                  <div className="flex justify-center gap-6 text-sm mb-4">
                    <div className="text-center">
                      <p className="text-neutral-300 mb-1">You</p>
                      <p className="font-mono tabular-nums font-bold text-[#16302B] text-xl">
                        {challengeState.scores?.[user?.id || (user as any)?._id] || 0}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-neutral-300 mb-1">Opponent</p>
                      <p className="font-mono tabular-nums font-bold text-neutral-500 text-xl">
                        {challengeState.scores?.[
                          otherParticipant?._id || (otherParticipant as any)?.id
                        ] || 0}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-neutral-200">Check the chat thread for final results.</p>
                </div>
              )}
            </div>
          )}

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-neutral-50"
            id="chat-messages"
          >
            {messages.length === 0 && (
              <div className="text-center py-12 text-neutral-200">
                <p className="text-sm">
                  No messages yet. Send a message below to start the conversation.
                </p>
              </div>
            )}

            {messages.map((msg, i) => {
              if (msg.type === 'system' || msg.type === 'challenge') {
                return (
                  <div key={msg._id} className="w-full flex justify-center my-4">
                    <div className="bg-[#EAE9E4] px-4 py-1.5 rounded-full text-xs text-[#4A544F] font-medium flex items-center gap-2 text-center max-w-[80%]">
                      {msg.type === 'challenge' && <Gamepad2 className="w-4 h-4 text-[#16302B]" />}
                      <span
                        dangerouslySetInnerHTML={{
                          __html: msg.content
                            .replace(/&/g, '&amp;')
                            .replace(/</g, '&lt;')
                            .replace(/>/g, '&gt;')
                            .replace(/&lt;@([a-f\d]{24})&gt;/g, (_, id) =>
                              String(id) === String(user?.id)
                                ? '<strong>You</strong>'
                                : '<strong>Opponent</strong>'
                            ),
                        }}
                      />
                    </div>
                  </div>
                );
              }

              const senderId = msg.sender?._id || (msg.sender as { id?: string } | undefined)?.id;
              const myId = user?.id || (user as unknown as { _id?: string } | null)?._id;
              const isMine = String(senderId) === String(myId);
              const showAvatar =
                !isMine &&
                (i === 0 ||
                  (messages[i - 1]?.sender?._id ||
                    (messages[i - 1]?.sender as { id?: string } | undefined)?.id) !== senderId ||
                  messages[i - 1]?.type === 'system' ||
                  messages[i - 1]?.type === 'challenge');

              const hasRealAttachment = Boolean(
                msg.attachment &&
                  (msg.attachment.url ||
                    msg.attachment.name ||
                    (msg.attachment as { fileName?: string }).fileName ||
                    msg.attachment.publicId ||
                    msg.attachment.isExpired === true)
              );

              return (
                <div
                  key={msg._id}
                  className={clsx(
                    'group/msg w-full flex gap-2 items-end',
                    isMine ? 'justify-end' : 'justify-start'
                  )}
                >
                  {/* Avatar */}
                  {!isMine && (
                    <div className="w-7 h-7 flex-shrink-0 mb-1">
                      {showAvatar &&
                        (msg.sender?.avatar ? (
                          <img
                            src={msg.sender.avatar}
                            alt={msg.sender?.name ?? 'User'}
                            loading="lazy"
                            decoding="async"
                            className="w-7 h-7 avatar"
                          />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-[#16302B] text-white flex items-center justify-center text-xs font-bold">
                            {msg.sender?.name?.[0] ?? '?'}
                          </div>
                        ))}
                    </div>
                  )}

                  {/* Delete action on own messages */}
                  {isMine && !msg.pending && !msg.isDeleted && (
                    confirmDeleteId === msg._id ? (
                      <div
                        onMouseDown={(e) => e.stopPropagation()}
                        className="flex items-center gap-1.5 bg-white border border-[#E5E4DF] shadow-sm rounded-full px-2.5 py-1 text-xs mb-1 shrink-0"
                      >
                        <span className="text-[#14231D] font-medium">Delete?</span>
                        <button
                          type="button"
                          onClick={() => {
                            deleteMessage(msg._id);
                            setConfirmDeleteId(null);
                          }}
                          className="text-[#361D23] hover:bg-[#361D23] hover:text-white font-semibold px-2 py-0.5 rounded-full transition-colors duration-150"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-[#757D78] hover:text-[#14231D] px-1.5 py-0.5 rounded-full transition-colors duration-150"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={() => setConfirmDeleteId(msg._id)}
                        className="opacity-60 sm:opacity-0 sm:group-hover/msg:opacity-100 focus:opacity-100 p-1.5 rounded-lg text-[#757D78] hover:text-[#DE350B] hover:bg-[#FFEBE6] transition-all duration-150 mb-1"
                        title="Delete message"
                        aria-label="Delete message"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )
                  )}

                  {/* Bubble */}
                  <div
                    className={clsx(
                      'max-w-[85%] sm:max-w-[72%] min-w-0 px-4 py-2.5 rounded-2xl text-sm leading-relaxed',
                      isMine
                        ? 'bg-[#16302B] text-white rounded-br-sm'
                        : 'bg-white border border-[#E5E4DF] text-neutral-400 shadow-card rounded-bl-sm',
                      msg.pending && 'opacity-60'
                    )}
                  >
                    {msg.isDeleted ? (
                      <div
                        className={clsx(
                          'flex items-center gap-1.5 italic text-xs',
                          isMine ? 'text-[#C2D6CE]' : 'text-[#757D78]'
                        )}
                      >
                        <Ban className="w-3.5 h-3.5 shrink-0" />
                        <span>This message was deleted</span>
                      </div>
                    ) : (
                      <>
                        {hasRealAttachment && msg.attachment && (() => {
                      const expiry = getAttachmentExpiryInfo(msg.attachment, msg.createdAt);
                      if (expiry.expired) {
                        return (
                          <div className="mb-2 max-w-sm rounded-xl border border-[#E5E4DF] bg-[#F5F4F0] text-[#757D78] px-3.5 py-2.5 text-xs flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            <span>Attachment expired · Deleted after 5 days</span>
                          </div>
                        );
                      }

                      return (
                        <div
                          className={clsx(
                            'mb-2 max-w-sm rounded-xl overflow-hidden border',
                            isMine
                              ? 'border-white/20 bg-[#0F221E]/70'
                              : 'border-neutral-75 bg-neutral-50'
                          )}
                        >
                          {msg.attachment.type === 'image' &&
                          !msg.attachment.name.toLowerCase().endsWith('.pdf') ? (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  setLightboxImage({
                                    url: msg.attachment!.url,
                                    name: msg.attachment!.name,
                                  })
                                }
                                className="relative group block w-full cursor-zoom-in text-left"
                                aria-label={`Preview ${msg.attachment.name}`}
                              >
                                <img
                                  src={msg.attachment.url}
                                  alt={msg.attachment.name}
                                  loading="lazy"
                                  decoding="async"
                                  className="w-full h-auto object-cover max-h-64"
                                />
                                <span className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-[#14231D]/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                                  <Maximize2 className="w-3.5 h-3.5" />
                                </span>
                              </button>
                              <div
                                className={clsx(
                                  'px-3 py-1.5 text-[11px] flex items-center gap-1.5 border-t',
                                  isMine
                                    ? 'border-white/10 text-[#C2D6CE]'
                                    : 'border-[#E5E4DF] text-[#757D78]'
                                )}
                              >
                                <Clock className="w-3 h-3 shrink-0" />
                                <span>{expiry.label} · Download to save permanently</span>
                              </div>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                handleDownloadFile(msg.attachment!.url, msg.attachment!.name)
                              }
                              disabled={downloadingUrl === msg.attachment.url}
                              className={clsx(
                                'w-full flex items-center gap-3 p-3 text-left transition-colors duration-150',
                                isMine ? 'hover:bg-[#0F221E]' : 'hover:bg-neutral-75/50'
                              )}
                            >
                              <div
                                className={clsx(
                                  'w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0',
                                  isMine
                                    ? 'bg-white/15 text-white'
                                    : 'bg-white border border-neutral-75 text-[#16302B]'
                                )}
                              >
                                <FileIcon className="w-5 h-5" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{msg.attachment.name}</p>
                                <p
                                  className={clsx(
                                    'text-xs font-mono tabular-nums truncate',
                                    isMine ? 'text-[#C2D6CE]' : 'text-neutral-200'
                                  )}
                                >
                                  {(msg.attachment.size / 1024 / 1024).toFixed(2)} MB ·{' '}
                                  {msg.attachment.type.toUpperCase()}
                                </p>
                                <p
                                  className={clsx(
                                    'text-[11px] mt-0.5 truncate',
                                    isMine ? 'text-[#8FB3A6]' : 'text-[#757D78]'
                                  )}
                                >
                                  {expiry.label} · Download to save permanently
                                </p>
                              </div>
                              <div
                                className={clsx(
                                  'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
                                  isMine ? 'text-[#C2D6CE]' : 'text-[#4A544F]'
                                )}
                              >
                                {downloadingUrl === msg.attachment.url ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <Download className="w-4 h-4" />
                                )}
                              </div>
                            </button>
                          )}
                        </div>
                      );
                    })()}
                        <MessageContent content={msg.content} isMine={isMine} />
                      </>
                    )}
                    <div
                      className={clsx(
                        'flex items-center gap-1.5 mt-1 font-mono tabular-nums',
                        isMine ? 'justify-start' : 'justify-end'
                      )}
                    >
                      <span
                        className={clsx('text-xs', isMine ? 'text-[#C2D6CE]' : 'text-neutral-200')}
                      >
                        {format(new Date(msg.createdAt), 'HH:mm')}
                      </span>
                      {msg.pending && (
                        <span
                          className={clsx(
                            'text-xs',
                            isMine ? 'text-[#C2D6CE]' : 'text-neutral-200'
                          )}
                        >
                          sending...
                        </span>
                      )}
                      {msg.failed && (
                        <span
                          className={clsx(
                            'text-xs font-semibold',
                            isMine ? 'text-error-75' : 'text-error-300'
                          )}
                        >
                          failed
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="px-4 py-3 bg-[#F5F4F0] border-t border-[#E5E4DF]">
            <div className="flex items-end gap-2 bg-white border border-[#E5E4DF] rounded-2xl p-2 shadow-card">
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                onChange={handleFileUpload}
                accept="image/*,.pdf,.doc,.docx,.zip,.txt"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="flex items-center justify-center rounded-xl border border-[#E5E4DF] bg-[#F5F4F0] text-[#4A544F] hover:text-[#14231D] hover:border-[#8FB3A6] transition-colors duration-150 flex-shrink-0 h-10 w-10 p-0"
                title="Attach file (max 5MB · Files auto-delete after 5 days for privacy)"
                aria-label="Attach file"
              >
                {isUploading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Paperclip className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={handleInsertCodeBlock}
                className="flex items-center justify-center rounded-xl border border-[#E5E4DF] bg-[#F5F4F0] text-[#4A544F] hover:text-[#14231D] hover:border-[#8FB3A6] transition-colors duration-150 flex-shrink-0 h-10 w-10 p-0"
                title="Insert code block"
                aria-label="Insert code block"
              >
                <Code2 className="w-4 h-4" />
              </button>
              <textarea
                ref={textareaRef}
                id="chat-input"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a message... (Enter to send)"
                rows={1}
                className="resize-none flex-1 py-2 px-2 bg-transparent text-sm text-[#14231D] placeholder-[#757D78] focus:outline-none max-h-32 overflow-y-auto"
                style={{ lineHeight: '1.5' }}
              />
              <button
                type="button"
                id="chat-send"
                onClick={handleSend}
                disabled={(!inputValue.trim() && !isUploading) || isUploading}
                className="flex items-center justify-center rounded-xl bg-[#16302B] hover:bg-[#0F221E] disabled:opacity-40 text-white transition-colors duration-150 flex-shrink-0 h-10 w-10 p-0"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] text-[#757D78] mt-1.5 px-1 flex items-center gap-1.5">
              <Clock className="w-3 h-3 shrink-0" />
              <span>Files auto-delete after 5 days for privacy</span>
            </p>
          </div>
        </div>
      </div>

      {/* Full-Screen Photo Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-[#14231D]/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label={lightboxImage.name}
        >
          <div
            className="fixed top-4 right-4 flex items-center gap-2 z-10"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => handleDownloadFile(lightboxImage.url, lightboxImage.name)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-medium backdrop-blur-md transition-colors duration-150"
            >
              <Download className="w-4 h-4" />
              <span>Download</span>
            </button>
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              aria-label="Close image preview"
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center backdrop-blur-md transition-colors duration-150"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <img
            src={lightboxImage.url}
            alt={lightboxImage.name}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85dvh] max-w-[92vw] rounded-2xl shadow-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
}

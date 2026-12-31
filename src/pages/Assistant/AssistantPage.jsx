import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot,
  Send,
  Plus,
  MessageSquare,
  Copy,
  Check,
  Sparkles,
  Trash2,
  User,
  Info,
} from 'lucide-react';
import { PageTransition } from '../../components/common/PageTransition';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { INITIAL_CHAT_SESSIONS, SUGGESTED_PROMPTS } from '../../data/demoData';
import { sendAssistantMessage } from '../../services/aiService';
import { API_ENDPOINTS, apiRequest } from '../../services/apiClient';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { cn } from '../../utils/cn';

function CodeSnippet({ codeBlock }) {
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeBlock.code);
      setCopied(true);
      showToast({ title: 'Code copied to clipboard', type: 'success', duration: 1800 });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast({ title: 'Clipboard unavailable in this context', type: 'error' });
    }
  };

  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-white/10 bg-[#070A12]">
      <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#0D1322] px-3.5 py-2">
        <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-300">
          {codeBlock.language}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] text-slate-300 hover:bg-white/[0.08] hover:text-white transition-colors"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy code'}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 text-xs leading-relaxed font-mono text-slate-200 scrollbar-thin">
        <code>{codeBlock.code}</code>
      </pre>
    </div>
  );
}

export default function AssistantPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated, backendStatus } = useAuth();
  const { showToast } = useToast();
  const useLiveDb = isAuthenticated && backendStatus.dbConnected;

  const [sessions, setSessions] = useState(INITIAL_CHAT_SESSIONS);
  const [activeId, setActiveId] = useState(INITIAL_CHAT_SESSIONS[0].id);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const endRef = useRef(null);
  const consumedPromptRef = useRef(null);

  useEffect(() => {
    if (!useLiveDb) return;
    let active = true;
    apiRequest(API_ENDPOINTS.ai.sessions)
      .then((res) => {
        if (!active || !res.sessions?.length) return;
        const normalized = res.sessions.map((s) => ({
          ...s,
          id: s._id || s.id,
          updatedAt: s.updatedAt ? new Date(s.updatedAt).toLocaleString() : 'Saved',
          messages: (s.messages || []).map((m, idx) => ({ ...m, id: m._id || m.id || `m-${idx}` })),
        }));
        setSessions(normalized);
        setActiveId(normalized[0].id);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [useLiveDb]);

  const activeSession = sessions.find((s) => s.id === activeId) || sessions[0];

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession?.messages?.length, isTyping]);

  const handleSend = async (textOverride) => {
    const prompt = (textOverride ?? input).trim();
    if (!prompt || isTyping) return;

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: prompt,
      timestamp,
    };

    setInput('');
    setSessions((prev) =>
      prev.map((session) =>
        session.id === activeSession.id
          ? {
              ...session,
              title: session.messages.length === 0 ? prompt.slice(0, 34) : session.title,
              updatedAt: 'Just now',
              messages: [...session.messages, userMsg],
            }
          : session
      )
    );

    setIsTyping(true);

    if (useLiveDb) {
      try {
        const res = await apiRequest(API_ENDPOINTS.ai.chat, {
          method: 'POST',
          body: JSON.stringify({
            sessionId: activeSession.id.startsWith('chat-') ? undefined : activeSession.id,
            prompt,
          }),
        });
        const saved = {
          ...res.session,
          id: res.session._id || res.session.id,
          updatedAt: 'Saved in MongoDB',
          messages: (res.session.messages || []).map((m, idx) => ({ ...m, id: m._id || m.id || `m-${idx}` })),
        };
        setSessions((prev) =>
          prev.map((session) => (session.id === activeSession.id ? saved : session))
        );
        setActiveId(saved.id);
      } catch (err) {
        showToast({ title: 'Failed to save message', description: err.message, type: 'error' });
      } finally {
        setIsTyping(false);
      }
      return;
    }

    const reply = await sendAssistantMessage(prompt);

    window.setTimeout(() => {
      const assistantMsg = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        isSimulation: reply.isSimulation,
        content: reply.content,
        codeBlock: reply.codeBlock,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setSessions((prev) =>
        prev.map((session) =>
          session.id === activeSession.id
            ? { ...session, messages: [...session.messages, assistantMsg] }
            : session
        )
      );
      setIsTyping(false);
    }, 850);
  };

  useEffect(() => {
    const initialPrompt = searchParams.get('prompt');
    if (initialPrompt && consumedPromptRef.current !== initialPrompt) {
      consumedPromptRef.current = initialPrompt;
      setInput(initialPrompt);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const handleNewConversation = async () => {
    if (useLiveDb) {
      try {
        const res = await apiRequest(API_ENDPOINTS.ai.sessions, {
          method: 'POST',
          body: JSON.stringify({ title: 'New Conversation' }),
        });
        const created = {
          ...res.session,
          id: res.session._id || res.session.id,
          updatedAt: 'Just now',
          messages: [],
        };
        setSessions((prev) => [created, ...prev]);
        setActiveId(created.id);
        showToast({ title: 'Created chat session in MongoDB', type: 'success', duration: 1800 });
        return;
      } catch (err) {
        showToast({ title: 'Failed to create session', description: err.message, type: 'error' });
        return;
      }
    }
    const newId = `chat-${Date.now()}`;
    const newSession = {
      id: newId,
      title: 'New Conversation',
      updatedAt: 'Just now',
      messages: [],
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveId(newId);
    showToast({ title: 'Started a new conversation', type: 'info', duration: 1800 });
  };

  const handleDeleteSession = async (id) => {
    if (useLiveDb && !id.startsWith('chat-')) {
      try {
        await apiRequest(`${API_ENDPOINTS.ai.sessions}/${id}`, { method: 'DELETE' });
      } catch (err) {
        showToast({ title: 'Delete failed', description: err.message, type: 'error' });
        return;
      }
    }
    if (sessions.length <= 1) {
      setSessions([{ id: `chat-${Date.now()}`, title: 'New Conversation', updatedAt: 'Just now', messages: [] }]);
      return;
    }
    const next = sessions.filter((s) => s.id !== id);
    setSessions(next);
    if (activeId === id) setActiveId(next[0].id);
  };

  return (
    <PageTransition className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold tracking-tight text-white">AI Assistant</h1>
            <Badge tone={backendStatus.geminiConfigured ? 'emerald' : 'amber'}>
              {backendStatus.geminiConfigured
                ? backendStatus.aiProvider === 'groq'
                  ? 'Groq AI Live'
                  : 'Gemini Live'
                : 'Simulation Mode'}
            </Badge>
            {useLiveDb && <Badge tone="cyan">MongoDB Persisted</Badge>}
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Interactive frontend chat simulation. Responses are templated previews until the Gemini API backend is connected.
          </p>
        </div>
        <Button size="sm" onClick={handleNewConversation}>
          <Plus className="h-4 w-4" />
          New Conversation
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[620px]">
        {/* Chat History Sidebar */}
        <aside className="lg:col-span-3 glass-card rounded-2xl p-3 flex flex-col max-h-[260px] lg:max-h-[calc(100vh-14rem)]">
          <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Chat History
          </p>
          <div className="flex-1 space-y-1.5 overflow-y-auto scrollbar-thin pr-1">
            {sessions.map((session) => (
              <div
                key={session.id}
                onClick={() => setActiveId(session.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setActiveId(session.id)}
                className={cn(
                  'group flex items-start justify-between gap-2 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer',
                  activeSession?.id === session.id
                    ? 'bg-[var(--accent-primary)]/15 border border-[var(--accent-primary)]/30 text-white'
                    : 'border border-transparent text-slate-400 hover:bg-white/[0.05] hover:text-slate-200'
                )}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <MessageSquare className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[var(--accent-secondary)]" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate">{session.title}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">{session.updatedAt}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteSession(session.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 p-0.5 transition-opacity"
                  aria-label="Delete conversation"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </aside>

        {/* Main Chat Area */}
        <section className="lg:col-span-9 glass-card rounded-2xl flex flex-col overflow-hidden min-h-[540px] lg:max-h-[calc(100vh-14rem)]">
          {/* Status Banner */}
          <div
            className={cn(
              'flex items-center gap-2 border-b border-white/[0.07] px-4 py-2 text-[11px]',
              backendStatus.geminiConfigured && useLiveDb
                ? 'bg-emerald-500/[0.06] text-emerald-200'
                : 'bg-amber-500/[0.06] text-amber-200/90'
            )}
          >
            <Info className="h-3.5 w-3.5 shrink-0" />
            <span>
              {backendStatus.geminiConfigured && useLiveDb
                ? `Live ${backendStatus.aiProvider === 'groq' ? `Groq AI (${backendStatus.aiModel || 'LLM'})` : 'Gemini AI'} connected via Express backend • Conversations persisted in MongoDB.`
                : backendStatus.geminiConfigured
                ? 'Live AI configured — sign in to save conversations and chat.'
                : 'Add GROQ_API_KEY or GEMINI_API_KEY in server/.env to enable live AI.'}
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 scrollbar-thin">
            {activeSession?.messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-8 space-y-5">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl accent-gradient-bg shadow-glow">
                  <Sparkles className="h-7 w-7 text-white" />
                </div>
                <div className="max-w-md">
                  <h2 className="text-lg font-semibold text-white">How can DevMind help preview today?</h2>
                  <p className="mt-1.5 text-xs text-slate-400">
                    Pick a suggested prompt below to test the interactive response flow, code block styling, and copy controls.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 max-w-xl">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleSend(prompt)}
                      className="rounded-xl border border-white/10 bg-[#0B0F1A] px-3.5 py-2 text-xs text-slate-200 hover:border-[var(--accent-primary)]/50 hover:bg-[var(--accent-primary)]/10 transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {activeSession.messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22 }}
                    className={cn(
                      'flex gap-3',
                      msg.role === 'user' ? 'justify-end' : 'justify-start'
                    )}
                  >
                    {msg.role === 'assistant' && (
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl accent-gradient-bg shrink-0 mt-0.5">
                        <Bot className="h-4 w-4 text-white" />
                      </div>
                    )}

                    <div
                      className={cn(
                        'max-w-[88%] sm:max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed',
                        msg.role === 'user'
                          ? 'bg-[var(--accent-primary)]/20 border border-[var(--accent-primary)]/35 text-white'
                          : 'bg-[#0C111E] border border-white/[0.08] text-slate-200'
                      )}
                    >
                      {msg.isSimulation && (
                        <div className="mb-1.5 inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-amber-300">
                          Simulated Preview Reply
                        </div>
                      )}
                      <p className="whitespace-pre-line text-[13px]">{msg.content}</p>
                      {msg.codeBlock && <CodeSnippet codeBlock={msg.codeBlock} />}
                      <p className="mt-2 text-[10px] text-slate-500 font-mono">{msg.timestamp}</p>
                    </div>

                    {msg.role === 'user' && (
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 border border-white/10 shrink-0 mt-0.5">
                        <User className="h-4 w-4 text-slate-200" />
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            )}

            {isTyping && (
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl accent-gradient-bg shrink-0">
                  <Bot className="h-4 w-4 text-white" />
                </div>
                <div className="rounded-2xl border border-white/[0.08] bg-[#0C111E] px-4 py-3.5 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-bounce" />
                  <span className="h-1.5 w-1.5 rounded-full bg-violet-400 animate-bounce [animation-delay:0.15s]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-bounce [animation-delay:0.3s]" />
                  <span className="ml-2 text-xs text-slate-400">Preparing simulation template...</span>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Suggested Prompts + Input */}
          <div className="border-t border-white/[0.07] bg-[#0B0F1A]/80 p-3 sm:p-4 space-y-2.5">
            {activeSession?.messages.length > 0 && (
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleSend(prompt)}
                    className="shrink-0 rounded-full border border-white/10 bg-[#151C2C] px-3 py-1 text-[11px] text-slate-300 hover:border-[var(--accent-secondary)]/50 hover:text-white transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-end gap-2.5"
            >
              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Ask to explain code, detect bugs, optimize a function, or generate docs..."
                className="flex-1 resize-none rounded-xl border border-white/10 bg-[#151C2C] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/20 max-h-32"
              />
              <Button type="submit" disabled={!input.trim() || isTyping} className="h-10 px-4">
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Send</span>
              </Button>
            </form>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}

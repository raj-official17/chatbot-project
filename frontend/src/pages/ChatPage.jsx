import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, Mic, MicOff, Database, BarChart2, Network,
  Plus, Trash2, MessageSquare, Clock, Zap, Search, X, Copy, Check, Sparkles
} from 'lucide-react';

// ── Aura Creator custom icon ──────────────────────────────────────────────────
function AuraIcon({ size = 15, color = '#fff' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="12" cy="12" rx="10" ry="4.5" stroke={color} strokeWidth="1.4" strokeLinecap="round" opacity="0.7" transform="rotate(-35 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4.5" stroke={color} strokeWidth="1.4" strokeLinecap="round" opacity="0.5" transform="rotate(35 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4.5" stroke={color} strokeWidth="1.4" strokeLinecap="round" opacity="0.35" transform="rotate(90 12 12)" />
      <circle cx="12" cy="12" r="2.2" fill={color} />
      <circle cx="20.5" cy="10.2" r="1.1" fill={color} opacity="0.9" />
      <circle cx="5.5" cy="16.8" r="0.9" fill={color} opacity="0.7" />
    </svg>
  );
}
import Message from '../components/Message';

const API = 'http://127.0.0.1:8000';

// Color wheel palette matching App.jsx
const P = { violet: '#7c3aed', indigo: '#4f46e5', cyan: '#06b6d4', emerald: '#10b981', amber: '#f59e0b', rose: '#f43f5e' };

const SUGGESTIONS = [
  { icon: Database,   text: 'What tables are in the database?',       tag: 'Schema',   color: P.violet,  bg: 'rgba(124,58,237,0.08)' },
  { icon: BarChart2,  text: 'Show a bar chart of product inventory',  tag: 'Chart',    color: P.emerald, bg: 'rgba(16,185,129,0.08)' },
  { icon: Network,    text: 'Create an ER diagram of all tables',     tag: 'Diagram',  color: P.amber,   bg: 'rgba(245,158,11,0.08)' },
  { icon: Sparkles,   text: 'Summarize top 5 best-selling products',  tag: 'Insights', color: P.indigo,  bg: 'rgba(79,70,229,0.08)' },
  { icon: Zap,        text: 'Show total sales revenue by product',    tag: 'Query',    color: P.cyan,    bg: 'rgba(6,182,212,0.08)' },
  { icon: Search,     text: 'List all users who signed up this year', tag: 'Users',    color: P.rose,    bg: 'rgba(244,63,94,0.08)' },
];

// ── Typing cursor blink ───────────────────────────────────────────────────────
function Cursor() {
  return (
    <motion.span
      animate={{ opacity: [1, 0, 1] }}
      transition={{ duration: 0.7, repeat: Infinity }}
      style={{ display: 'inline-block', width: 2, height: '1em', background: '#6366f1', borderRadius: 1, marginLeft: 2, verticalAlign: 'text-bottom' }}
    />
  );
}

// ── Thinking indicator ────────────────────────────────────────────────────────
function ThinkingBubble({ status }) {
  const label = status === 'generating' ? 'Generating response…' : 'Thinking…';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0 10px 4px' }}>
      <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, flexShrink: 0, boxShadow: '0 4px 12px rgba(124,58,237,0.35)' }}>🤖</div>
      <div style={{ background: '#fff', borderRadius: '4px 18px 18px 18px', padding: '11px 16px', border: '1px solid rgba(124,58,237,0.1)', boxShadow: '0 2px 12px rgba(124,58,237,0.08)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ display: 'flex', gap: 4 }}>
          {[0, 0.18, 0.36].map((d, i) => (
            <motion.span key={i}
              style={{ width: 7, height: 7, borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #06b6d4)', display: 'block' }}
              animate={{ y: [0, -6, 0], opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 0.75, repeat: Infinity, delay: d, ease: 'easeInOut' }}
            />
          ))}
        </div>
        <span style={{ fontSize: 12, color: '#94a3b8', fontStyle: 'italic' }}>{label}</span>
      </div>
    </div>
  );
}

// ── Streaming message bubble ──────────────────────────────────────────────────
function StreamingBubble({ text, done }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 16 }}>
      <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, flexShrink: 0, boxShadow: '0 4px 12px rgba(124,58,237,0.35)', marginTop: 2 }}>🤖</div>
      <div style={{ background: '#fff', borderRadius: '4px 18px 18px 18px', padding: '12px 16px', border: '1px solid rgba(124,58,237,0.1)', boxShadow: '0 2px 12px rgba(124,58,237,0.08)', maxWidth: '85%', fontSize: 14, color: '#334155', lineHeight: 1.65, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
        {text}
        {!done && <Cursor />}
      </div>
    </div>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyState({ onSuggest }) {
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', padding: '32px 24px', textAlign: 'center' }}
    >
      <motion.div
        animate={{ rotate: [0, 4, -4, 0], scale: [1, 1.04, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        style={{ width: 68, height: 68, borderRadius: 22, background: 'linear-gradient(135deg, #7c3aed, #4f46e5, #06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 18, boxShadow: '0 12px 40px rgba(124,58,237,0.4)', position: 'relative', overflow: 'hidden' }}
      >
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
          style={{ position: 'absolute', inset: 0, background: 'conic-gradient(from 0deg, transparent 65%, rgba(255,255,255,0.2) 100%)', borderRadius: 22 }} />
        <Database size={30} color="#fff" style={{ position: 'relative', zIndex: 1 }} />
      </motion.div>
      <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', marginBottom: 6 }}>Ask Aura Creator anything</h2>
      <p style={{ fontSize: 13, color: '#94a3b8', maxWidth: 340, lineHeight: 1.7, marginBottom: 28 }}>
        Query data, generate charts, create ER diagrams — Aura Creator has you covered.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, width: '100%', maxWidth: 500 }}>
        {SUGGESTIONS.map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.button key={i}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + i * 0.05 }}
              whileHover={{ scale: 1.02, y: -2, boxShadow: '0 8px 24px rgba(0,0,0,0.09)' }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onSuggest(s.text)}
              style={{ display: 'flex', alignItems: 'flex-start', gap: 9, padding: '11px 12px', borderRadius: 13, background: '#fff', border: '1px solid #f1f5f9', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit', boxShadow: '0 2px 6px rgba(0,0,0,0.04)' }}
            >
              <span style={{ width: 28, height: 28, borderRadius: 8, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={13} color={s.color} />
              </span>
              <div>
                <p style={{ fontSize: 11, fontWeight: 600, color: '#334155', lineHeight: 1.4, marginBottom: 3 }}>{s.text}</p>
                <span style={{ fontSize: 9, fontWeight: 700, color: s.color, background: s.bg, padding: '1px 5px', borderRadius: 4, textTransform: 'uppercase', letterSpacing: 0.4 }}>{s.tag}</span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}

// ── Main ChatPage ─────────────────────────────────────────────────────────────
export default function ChatPage({ user }) {
  const [sessions, setSessions] = useState([
    { id: 1, title: 'New Chat', preview: 'Start a conversation…', time: 'Now' },
  ]);
  const [activeSession, setActiveSession] = useState(1);
  const [chatHistory, setChatHistory] = useState({});
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [thinkStatus, setThinkStatus] = useState('thinking');
  const [streamingText, setStreamingText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [backendOk, setBackendOk] = useState(null);  // null=unknown, true, false
  const [copied, setCopied] = useState(false);

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const recognitionRef = useRef(null);
  const abortRef = useRef(null);

  const messages = chatHistory[activeSession] || [];

  // ── Check backend on mount ──────────────────────────────────────────────────
  useEffect(() => {
    fetch(`${API}/health`, { signal: AbortSignal.timeout(4000) })
      .then(r => r.ok ? setBackendOk(true) : setBackendOk(false))
      .catch(() => setBackendOk(false));
  }, []);

  // ── Scroll to bottom ────────────────────────────────────────────────────────
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, streamingText]);

  // ── Auto-resize textarea ────────────────────────────────────────────────────
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 140) + 'px';
  }, [input]);

  const addMessage = (sid, msg) =>
    setChatHistory(p => ({ ...p, [sid]: [...(p[sid] || []), msg] }));

  // ── Send with streaming ─────────────────────────────────────────────────────
  const sendMessage = async (text) => {
    const msg = (text || input).trim();
    if (!msg || isLoading || isStreaming) return;
    setInput('');

    const sid = activeSession;
    addMessage(sid, { role: 'user', text: msg });
    setSessions(p => p.map(s => s.id === sid
      ? { ...s, title: msg.slice(0, 28) || s.title, preview: msg.slice(0, 40), time: 'Just now' }
      : s));

    setIsLoading(true);
    setThinkStatus('thinking');

    try {
      // Only send last 2 turns — fewer tokens = faster first response
      const history = (chatHistory[sid] || []).slice(-4);
      const controller = new AbortController();
      abortRef.current = controller;

      const res = await fetch(`${API}/chat/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: msg, history }),
        signal: controller.signal,
      });

      // First byte received = backend is processing, switch indicator
      setThinkStatus('generating');
      setIsLoading(false);
      setIsStreaming(true);
      setStreamingText('');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';
      let sqlQueries = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          try {
            const evt = JSON.parse(line.slice(6));
            if (evt.type === 'token') {
              accumulated += evt.content;
              setStreamingText(accumulated);
            } else if (evt.type === 'done') {
              sqlQueries = evt.sql_queries || [];
            } else if (evt.type === 'error') {
              accumulated = evt.content;
              setStreamingText(accumulated);
            }
          } catch { /* ignore parse errors */ }
        }
      }

      // Commit streamed message to history
      setIsStreaming(false);
      setStreamingText('');
      addMessage(sid, { role: 'agent', text: accumulated, sql_queries: sqlQueries });

    } catch (err) {
      setIsLoading(false);
      setIsStreaming(false);
      setStreamingText('');
      if (err.name !== 'AbortError') {
        addMessage(sid, { role: 'agent', text: '⚠️ **Connection failed.** Make sure the backend is running:\n```\ncd backend\npython -m uvicorn main:app --reload\n```', sql_queries: [] });
      }
    }
  };

  const stopGeneration = () => {
    abortRef.current?.abort();
    setIsLoading(false);
    setIsStreaming(false);
    if (streamingText) {
      addMessage(activeSession, { role: 'agent', text: streamingText + ' *(stopped)*', sql_queries: [] });
      setStreamingText('');
    }
  };

  // ── Voice input ─────────────────────────────────────────────────────────────
  const toggleVoice = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert('Speech recognition not supported in this browser.'); return; }
    if (isListening) { recognitionRef.current?.stop(); return; }
    const rec = new SR();
    rec.continuous = false; rec.interimResults = false; rec.lang = 'en-US';
    rec.onstart = () => setIsListening(true);
    rec.onresult = e => setInput(e.results[0][0].transcript);
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    rec.start();
    recognitionRef.current = rec;
  }, [isListening]);

  // ── Session management ──────────────────────────────────────────────────────
  const newSession = () => {
    const id = Date.now();
    setSessions(p => [{ id, title: 'New Chat', preview: 'Start a conversation…', time: 'Now' }, ...p]);
    setActiveSession(id);
  };

  const deleteSession = (id, e) => {
    e.stopPropagation();
    setSessions(p => {
      const next = p.filter(s => s.id !== id);
      if (activeSession === id && next.length) setActiveSession(next[0].id);
      return next;
    });
    setChatHistory(p => { const n = { ...p }; delete n[id]; return n; });
  };

  const copyLastMessage = () => {
    const last = [...messages].reverse().find(m => m.role === 'agent');
    if (last) { navigator.clipboard.writeText(last.text); setCopied(true); setTimeout(() => setCopied(false), 2000); }
  };

  const filtered = sessions.filter(s =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.preview.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const busy = isLoading || isStreaming;

  return (
    <div style={{ display: 'flex', height: '100%', background: '#f0f2f8', fontFamily: "'Inter', system-ui, sans-serif", overflow: 'hidden' }}>

      {/* ── Sessions sidebar ── */}
      <div style={{ width: 252, background: '#fff', borderRight: '1px solid rgba(79,70,229,0.08)', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
        <div style={{ padding: '16px 14px 10px', borderBottom: '1px solid #f1f5f9' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>Conversations</span>
            <motion.button whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.9 }} onClick={newSession}
              style={{ width: 28, height: 28, borderRadius: 9, border: 'none', background: `linear-gradient(135deg, ${P.violet}, ${P.indigo})`, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 3px 12px ${P.violet}44`, transition: 'all 0.2s' }}>
              <Plus size={14} />
            </motion.button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, background: '#f8fafc', border: '1px solid #eef0f6', borderRadius: 10, padding: '7px 11px' }}>
            <Search size={12} color="#94a3b8" />
            <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search…"
              style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', fontSize: 12, color: '#334155', fontFamily: 'inherit' }} />
            {searchQuery && <button onClick={() => setSearchQuery('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex' }}><X size={11} /></button>}
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '6px 8px' }}>
          <AnimatePresence>
            {filtered.map(s => (
              <motion.div key={s.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, height: 0 }}
                onClick={() => setActiveSession(s.id)}
                style={{ padding: '10px 11px', borderRadius: 13, cursor: 'pointer', marginBottom: 3, background: activeSession === s.id ? `linear-gradient(135deg, rgba(124,58,237,0.1), rgba(79,70,229,0.06))` : 'transparent', border: `1px solid ${activeSession === s.id ? 'rgba(124,58,237,0.2)' : 'transparent'}`, transition: 'all 0.15s', position: 'relative' }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 9 }}>
                  <div style={{ width: 30, height: 30, borderRadius: 9, background: activeSession === s.id ? `linear-gradient(135deg, ${P.violet}, ${P.indigo})` : '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 13 }}>
                    {activeSession === s.id ? <MessageSquare size={13} color="#fff" /> : '💬'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 11, fontWeight: 700, color: activeSession === s.id ? P.violet : '#334155', marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.title}</p>
                    <p style={{ fontSize: 10, color: '#94a3b8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.preview}</p>
                  </div>
                  <button onClick={e => deleteSession(s.id, e)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#cbd5e1', padding: 2, borderRadius: 5, display: 'flex', opacity: 0, transition: 'opacity 0.15s', flexShrink: 0 }}
                    onMouseEnter={e => e.currentTarget.style.opacity = 1}
                    onMouseLeave={e => e.currentTarget.style.opacity = 0}>
                    <Trash2 size={11} />
                  </button>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 3, marginTop: 4, paddingLeft: 39 }}>
                  <Clock size={8} color="#c4c9d4" />
                  <span style={{ fontSize: 9, color: '#c4c9d4' }}>{s.time}</span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div style={{ padding: '10px 12px', borderTop: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: 9 }}>
          <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg, #f97316, #ec4899)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 12, flexShrink: 0 }}>
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#334155', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name || 'User'}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: backendOk === true ? '#10b981' : backendOk === false ? '#ef4444' : '#f59e0b', display: 'inline-block' }} />
              <span style={{ fontSize: 9, color: '#94a3b8' }}>{backendOk === true ? 'Backend connected' : backendOk === false ? 'Backend offline' : 'Checking…'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Chat area ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative', background: '#f8f7ff' }}>

        {/* Chat header */}
        <div style={{ height: 60, background: '#fff', borderBottom: '1px solid #eef0f6', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 22px', flexShrink: 0, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
            {/* Aura Creator logo in chat header */}
            <div style={{ width: 34, height: 34, borderRadius: 11, background: 'linear-gradient(135deg, #a78bfa, #6366f1, #06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(99,102,241,0.35)', position: 'relative', overflow: 'hidden' }}>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                style={{ position: 'absolute', inset: 0, background: 'conic-gradient(from 0deg, transparent 60%, rgba(255,255,255,0.15) 100%)', borderRadius: 11 }}
              />
              <AuraIcon size={15} color="#fff" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 14, fontWeight: 900, background: 'linear-gradient(135deg, #6366f1, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Aura Creator</span>
                <span style={{ fontSize: 10, background: '#eef2ff', color: '#6366f1', padding: '1px 6px', borderRadius: 5, fontWeight: 700 }}>AI</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <motion.span animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 2, repeat: Infinity }}
                  style={{ width: 5, height: 5, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
                <span style={{ fontSize: 10, color: '#94a3b8' }}>gemini-2.0-flash-lite · SQLite</span>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {messages.length > 0 && (
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={copyLastMessage}
                style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '5px 11px', borderRadius: 9, border: '1px solid #eef0f6', background: '#fff', color: copied ? '#10b981' : '#64748b', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? 'Copied!' : 'Copy'}
              </motion.button>
            )}
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => setChatHistory(p => ({ ...p, [activeSession]: [] }))}
              style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '5px 11px', borderRadius: 9, border: '1px solid #eef0f6', background: '#fff', color: '#64748b', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
              <Trash2 size={12} /> Clear
            </motion.button>
          </div>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '0 0 16px' }}>
          {messages.length === 0 && !isLoading && !isStreaming ? (
            <EmptyState onSuggest={text => sendMessage(text)} />
          ) : (
            <div style={{ maxWidth: 760, margin: '0 auto', padding: '18px 22px 0' }}>
              <AnimatePresence initial={false}>
                {messages.map((msg, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
                    <Message message={msg} />
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Thinking indicator */}
              {isLoading && <ThinkingBubble status={thinkStatus} />}

              {/* Live streaming bubble */}
              {isStreaming && <StreamingBubble text={streamingText} done={false} />}

              <div ref={messagesEndRef} style={{ height: 4 }} />
            </div>
          )}
        </div>

        {/* ── Input bar ── */}
        <div style={{ padding: '10px 22px 18px', background: 'linear-gradient(to top, #f8f7ff 80%, transparent)', flexShrink: 0 }}>
          <div style={{ maxWidth: 760, margin: '0 auto' }}>
            <motion.div
              animate={{ boxShadow: input ? `0 8px 32px ${P.violet}22` : '0 4px 16px rgba(0,0,0,0.06)' }}
              style={{ background: '#fff', borderRadius: 18, border: `2px solid ${input ? P.violet : 'rgba(79,70,229,0.1)'}`, padding: '10px 12px 10px 16px', display: 'flex', alignItems: 'flex-end', gap: 8, transition: 'border-color 0.2s' }}
            >
              <textarea ref={textareaRef} value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                placeholder={busy ? 'Generating response…' : 'Ask anything about your database…'}
                disabled={busy}
                rows={1}
                style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', fontSize: 14, color: '#334155', resize: 'none', fontFamily: 'inherit', lineHeight: 1.6, maxHeight: 140, overflowY: 'auto', opacity: busy ? 0.5 : 1 }}
              />
              <div style={{ display: 'flex', gap: 5, flexShrink: 0, paddingBottom: 1 }}>
                {/* Stop button when generating */}
                {busy && (
                  <motion.button initial={{ scale: 0 }} animate={{ scale: 1 }} whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}
                    onClick={stopGeneration}
                    style={{ width: 36, height: 36, borderRadius: 11, border: `2px solid ${P.rose}`, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', background: `rgba(244,63,94,0.08)`, color: P.rose }}>
                    <span style={{ width: 10, height: 10, background: P.rose, borderRadius: 2, display: 'block' }} />
                  </motion.button>
                )}
                {/* Voice */}
                {!busy && (
                  <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }} onClick={toggleVoice}
                    style={{ width: 36, height: 36, borderRadius: 11, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', background: isListening ? `rgba(244,63,94,0.1)` : '#f8fafc', color: isListening ? P.rose : '#94a3b8', position: 'relative', transition: 'all 0.2s' }}>
                    {isListening ? <MicOff size={15} /> : <Mic size={15} />}
                    {isListening && (
                      <motion.span animate={{ scale: [1, 1.6, 1], opacity: [0.6, 0, 0.6] }} transition={{ duration: 1.2, repeat: Infinity }}
                        style={{ position: 'absolute', inset: -4, borderRadius: 15, border: `2px solid ${P.rose}`, pointerEvents: 'none' }} />
                    )}
                  </motion.button>
                )}
                {/* Send */}
                <motion.button
                  whileHover={!busy && input.trim() ? { scale: 1.08 } : {}}
                  whileTap={!busy && input.trim() ? { scale: 0.92 } : {}}
                  onClick={() => !busy && sendMessage()}
                  disabled={busy || !input.trim()}
                  style={{ width: 36, height: 36, borderRadius: 11, border: 'none', cursor: !busy && input.trim() ? 'pointer' : 'default', display: 'flex', alignItems: 'center', justifyContent: 'center', background: !busy && input.trim() ? `linear-gradient(135deg, ${P.violet}, ${P.indigo})` : '#f1f5f9', boxShadow: !busy && input.trim() ? `0 4px 16px ${P.violet}55` : 'none', transition: 'all 0.2s' }}>
                  <Send size={14} color={!busy && input.trim() ? '#fff' : '#c4c9d4'} />
                </motion.button>
              </div>
            </motion.div>
            <p style={{ fontSize: 10, color: '#c4c9d4', textAlign: 'center', marginTop: 7 }}>
              Enter to send · Shift+Enter for new line · Powered by Aura Creator AI
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

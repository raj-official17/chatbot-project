import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';
import {
  MessageSquare, BarChart2,
  Bell, Search, ChevronRight, Database,
  LogOut, TrendingUp, TrendingDown, X, Trash2,
} from 'lucide-react';

// ── Aura Creator custom icon — stylized orbital ring with core dot ────────────
function AuraIcon({ size = 18, color = '#fff' }) {
  const s = size;
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Outer orbit ring */}
      <ellipse cx="12" cy="12" rx="10" ry="4.5" stroke={color} strokeWidth="1.4" strokeLinecap="round" opacity="0.7" transform="rotate(-35 12 12)" />
      {/* Second orbit ring */}
      <ellipse cx="12" cy="12" rx="10" ry="4.5" stroke={color} strokeWidth="1.4" strokeLinecap="round" opacity="0.5" transform="rotate(35 12 12)" />
      {/* Third orbit ring */}
      <ellipse cx="12" cy="12" rx="10" ry="4.5" stroke={color} strokeWidth="1.4" strokeLinecap="round" opacity="0.35" transform="rotate(90 12 12)" />
      {/* Core glow dot */}
      <circle cx="12" cy="12" r="2.2" fill={color} />
      {/* Orbiting particle 1 */}
      <circle cx="20.5" cy="10.2" r="1.1" fill={color} opacity="0.9" />
      {/* Orbiting particle 2 */}
      <circle cx="5.5" cy="16.8" r="0.9" fill={color} opacity="0.7" />
    </svg>
  );
}
import Login from './pages/Login';
import ChatPage from './pages/ChatPage';
import {
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer,
  PieChart, Pie, Cell, Tooltip, LineChart, Line, Area, AreaChart,
} from 'recharts';

// ── Color wheel palette ───────────────────────────────────────────────────────
// Analogous: violet → indigo → blue → cyan
// Complementary accent: amber, rose, emerald
const P = {
  violet:  '#7c3aed',
  indigo:  '#4f46e5',
  blue:    '#2563eb',
  cyan:    '#06b6d4',
  emerald: '#10b981',
  amber:   '#f59e0b',
  rose:    '#f43f5e',
  purple:  '#9333ea',
  // Sidebar bg
  dark1:   '#0d0a2e',
  dark2:   '#130f3f',
  // Dashboard bg
  bg:      '#f0f1fa',
  // Card
  card:    '#ffffff',
};

// ── Static data ───────────────────────────────────────────────────────────────
const membershipData = [
  { name: 'Jul 19', a: 620, b: 480 }, { name: 'Jul 25', a: 820, b: 600 },
  { name: 'Aug 5', a: 540, b: 380 },  { name: 'Aug 10', a: 760, b: 520 },
  { name: 'Aug 17', a: 900, b: 680 },
];
const audienceData = [
  { name: 'New',        value: 68, color: P.violet },
  { name: 'Subscribed', value: 32, color: P.cyan },
];
const revenueData = [
  { month: 'Jan', v: 4200 }, { month: 'Feb', v: 5800 }, { month: 'Mar', v: 4900 },
  { month: 'Apr', v: 7200 }, { month: 'May', v: 6100 }, { month: 'Jun', v: 8400 },
  { month: 'Jul', v: 9100 },
];
const earningsData = [
  { id: 1, name: 'EchoBot',  sub: 'GPT-4 based', pledge: '$80',  lifetime: '$512', growth: '+12%', up: true,  storage: 128, total: 512, color: P.violet },
  { id: 2, name: 'dAilogue', sub: 'GPT-4 based', pledge: '$160', lifetime: '$256', growth: '-5%',  up: false, storage: 256, total: 512, color: P.rose },
  { id: 3, name: 'QueryBot', sub: 'GPT-4 based', pledge: '$120', lifetime: '$890', growth: '+28%', up: true,  storage: 64,  total: 512, color: P.cyan },
];
const NOTIFICATIONS = [
  { id: 1, icon: '📈', title: 'Revenue milestone', body: 'Monthly revenue crossed $24K — up 18%.', time: '2 min ago', read: false, color: P.emerald },
  { id: 2, icon: '🤖', title: 'New bot deployed',  body: 'QueryBot v2.1 is live and processing.', time: '1 hr ago',  read: false, color: P.violet },
  { id: 3, icon: '⚠️', title: 'High query load',   body: 'DB queries spiked to 3,241 — monitor.', time: '3 hr ago',  read: true,  color: P.amber },
  { id: 4, icon: '👤', title: '256 new users',      body: 'Onboarding rate up 49% vs last week.',  time: 'Yesterday', read: true,  color: P.cyan },
];
const navItems = [
  { icon: BarChart2,     label: 'Insights', color: P.violet },
  { icon: MessageSquare, label: 'Chat',     color: P.cyan },
];

// ── Reusable atoms ────────────────────────────────────────────────────────────
function StatBadge({ value, up }) {
  return (
    <span style={{
      fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 8,
      background: up ? 'rgba(16,185,129,0.12)' : 'rgba(244,63,94,0.12)',
      color: up ? P.emerald : P.rose,
      display: 'inline-flex', alignItems: 'center', gap: 3, whiteSpace: 'nowrap',
    }}>
      {up ? <TrendingUp size={9} /> : <TrendingDown size={9} />} {value}
    </span>
  );
}

function StorageBar({ used, total, color }) {
  const pct = (used / total) * 100;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ flex: 1, height: 5, background: '#f1f5f9', borderRadius: 99, overflow: 'hidden' }}>
        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          style={{ height: '100%', background: `linear-gradient(90deg, ${color}, ${color}99)`, borderRadius: 99 }} />
      </div>
      <span style={{ fontSize: 10, color: '#94a3b8', minWidth: 60 }}>{used}/{total} GB</span>
    </div>
  );
}

function Card({ children, style, delay = 0, span }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -3, boxShadow: '0 20px 48px rgba(79,70,229,0.12)' }}
      style={{
        background: P.card, borderRadius: 22, padding: 22,
        boxShadow: '0 2px 16px rgba(79,70,229,0.07)',
        border: '1px solid rgba(79,70,229,0.07)',
        gridColumn: span ? `span ${span}` : undefined,
        transition: 'box-shadow 0.3s',
        ...style,
      }}
    >
      {children}
    </motion.div>
  );
}

// ── Notifications panel ───────────────────────────────────────────────────────
function NotificationsPanel({ onClose }) {
  const [notes, setNotes] = useState(NOTIFICATIONS);
  const unread = notes.filter(n => !n.read).length;
  const markAll = () => setNotes(p => p.map(n => ({ ...n, read: true })));
  const markOne = (id) => setNotes(p => p.map(n => n.id === id ? { ...n, read: true } : n));

  return (
    <motion.div
      initial={{ opacity: 0, y: -10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.95 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      style={{
        position: 'absolute', top: 50, right: 0, width: 348,
        background: '#fff', borderRadius: 20,
        boxShadow: '0 24px 64px rgba(79,70,229,0.18), 0 0 0 1px rgba(79,70,229,0.08)',
        zIndex: 300, overflow: 'hidden',
      }}
    >
      {/* Top accent line */}
      <div style={{ height: 3, background: `linear-gradient(90deg, ${P.violet}, ${P.cyan})` }} />

      <div style={{ padding: '14px 16px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 14, fontWeight: 800, color: '#0f172a' }}>Notifications</span>
          {unread > 0 && (
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300 }}
              style={{ fontSize: 10, fontWeight: 700, background: `linear-gradient(135deg, ${P.violet}, ${P.indigo})`, color: '#fff', padding: '2px 8px', borderRadius: 99 }}>
              {unread} new
            </motion.span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {unread > 0 && (
            <button onClick={markAll} style={{ fontSize: 11, fontWeight: 600, color: P.violet, background: 'rgba(124,58,237,0.08)', border: 'none', borderRadius: 8, padding: '4px 10px', cursor: 'pointer', fontFamily: 'inherit' }}>
              Mark all read
            </button>
          )}
          <button onClick={onClose} style={{ width: 28, height: 28, borderRadius: 9, border: 'none', background: '#f8fafc', color: '#94a3b8', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <X size={13} />
          </button>
        </div>
      </div>

      <div style={{ maxHeight: 310, overflowY: 'auto' }}>
        {notes.map((n, i) => (
          <motion.div key={n.id}
            initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
            onClick={() => markOne(n.id)}
            whileHover={{ background: '#fafbff' }}
            style={{
              display: 'flex', gap: 12, padding: '11px 16px',
              background: n.read ? '#fff' : 'rgba(124,58,237,0.03)',
              borderBottom: '1px solid #f8fafc', cursor: 'pointer',
              borderLeft: `3px solid ${n.read ? 'transparent' : n.color}`,
              transition: 'all 0.15s',
            }}
          >
            <div style={{ width: 38, height: 38, borderRadius: 12, background: n.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, flexShrink: 0 }}>
              {n.icon}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                <p style={{ fontSize: 12, fontWeight: n.read ? 600 : 700, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 190 }}>{n.title}</p>
                {!n.read && <span style={{ width: 7, height: 7, borderRadius: '50%', background: n.color, flexShrink: 0 }} />}
              </div>
              <p style={{ fontSize: 11, color: '#64748b', lineHeight: 1.5, marginBottom: 3 }}>{n.body}</p>
              <span style={{ fontSize: 10, color: '#94a3b8' }}>{n.time}</span>
            </div>
          </motion.div>
        ))}
      </div>
      <div style={{ padding: '10px 16px', borderTop: '1px solid #f1f5f9', textAlign: 'center' }}>
        <span style={{ fontSize: 11, color: P.violet, fontWeight: 600, cursor: 'pointer' }}>View all →</span>
      </div>
    </motion.div>
  );
}

// ── Sidebar nav button ────────────────────────────────────────────────────────
function NavBtn({ icon: Icon, label, active, color, onClick }) {
  return (
    <motion.button title={label} onClick={onClick}
      whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.92 }}
      style={{
        width: 44, height: 44, borderRadius: 14, border: 'none', cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: active ? `linear-gradient(135deg, ${color}33, ${color}22)` : 'transparent',
        color: active ? color : 'rgba(255,255,255,0.3)',
        transition: 'all 0.2s', position: 'relative',
        boxShadow: active ? `0 4px 16px ${color}33` : 'none',
      }}
    >
      <Icon size={19} />
      {active && (
        <motion.div layoutId="nav-pill"
          style={{ position: 'absolute', right: -3, top: '50%', transform: 'translateY(-50%)', width: 3, height: 22, background: color, borderRadius: 99, boxShadow: `0 0 8px ${color}` }} />
      )}
    </motion.button>
  );
}

// ── Custom tooltip ────────────────────────────────────────────────────────────
function ChartTip({ active, payload, label, prefix = '' }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#0f172a', borderRadius: 12, padding: '8px 14px', border: '1px solid rgba(139,92,246,0.3)', boxShadow: '0 8px 24px rgba(0,0,0,0.3)' }}>
      <p style={{ fontSize: 11, color: '#94a3b8', marginBottom: 4 }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ fontSize: 13, fontWeight: 700, color: p.color || '#fff' }}>{prefix}{p.value?.toLocaleString()}</p>
      ))}
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
function Dashboard({ user, onLogout }) {
  const [activeNav, setActiveNav] = useState('Insights');
  const [activeRange, setActiveRange] = useState('1M');
  const [showNotif, setShowNotif] = useState(false);
  const notifRef = useRef(null);
  const unread = NOTIFICATIONS.filter(n => !n.read).length;

  useEffect(() => {
    const h = (e) => { if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  return (
    <div style={{ display: 'flex', height: '100vh', background: P.bg, fontFamily: "'Inter', system-ui, sans-serif", overflow: 'hidden' }}>

      {/* ── Sidebar ── */}
      <aside style={{
        width: 68, flexShrink: 0,
        background: `linear-gradient(180deg, ${P.dark1} 0%, ${P.dark2} 100%)`,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        padding: '16px 0 20px', gap: 8,
        boxShadow: '4px 0 32px rgba(0,0,0,0.25)',
        position: 'relative', zIndex: 10,
      }}>
        {/* Subtle side glow */}
        <div style={{ position: 'absolute', right: 0, top: '20%', bottom: '20%', width: 1, background: `linear-gradient(180deg, transparent, ${P.violet}44, ${P.cyan}44, transparent)` }} />

        {/* Logo */}
        <motion.div whileHover={{ scale: 1.1, rotate: 5 }} whileTap={{ scale: 0.95 }}
          title="Aura Creator"
          style={{
            width: 42, height: 42, borderRadius: 14, marginBottom: 12, cursor: 'pointer',
            background: `linear-gradient(135deg, ${P.violet}, ${P.indigo}, ${P.cyan})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: `0 4px 20px ${P.violet}55`, position: 'relative', overflow: 'hidden',
          }}
        >
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
            style={{ position: 'absolute', inset: 0, background: 'conic-gradient(from 0deg, transparent 65%, rgba(255,255,255,0.2) 100%)', borderRadius: 14 }} />
          <AuraIcon size={18} color="#fff" />
        </motion.div>

        {navItems.map(({ icon, label, color }) => (
          <NavBtn key={label} icon={icon} label={label} active={activeNav === label} color={color} onClick={() => setActiveNav(label)} />
        ))}

        <div style={{ flex: 1 }} />

        <motion.button onClick={onLogout} title="Logout"
          whileHover={{ scale: 1.1, color: P.rose }}
          style={{ width: 44, height: 44, borderRadius: 14, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', color: 'rgba(255,255,255,0.25)', marginBottom: 8, transition: 'color 0.2s' }}>
          <LogOut size={17} />
        </motion.button>

        <motion.div whileHover={{ scale: 1.08 }}
          style={{ width: 36, height: 36, borderRadius: '50%', background: `linear-gradient(135deg, ${P.amber}, ${P.rose})`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 13, cursor: 'pointer', boxShadow: `0 2px 12px ${P.rose}44`, border: '2px solid rgba(255,255,255,0.15)' }}>
          {user.name.charAt(0).toUpperCase()}
        </motion.div>
      </aside>

      {/* ── Main ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* Header */}
        {activeNav !== 'Chat' && (
          <motion.header
            initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            style={{ height: 64, background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(79,70,229,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px', flexShrink: 0, boxShadow: '0 1px 12px rgba(79,70,229,0.06)' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <div style={{ width: 30, height: 30, borderRadius: 10, background: `linear-gradient(135deg, ${P.violet}, ${P.cyan})`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 3px 12px ${P.violet}44` }}>
                  <AuraIcon size={14} color="#fff" />
                </div>
                <span style={{ fontSize: 17, fontWeight: 900, background: `linear-gradient(135deg, ${P.violet}, ${P.indigo}, ${P.cyan})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: -0.3 }}>
                  Aura Creator
                </span>
              </div>
              <span style={{ fontSize: 12, color: '#94a3b8', background: '#f8fafc', padding: '3px 11px', borderRadius: 99, border: '1px solid #eef0f6' }}>
                Hey {user.name} 👋
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                onClick={() => setActiveNav('Chat')}
                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 12, border: 'none', background: `linear-gradient(135deg, ${P.violet}, ${P.indigo})`, color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer', boxShadow: `0 4px 16px ${P.violet}44`, fontFamily: 'inherit' }}>
                <MessageSquare size={13} /> Ask Aura
              </motion.button>

              <motion.button whileHover={{ scale: 1.05, background: '#f8fafc' }}
                style={{ width: 38, height: 38, borderRadius: 11, border: '1px solid #eef0f6', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', transition: 'all 0.2s' }}>
                <Search size={15} />
              </motion.button>

              <div ref={notifRef} style={{ position: 'relative' }}>
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  onClick={() => setShowNotif(p => !p)}
                  style={{ width: 38, height: 38, borderRadius: 11, border: `1px solid ${showNotif ? P.violet + '44' : '#eef0f6'}`, background: showNotif ? `rgba(124,58,237,0.06)` : '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: showNotif ? P.violet : '#64748b', position: 'relative', transition: 'all 0.2s' }}>
                  <Bell size={15} />
                  {unread > 0 && (
                    <motion.span animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 2, repeat: Infinity }}
                      style={{ position: 'absolute', top: 7, right: 7, width: 8, height: 8, background: P.rose, borderRadius: '50%', border: '1.5px solid #fff', boxShadow: `0 0 6px ${P.rose}` }} />
                  )}
                </motion.button>
                <AnimatePresence>
                  {showNotif && <NotificationsPanel onClose={() => setShowNotif(false)} />}
                </AnimatePresence>
              </div>
            </div>
          </motion.header>
        )}

        {/* Body */}
        {activeNav === 'Chat' ? (
          <ChatPage user={user} />
        ) : (
          <div style={{ flex: 1, overflowY: 'auto', padding: '22px 28px 32px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18, maxWidth: 1160, margin: '0 auto' }}>

              {/* ── Hero Banner ── */}
              <motion.div
                initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  gridColumn: 'span 2', borderRadius: 24, padding: 28, minHeight: 220,
                  background: `linear-gradient(135deg, ${P.dark1} 0%, #1a1060 50%, #0e2a4a 100%)`,
                  position: 'relative', overflow: 'hidden',
                  boxShadow: `0 8px 40px rgba(79,70,229,0.25)`,
                }}
              >
                {/* Animated orbs inside hero */}
                <motion.div animate={{ x: [0, 20, 0], y: [0, -15, 0] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ position: 'absolute', top: -60, right: -40, width: 220, height: 220, borderRadius: '50%', background: `radial-gradient(circle, ${P.violet}55, transparent 70%)`, filter: 'blur(30px)' }} />
                <motion.div animate={{ x: [0, -15, 0], y: [0, 20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
                  style={{ position: 'absolute', bottom: -40, right: 120, width: 160, height: 160, borderRadius: '50%', background: `radial-gradient(circle, ${P.cyan}44, transparent 70%)`, filter: 'blur(25px)' }} />
                <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                  style={{ position: 'absolute', top: 30, right: 30, width: 80, height: 80, borderRadius: '50%', background: `radial-gradient(circle, ${P.indigo}33, transparent 70%)`, filter: 'blur(15px)' }} />

                {/* Grid overlay */}
                <div style={{ position: 'absolute', inset: 0, opacity: 0.04, backgroundImage: 'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)', backgroundSize: '32px 32px' }} />

                <div style={{ position: 'relative', zIndex: 1 }}>
                  <motion.span initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
                    style={{ fontSize: 10, fontWeight: 700, color: P.cyan, textTransform: 'uppercase', letterSpacing: 2, background: `rgba(6,182,212,0.15)`, padding: '4px 12px', borderRadius: 99, border: `1px solid ${P.cyan}33` }}>
                    ✦ Pro Plan Active
                  </motion.span>
                  <motion.h2 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
                    style={{ fontSize: 34, fontWeight: 900, color: '#fff', lineHeight: 1.1, margin: '14px 0 18px', letterSpacing: -0.5 }}>
                    Unlock Pro<br />
                    <span style={{ background: `linear-gradient(90deg, ${P.violet}, ${P.cyan})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Insights</span>
                  </motion.h2>
                  <motion.button whileHover={{ scale: 1.04, x: 3 }} whileTap={{ scale: 0.97 }}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: `linear-gradient(135deg, ${P.violet}, ${P.cyan})`, color: '#fff', border: 'none', borderRadius: 99, padding: '10px 22px', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', boxShadow: `0 4px 20px ${P.violet}55` }}>
                    View earnings <ChevronRight size={13} />
                  </motion.button>
                </div>

                <div style={{ display: 'flex', gap: 32, marginTop: 28, paddingTop: 20, borderTop: '1px solid rgba(255,255,255,0.08)', position: 'relative', zIndex: 1 }}>
                  {[
                    { label: 'Active Users', value: '678', delta: '+32%', up: true },
                    { label: 'New',          value: '256', delta: '+49%', up: true },
                    { label: 'Cancelled',    value: '12',  delta: '-48%', up: false },
                  ].map((s, i) => (
                    <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.07 }}>
                      <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)', marginBottom: 5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>{s.label}</p>
                      <p style={{ fontSize: 28, fontWeight: 900, color: '#fff', lineHeight: 1, display: 'flex', alignItems: 'center', gap: 7 }}>
                        {s.value} <StatBadge value={s.delta} up={s.up} />
                      </p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* ── Membership Chart ── */}
              <Card delay={0.1} style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <p style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>Membership</p>
                  <span style={{ fontSize: 10, color: '#94a3b8', background: '#f8fafc', padding: '3px 9px', borderRadius: 99, border: '1px solid #eef0f6' }}>Aug 2024</span>
                </div>
                <ResponsiveContainer width="100%" height={130}>
                  <BarChart data={membershipData} barGap={4} barCategoryGap="28%">
                    <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                    <YAxis hide domain={[0, 1100]} />
                    <Tooltip content={<ChartTip />} />
                    <Bar dataKey="a" radius={[5, 5, 0, 0]} fill={P.violet} />
                    <Bar dataKey="b" radius={[5, 5, 0, 0]} fill={P.cyan} />
                  </BarChart>
                </ResponsiveContainer>
                <div style={{ display: 'flex', gap: 14, marginTop: 10 }}>
                  {[{ color: P.violet, label: 'Series A' }, { color: P.cyan, label: 'Series B' }].map(l => (
                    <span key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, color: '#94a3b8' }}>
                      <span style={{ width: 8, height: 8, borderRadius: 3, background: l.color, display: 'inline-block' }} />{l.label}
                    </span>
                  ))}
                </div>
              </Card>

              {/* ── Revenue Area Chart ── */}
              <Card delay={0.15} style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <p style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>Revenue</p>
                  <StatBadge value="+18%" up={true} />
                </div>
                <p style={{ fontSize: 26, fontWeight: 900, color: '#0f172a', marginBottom: 12, letterSpacing: -0.5 }}>$24,580</p>
                <ResponsiveContainer width="100%" height={90}>
                  <AreaChart data={revenueData}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={P.violet} stopOpacity={0.3} />
                        <stop offset="100%" stopColor={P.violet} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="v" stroke={P.violet} strokeWidth={2.5} fill="url(#revGrad)" dot={false} />
                    <Tooltip content={<ChartTip prefix="$" />} />
                  </AreaChart>
                </ResponsiveContainer>
              </Card>

              {/* ── Audiences Donut ── */}
              <Card delay={0.2} style={{ display: 'flex', flexDirection: 'column' }}>
                <p style={{ fontSize: 13, fontWeight: 800, color: '#0f172a', marginBottom: 14 }}>Audiences</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 18, flex: 1 }}>
                  <div style={{ position: 'relative' }}>
                    <PieChart width={100} height={100}>
                      <Pie data={audienceData} cx={46} cy={46} innerRadius={30} outerRadius={46} dataKey="value" startAngle={90} endAngle={-270} strokeWidth={0}>
                        {audienceData.map((e, i) => <Cell key={i} fill={e.color} />)}
                      </Pie>
                    </PieChart>
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <span style={{ fontSize: 16, fontWeight: 900, color: '#0f172a' }}>68%</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {audienceData.map(d => (
                      <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ width: 10, height: 10, borderRadius: 3, background: d.color, flexShrink: 0 }} />
                        <div>
                          <p style={{ fontSize: 11, fontWeight: 700, color: '#334155' }}>{d.name}</p>
                          <p style={{ fontSize: 10, color: '#94a3b8' }}>{d.value}%</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              {/* ── Stat cards ── */}
              {[
                { label: 'Active Bots',   value: '14',    delta: '+3 this week', up: true,  bg: `linear-gradient(135deg, rgba(124,58,237,0.08), rgba(79,70,229,0.05))`, accent: P.violet, icon: '🤖', border: `rgba(124,58,237,0.15)` },
                { label: 'Avg. Response', value: '1.2s',  delta: '-0.3s faster', up: true,  bg: `linear-gradient(135deg, rgba(6,182,212,0.08), rgba(16,185,129,0.05))`, accent: P.cyan,   icon: '⚡', border: `rgba(6,182,212,0.15)` },
                { label: 'DB Queries',    value: '3,241', delta: '+12% today',   up: true,  bg: `linear-gradient(135deg, rgba(245,158,11,0.08), rgba(244,63,94,0.05))`, accent: P.amber,  icon: '🗄️', border: `rgba(245,158,11,0.15)` },
              ].map((s, i) => (
                <motion.div key={s.label}
                  initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -4, boxShadow: `0 16px 40px ${s.accent}22` }}
                  style={{ borderRadius: 22, padding: 22, background: s.bg, border: `1px solid ${s.border}`, display: 'flex', flexDirection: 'column', gap: 10, transition: 'box-shadow 0.3s' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <p style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.6 }}>{s.label}</p>
                    <motion.span animate={{ rotate: [0, 8, -8, 0] }} transition={{ duration: 3, repeat: Infinity, delay: i * 0.5 }} style={{ fontSize: 22 }}>{s.icon}</motion.span>
                  </div>
                  <p style={{ fontSize: 32, fontWeight: 900, color: '#0f172a', lineHeight: 1, letterSpacing: -1 }}>{s.value}</p>
                  <StatBadge value={s.delta} up={s.up} />
                </motion.div>
              ))}

              {/* ── Earnings Table ── */}
              <Card delay={0.4} span={3}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
                  <div>
                    <p style={{ fontSize: 16, fontWeight: 900, color: '#0f172a', letterSpacing: -0.3 }}>Earnings Overview</p>
                    <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>Performance across all bots</p>
                  </div>
                  <div style={{ display: 'flex', gap: 4, background: '#f8fafc', borderRadius: 12, padding: 4 }}>
                    {['1D', '1W', '1M', '1Y'].map(t => (
                      <motion.button key={t} onClick={() => setActiveRange(t)}
                        whileTap={{ scale: 0.95 }}
                        style={{ padding: '5px 14px', borderRadius: 9, border: 'none', cursor: 'pointer', fontSize: 11, fontWeight: 700, background: activeRange === t ? `linear-gradient(135deg, ${P.violet}, ${P.indigo})` : 'transparent', color: activeRange === t ? '#fff' : '#64748b', transition: 'all 0.2s', fontFamily: 'inherit', boxShadow: activeRange === t ? `0 2px 10px ${P.violet}44` : 'none' }}>
                        {t}
                      </motion.button>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '2.5fr 1fr 1.5fr 1fr 2fr', gap: 12, padding: '8px 16px', marginBottom: 8, background: '#f8fafc', borderRadius: 12 }}>
                  {['Chatbot', 'Pledge', 'Lifetime', 'Growth', 'Storage'].map(h => (
                    <span key={h} style={{ fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.7 }}>{h}</span>
                  ))}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {earningsData.map((row, i) => (
                    <motion.div key={row.id}
                      initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.45 + i * 0.06 }}
                      whileHover={{ background: `rgba(124,58,237,0.03)`, borderColor: `rgba(124,58,237,0.15)`, x: 2 }}
                      style={{ display: 'grid', gridTemplateColumns: '2.5fr 1fr 1.5fr 1fr 2fr', gap: 12, alignItems: 'center', background: '#fafbff', borderRadius: 14, padding: '13px 16px', border: '1px solid #f1f5f9', cursor: 'pointer', transition: 'all 0.2s' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <motion.div whileHover={{ rotate: 10, scale: 1.1 }}
                          style={{ width: 40, height: 40, borderRadius: 13, background: row.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, border: `1px solid ${row.color}22` }}>
                          🤖
                        </motion.div>
                        <div>
                          <p style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>{row.name}</p>
                          <p style={{ fontSize: 10, color: '#94a3b8' }}>{row.sub}</p>
                        </div>
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#334155' }}>{row.pledge}</span>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#334155' }}>{row.lifetime}</span>
                      <StatBadge value={row.growth} up={row.up} />
                      <StorageBar used={row.storage} total={row.total} color={row.color} />
                    </motion.div>
                  ))}
                </div>
              </Card>

            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('aura_user')); } catch { return null; }
  });
  const login  = (u) => { localStorage.setItem('aura_user', JSON.stringify(u)); setUser(u); };
  const logout = ()  => { localStorage.removeItem('aura_user'); setUser(null); };

  return (
    <AnimatePresence mode="wait">
      {!user ? (
        <motion.div key="login" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.35 }}>
          <Login onLogin={login} />
        </motion.div>
      ) : (
        <motion.div key="app" initial={{ opacity: 0, scale: 1.02 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} style={{ height: '100vh' }}>
          <Dashboard user={user} onLogout={logout} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

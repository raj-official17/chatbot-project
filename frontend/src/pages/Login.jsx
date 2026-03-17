import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { Eye, EyeOff, Lock, Mail, ArrowRight, CheckCircle, User } from 'lucide-react';

// ── Aura Creator custom icon — stylized orbital atom ─────────────────────────
function AuraIcon({ size = 28, color = '#fff' }) {
  const s = size;
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="12" cy="12" rx="10" ry="4.5" stroke={color} strokeWidth="1.4" strokeLinecap="round" opacity="0.7" transform="rotate(-35 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4.5" stroke={color} strokeWidth="1.4" strokeLinecap="round" opacity="0.5" transform="rotate(35 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4.5" stroke={color} strokeWidth="1.4" strokeLinecap="round" opacity="0.35" transform="rotate(90 12 12)" />
      <circle cx="12" cy="12" r="2.2" fill={color} />
      <circle cx="20.5" cy="10.2" r="1.1" fill={color} opacity="0.9" />
      <circle cx="5.5" cy="16.8" r="0.9" fill={color} opacity="0.7" />
    </svg>
  );
}

// ── Color palette (color wheel: violet → indigo → cyan → emerald complementary) ──
const C = {
  violet:  '#7c3aed',
  indigo:  '#4f46e5',
  purple:  '#9333ea',
  cyan:    '#06b6d4',
  emerald: '#10b981',
  rose:    '#f43f5e',
  amber:   '#f59e0b',
};

// ── Animated mesh gradient background ────────────────────────────────────────
function MeshBackground() {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      {/* Base */}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, #050714 0%, #0d0a2e 40%, #0a1628 100%)' }} />

      {/* Animated blobs */}
      {[
        { w: 600, h: 600, top: '-15%', left: '-10%', colors: [C.violet, C.indigo], dur: 12, delay: 0 },
        { w: 500, h: 500, bottom: '-10%', right: '-8%', colors: [C.cyan, C.emerald], dur: 15, delay: 2 },
        { w: 350, h: 350, top: '30%', right: '5%', colors: [C.rose, C.purple], dur: 10, delay: 1 },
        { w: 280, h: 280, bottom: '25%', left: '8%', colors: [C.amber, C.cyan], dur: 13, delay: 3 },
      ].map((b, i) => (
        <motion.div key={i}
          animate={{ scale: [1, 1.15, 1], rotate: [0, 15, 0], x: [0, 20, 0], y: [0, -20, 0] }}
          transition={{ duration: b.dur, repeat: Infinity, ease: 'easeInOut', delay: b.delay }}
          style={{
            position: 'absolute', width: b.w, height: b.h,
            top: b.top, bottom: b.bottom, left: b.left, right: b.right,
            borderRadius: '60% 40% 70% 30% / 50% 60% 40% 50%',
            background: `radial-gradient(circle at 40% 40%, ${b.colors[0]}55, ${b.colors[1]}22)`,
            filter: 'blur(70px)',
          }}
        />
      ))}

      {/* Grid */}
      <div style={{
        position: 'absolute', inset: 0, opacity: 0.04,
        backgroundImage: 'linear-gradient(rgba(139,92,246,1) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,1) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }} />

      {/* Floating particles */}
      {Array.from({ length: 28 }, (_, i) => (
        <motion.div key={`p${i}`}
          animate={{ y: [0, -60, -120], opacity: [0, 0.8, 0], scale: [0, 1, 0] }}
          transition={{ duration: 4 + (i % 5), repeat: Infinity, delay: i * 0.4, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            left: `${(i * 37) % 100}%`,
            top: `${60 + (i * 13) % 40}%`,
            width: 2 + (i % 3),
            height: 2 + (i % 3),
            borderRadius: '50%',
            background: [C.violet, C.cyan, C.emerald, C.rose][i % 4],
            boxShadow: `0 0 6px ${[C.violet, C.cyan, C.emerald, C.rose][i % 4]}`,
          }}
        />
      ))}
    </div>
  );
}

export default function Login({ onLogin }) {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [focused, setFocused] = useState(null);

  // Mouse parallax on card
  const cardRef = useRef(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotX = useTransform(my, [-0.5, 0.5], [6, -6]);
  const rotY = useTransform(mx, [-0.5, 0.5], [-6, 6]);

  const handleMouseMove = (e) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const handleMouseLeave = () => { mx.set(0); my.set(0); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('Please fill in all fields.'); return; }
    if (isSignup && !name) { setError('Please enter your name.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 1400));
    setLoading(false);
    setSuccess(true);
    await new Promise(r => setTimeout(r, 900));
    onLogin({ name: name || email.split('@')[0], email });
  };

  const fieldStyle = (f) => ({
    width: '100%',
    padding: '13px 16px 13px 46px',
    borderRadius: 14,
    border: `1.5px solid ${focused === f ? 'rgba(139,92,246,0.7)' : 'rgba(255,255,255,0.08)'}`,
    background: focused === f ? 'rgba(139,92,246,0.08)' : 'rgba(255,255,255,0.04)',
    color: '#f1f5f9',
    fontSize: 14,
    outline: 'none',
    transition: 'all 0.25s',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
    boxShadow: focused === f ? '0 0 0 3px rgba(139,92,246,0.15), inset 0 1px 0 rgba(255,255,255,0.05)' : 'none',
  });

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', fontFamily: "'Inter', system-ui, sans-serif" }}>
      <MeshBackground />

      {/* Card with 3D tilt */}
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        initial={{ opacity: 0, y: 50, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        style={{
          rotateX: rotX, rotateY: rotY,
          transformStyle: 'preserve-3d', perspective: 1000,
          width: '100%', maxWidth: 430, margin: '0 20px',
          background: 'rgba(255,255,255,0.04)',
          backdropFilter: 'blur(48px)',
          borderRadius: 28,
          border: '1px solid rgba(255,255,255,0.1)',
          padding: '44px 38px',
          boxShadow: '0 32px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(139,92,246,0.1), inset 0 1px 0 rgba(255,255,255,0.08)',
          position: 'relative', zIndex: 10,
        }}
      >
        {/* Top shimmer line */}
        <div style={{ position: 'absolute', top: 0, left: '10%', right: '10%', height: 1, background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.6), rgba(6,182,212,0.6), transparent)', borderRadius: 99 }} />

        {/* Logo */}
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.25, type: 'spring', stiffness: 220, damping: 14 }}
          style={{ display: 'flex', justifyContent: 'center', marginBottom: 26 }}
        >
          <div className="aura-glow" style={{
            width: 64, height: 64, borderRadius: 20,
            background: 'linear-gradient(135deg, #7c3aed, #4f46e5, #06b6d4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            position: 'relative', overflow: 'hidden',
          }}>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
              style={{ position: 'absolute', inset: 0, background: 'conic-gradient(from 0deg, transparent 70%, rgba(255,255,255,0.25) 100%)', borderRadius: 20 }}
            />
            <AuraIcon size={28} color="#fff" style={{ position: 'relative', zIndex: 1 }} />
          </div>
        </motion.div>

        {/* Heading */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} style={{ textAlign: 'center', marginBottom: 30 }}>
          <h1 style={{ fontSize: 26, fontWeight: 900, color: '#f8fafc', marginBottom: 6, letterSpacing: -0.5 }}>
            {isSignup ? 'Join Aura Creator' : 'Welcome back'}
          </h1>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.38)', lineHeight: 1.6 }}>
            {isSignup ? 'Create your account and start building' : 'Sign in to your Aura Creator workspace'}
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          {success ? (
            <motion.div key="ok" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 200 }}
              style={{ textAlign: 'center', padding: '24px 0' }}>
              <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.5 }}>
                <CheckCircle size={58} color={C.emerald} style={{ margin: '0 auto 14px', filter: `drop-shadow(0 0 16px ${C.emerald})` }} />
              </motion.div>
              <p style={{ color: C.emerald, fontWeight: 800, fontSize: 17 }}>
                {isSignup ? 'Account created!' : 'Signed in!'}
              </p>
              <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 13, marginTop: 6 }}>Launching your dashboard…</p>
            </motion.div>
          ) : (
            <motion.form key={isSignup ? 'su' : 'si'}
              initial={{ opacity: 0, x: isSignup ? 24 : -24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: isSignup ? -24 : 24 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onSubmit={handleSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: 13 }}
            >
              <AnimatePresence>
                {isSignup && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                    <div style={{ position: 'relative' }}>
                      <User size={15} style={{ position: 'absolute', left: 15, top: '50%', transform: 'translateY(-50%)', color: focused === 'name' ? '#a78bfa' : 'rgba(255,255,255,0.3)' }} />
                      <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Full name"
                        onFocus={() => setFocused('name')} onBlur={() => setFocused(null)} style={fieldStyle('name')} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div style={{ position: 'relative' }}>
                <Mail size={15} style={{ position: 'absolute', left: 15, top: '50%', transform: 'translateY(-50%)', color: focused === 'email' ? '#a78bfa' : 'rgba(255,255,255,0.3)' }} />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email address"
                  onFocus={() => setFocused('email')} onBlur={() => setFocused(null)} style={fieldStyle('email')} />
              </div>

              <div style={{ position: 'relative' }}>
                <Lock size={15} style={{ position: 'absolute', left: 15, top: '50%', transform: 'translateY(-50%)', color: focused === 'pass' ? '#a78bfa' : 'rgba(255,255,255,0.3)' }} />
                <input type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Password"
                  onFocus={() => setFocused('pass')} onBlur={() => setFocused(null)} style={{ ...fieldStyle('pass'), paddingRight: 46 }} />
                <button type="button" onClick={() => setShowPass(s => !s)}
                  style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.35)', display: 'flex' }}>
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>

              <AnimatePresence>
                {error && (
                  <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    style={{ fontSize: 12, color: '#fca5a5', background: 'rgba(239,68,68,0.1)', padding: '9px 13px', borderRadius: 10, border: '1px solid rgba(239,68,68,0.2)' }}>
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>

              {!isSignup && (
                <div style={{ textAlign: 'right', marginTop: -4 }}>
                  <button type="button" style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>
                    Forgot password?
                  </button>
                </div>
              )}

              <motion.button type="submit" disabled={loading}
                whileHover={{ scale: 1.02, boxShadow: '0 8px 32px rgba(124,58,237,0.55)' }}
                whileTap={{ scale: 0.97 }}
                style={{
                  width: '100%', padding: '14px', borderRadius: 14, border: 'none',
                  background: loading ? 'rgba(124,58,237,0.4)' : 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 50%, #06b6d4 100%)',
                  backgroundSize: '200% 200%',
                  color: '#fff', fontSize: 14, fontWeight: 700, cursor: loading ? 'default' : 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  boxShadow: '0 4px 24px rgba(124,58,237,0.4)',
                  marginTop: 4, fontFamily: 'inherit', letterSpacing: 0.2,
                  transition: 'all 0.25s',
                }}
              >
                {loading ? (
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
                    style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.25)', borderTopColor: '#fff', borderRadius: '50%' }} />
                ) : (
                  <>{isSignup ? 'Create Account' : 'Sign In'} <ArrowRight size={15} /></>
                )}
              </motion.button>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '2px 0' }}>
                <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
                <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)' }}>or</span>
                <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                {[{ label: 'Google', icon: '🌐' }, { label: 'GitHub', icon: '🐙' }].map(s => (
                  <motion.button key={s.label} type="button"
                    whileHover={{ scale: 1.03, background: 'rgba(255,255,255,0.09)' }}
                    whileTap={{ scale: 0.97 }}
                    style={{ flex: 1, padding: '11px', borderRadius: 12, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, fontFamily: 'inherit', transition: 'all 0.2s' }}>
                    <span>{s.icon}</span> {s.label}
                  </motion.button>
                ))}
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {!success && (
          <p style={{ textAlign: 'center', marginTop: 22, fontSize: 13, color: 'rgba(255,255,255,0.3)' }}>
            {isSignup ? 'Already have an account? ' : "Don't have an account? "}
            <button onClick={() => { setIsSignup(s => !s); setError(''); }}
              style={{ background: 'none', border: 'none', color: '#a78bfa', fontWeight: 700, cursor: 'pointer', fontSize: 13, fontFamily: 'inherit' }}>
              {isSignup ? 'Sign In' : 'Sign Up'}
            </button>
          </p>
        )}
      </motion.div>
    </div>
  );
}

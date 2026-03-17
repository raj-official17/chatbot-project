import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronRight, Download } from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell
} from 'recharts';
import mermaid from 'mermaid';
import Markdown from 'markdown-to-jsx';

mermaid.initialize({ startOnLoad: false, theme: 'neutral', securityLevel: 'loose' });

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

function MermaidDiagram({ chart }) {
  const ref = useRef(null);
  const [svg, setSvg] = useState('');
  const [err, setErr] = useState(false);

  useEffect(() => {
    if (!chart) return;
    const id = `mermaid-${Math.random().toString(36).slice(2)}`;
    mermaid.render(id, chart)
      .then(r => setSvg(r.svg))
      .catch(() => setErr(true));
  }, [chart]);

  if (err) return <div style={{ color: '#ef4444', fontSize: 12 }}>Failed to render diagram.</div>;
  return (
    <div style={{ background: '#f8fafc', borderRadius: 12, padding: 16, marginTop: 12, border: '1px solid #e2e8f0', overflowX: 'auto' }}>
      <div ref={ref} dangerouslySetInnerHTML={{ __html: svg }} />
    </div>
  );
}

function CustomChart({ config }) {
  const { chart_type, data, title, x_key, y_key } = config;

  const downloadCSV = () => {
    if (!data?.length) return;
    const csv = [Object.keys(data[0]).join(','), ...data.map(r => Object.values(r).join(','))].join('\n');
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })),
      download: `${title.replace(/\s+/g, '_')}.csv`,
    });
    a.click();
  };

  if (!data?.length) return <p style={{ color: '#94a3b8', fontStyle: 'italic', fontSize: 13 }}>No data to display.</p>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ background: '#fff', borderRadius: 16, padding: 16, marginTop: 12, border: '1px solid #e2e8f0', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: '#1e1b4b' }}>{title}</span>
        <button onClick={downloadCSV} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#6366f1', background: '#eef2ff', border: 'none', borderRadius: 8, padding: '4px 10px', cursor: 'pointer', fontWeight: 600 }}>
          <Download size={12} /> CSV
        </button>
      </div>
      <ResponsiveContainer width="100%" height={260}>
        {chart_type === 'bar' ? (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey={x_key} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 12 }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey={y_key} radius={[6, 6, 0, 0]}>
              {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Bar>
          </BarChart>
        ) : chart_type === 'line' ? (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey={x_key} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 12 }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Line type="monotone" dataKey={y_key} stroke="#6366f1" strokeWidth={2.5} dot={{ r: 4, fill: '#6366f1' }} activeDot={{ r: 6 }} />
          </LineChart>
        ) : chart_type === 'pie' ? (
          <PieChart>
            <Pie data={data} dataKey={y_key} nameKey={x_key} cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
              {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 12 }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
          </PieChart>
        ) : chart_type === 'scatter' ? (
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis type="category" dataKey={x_key} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis type="number" dataKey={y_key} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 12 }} />
            <Scatter data={data} fill="#6366f1">
              {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Scatter>
          </ScatterChart>
        ) : null}
      </ResponsiveContainer>
    </motion.div>
  );
}

function parseContent(content) {
  if (!content) return { textPart: '', components: [] };
  const regex = /```json\s+([\s\S]*?)\s+```/g;
  let match, lastIndex = 0, textPart = '', components = [];
  while ((match = regex.exec(content)) !== null) {
    textPart += content.slice(lastIndex, match.index);
    lastIndex = regex.lastIndex;
    try {
      const parsed = JSON.parse(match[1]);
      if (parsed.type === 'chart') components.push(<CustomChart key={lastIndex} config={parsed} />);
      else if (parsed.type === 'mermaid') components.push(<MermaidDiagram key={lastIndex} chart={parsed.syntax} />);
    } catch { textPart += match[0]; }
  }
  textPart += content.slice(lastIndex);
  return { textPart, components };
}

export default function Message({ message }) {
  const { role, text, sql_queries = [] } = message;
  const isAgent = role === 'agent';
  const [showSql, setShowSql] = useState(false);
  const { textPart, components } = parseContent(text);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{ display: 'flex', justifyContent: isAgent ? 'flex-start' : 'flex-end', marginBottom: 16, width: '100%' }}
    >
      <div style={{ display: 'flex', flexDirection: isAgent ? 'row' : 'row-reverse', alignItems: 'flex-start', gap: 10, maxWidth: '88%' }}>
        {/* Avatar */}
        <div style={{
          width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
          background: isAgent ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'linear-gradient(135deg, #10b981, #059669)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 14, color: '#fff', fontWeight: 700,
          boxShadow: isAgent ? '0 4px 12px rgba(99,102,241,0.3)' : '0 4px 12px rgba(16,185,129,0.3)',
        }}>
          {isAgent ? '🤖' : '👤'}
        </div>

        {/* Bubble */}
        <div style={{
          background: isAgent ? '#fff' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          borderRadius: isAgent ? '4px 18px 18px 18px' : '18px 4px 18px 18px',
          padding: '12px 16px',
          boxShadow: isAgent ? '0 2px 12px rgba(0,0,0,0.06)' : '0 4px 16px rgba(99,102,241,0.3)',
          border: isAgent ? '1px solid #f1f5f9' : 'none',
          color: isAgent ? '#334155' : '#fff',
          fontSize: 14,
          lineHeight: 1.6,
          maxWidth: '100%',
        }}>
          {textPart && (
            <div style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
              <Markdown options={{
                overrides: {
                  p: { props: { style: { margin: '0 0 8px', lineHeight: 1.6 } } },
                  code: { props: { style: { background: isAgent ? '#f1f5f9' : 'rgba(255,255,255,0.2)', color: isAgent ? '#6366f1' : '#fff', padding: '2px 6px', borderRadius: 6, fontSize: 12, fontFamily: 'monospace' } } },
                  pre: { props: { style: { background: '#0f172a', borderRadius: 10, padding: 14, overflowX: 'auto', margin: '8px 0' } } },
                  ul: { props: { style: { paddingLeft: 20, margin: '4px 0' } } },
                  ol: { props: { style: { paddingLeft: 20, margin: '4px 0' } } },
                  li: { props: { style: { marginBottom: 4 } } },
                  strong: { props: { style: { fontWeight: 700 } } },
                  h1: { props: { style: { fontSize: 18, fontWeight: 700, margin: '8px 0 4px' } } },
                  h2: { props: { style: { fontSize: 16, fontWeight: 700, margin: '8px 0 4px' } } },
                  h3: { props: { style: { fontSize: 14, fontWeight: 700, margin: '6px 0 4px' } } },
                  table: { props: { style: { width: '100%', borderCollapse: 'collapse', fontSize: 12, margin: '8px 0' } } },
                  th: { props: { style: { background: '#f1f5f9', padding: '6px 10px', textAlign: 'left', fontWeight: 600, border: '1px solid #e2e8f0' } } },
                  td: { props: { style: { padding: '6px 10px', border: '1px solid #e2e8f0' } } },
                }
              }}>
                {textPart.trim()}
              </Markdown>
            </div>
          )}

          {components.length > 0 && (
            <div style={{ marginTop: 8 }}>{components}</div>
          )}

          {/* SQL toggle */}
          {isAgent && sql_queries.length > 0 && (
            <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid #f1f5f9' }}>
              <button
                onClick={() => setShowSql(s => !s)}
                style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#6366f1', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, padding: 0, fontFamily: 'inherit' }}
              >
                {showSql ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                View SQL ({sql_queries.length})
              </button>
              <AnimatePresence>
                {showSql && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                    style={{ overflow: 'hidden' }}
                  >
                    <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {sql_queries.map((q, i) => (
                        <pre key={i} style={{ background: '#0f172a', color: '#34d399', padding: '10px 12px', borderRadius: 10, fontSize: 11, overflowX: 'auto', margin: 0, fontFamily: 'monospace', lineHeight: 1.5 }}>
                          {q}
                        </pre>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

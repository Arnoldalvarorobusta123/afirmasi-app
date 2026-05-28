import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { storage } from '../utils/storage';
import { generateCoachResponse } from '../utils/ai';
import { formatDate } from '../utils/helpers';

export default function AICoach() {
  const { profile, setCurrentPage } = useApp();
  const today = formatDate();
  const [session, setSession] = useState(() => storage.getCoachSession(today));
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [session.messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { role: 'user', content: input.trim(), timestamp: new Date().toISOString() };
    const newMessages = [...(session.messages || []), userMsg];
    const updated = { messages: newMessages };
    setSession(updated);
    storage.setCoachSession(today, updated);
    setInput('');
    setLoading(true);

    const context = {
      name: profile?.name,
      dayCount: profile?.createdAt ? Math.floor((Date.now() - new Date(profile.createdAt)) / 86400000) + 1 : 1,
    };
    const reply = await generateCoachResponse(input.trim(), context);
    const assistantMsg = { role: 'assistant', content: reply, timestamp: new Date().toISOString() };
    const withReply = { messages: [...newMessages, assistantMsg] };
    setSession(withReply);
    storage.setCoachSession(today, withReply);
    setLoading(false);
  };

  const STARTERS = [
    'Aku merasa stuck hari ini, apa yang harus aku lakukan?',
    'Bagaimana cara memperbesar wadah rezekiku?',
    'Aku takut gagal, bagaimana cara mengatasinya?',
    'Ceritain tentang teknik Alhamdulillah dong',
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', maxWidth: 480, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ padding: '16px 20px', background: 'var(--bg2)', borderBottom: '1px solid var(--card-border)', display: 'flex', alignItems: 'center', gap: 12 }}>
        <button className="btn btn-ghost btn-sm" onClick={() => setCurrentPage('dashboard')}>←</button>
        <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg, var(--purple), var(--emerald))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🤖</div>
        <div>
          <p style={{ fontWeight: 700, fontSize: 15 }}>AI Coach</p>
          <p style={{ fontSize: 12, color: 'var(--emerald)' }}>● Online • Framework Roma Nenggolan</p>
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {session.messages?.length === 0 && (
          <div className="fade-in">
            <div style={{ textAlign: 'center', padding: '32px 0 20px' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🤖</div>
              <h3 style={{ marginBottom: 8 }}>Hai, {profile?.name}!</h3>
              <p style={{ fontSize: 14, color: 'var(--text2)', maxWidth: 280, margin: '0 auto' }}>
                Aku di sini untuk membantumu dalam perjalanan transformasimu. Cerita apa saja ke aku 💗
              </p>
            </div>
            <p style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 10 }}>MULAI DARI SINI:</p>
            <div className="stack-sm">
              {STARTERS.map(s => (
                <button key={s} className="card" style={{ textAlign: 'left', cursor: 'pointer', fontSize: 13, color: 'var(--text2)', border: '1px solid var(--card-border)', transition: 'all 0.2s' }}
                  onClick={() => setInput(s)}>
                  💬 {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {session.messages?.map((msg, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
            {msg.role === 'assistant' && (
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, var(--purple), var(--emerald))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0, marginRight: 8, marginTop: 4 }}>🤖</div>
            )}
            <div className={`chat-bubble ${msg.role}`} style={{ fontSize: 14 }}>{msg.content}</div>
          </div>
        ))}

        {loading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, var(--purple), var(--emerald))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>🤖</div>
            <div className="card" style={{ padding: '10px 16px', display: 'flex', gap: 6, alignItems: 'center' }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--purple)', animation: 'pulse 1.2s ease infinite', animationDelay: `${i * 0.2}s` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding: '12px 16px', background: 'var(--bg2)', borderTop: '1px solid var(--card-border)' }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <textarea className="textarea" style={{ minHeight: 0, height: 44, resize: 'none', flex: 1, paddingTop: 10, paddingBottom: 10, fontSize: 14 }}
            placeholder="Cerita ke AI Coach…" value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
          />
          <button className="btn btn-primary" style={{ height: 44, width: 44, padding: 0, borderRadius: 12, flexShrink: 0 }} onClick={sendMessage} disabled={!input.trim() || loading}>
            →
          </button>
        </div>
      </div>
    </div>
  );
}

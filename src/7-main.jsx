import React, { useState, useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import TeamChat from './pages/TeamChat.jsx'
import './index.css'

// ─── زرار مساعد وميض العائم — شات الفريق جوه السيستم ─────────────────────────
function ChatDock() {
  const [open, setOpen] = useState(false)
  const [me, setMe] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let stop = false
    const boot = async () => {
      for (let i = 0; i < 150 && !stop; i++) {
        if (window.__SB) {
          try {
            const { data } = await window.__SB.auth.getSession()
            const s = data && data.session
            if (s && s.user) {
              if (stop) return
              setReady(true)
              const { data: row } = await window.__SB
                .from('users')
                .select('id,email,name,role,is_head_of')
                .ilike('email', s.user.email)
                .maybeSingle()
              if (!stop && row) setMe({ ...row, isHeadOf: row.is_head_of })
              return
            }
          } catch (e) {}
        }
        await new Promise(r => setTimeout(r, 2000))
      }
    }
    boot()
    return () => { stop = true }
  }, [])

  if (!ready) return null

  return (
    <div>
      <button
        onClick={() => setOpen(o => !o)}
        title="مساعد وميض"
        style={{
          position: 'fixed', left: 22, bottom: 22, zIndex: 9998, width: 56, height: 56,
          borderRadius: '50%', border: '1px solid rgba(232,121,160,0.45)', cursor: 'pointer',
          background: 'linear-gradient(135deg,#E879A0 0%,#7B6FE0 100%)', color: '#fff',
          fontSize: 24, lineHeight: '56px', textAlign: 'center', padding: 0,
          boxShadow: '0 10px 30px rgba(123,111,224,0.45)', fontFamily: 'Cairo, sans-serif',
        }}
      >{open ? '✕' : '💬'}</button>

      {open && (
        <div style={{
          position: 'fixed', left: 22, bottom: 90, zIndex: 9999, width: 430, maxWidth: '92vw',
          height: 'min(640px, 78vh)', background: '#070E1F', border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: 18, overflow: 'auto', boxShadow: '0 24px 70px rgba(0,0,0,0.6)',
          fontFamily: 'Cairo, sans-serif',
        }}>
          <TeamChat currentUser={me} />
        </div>
      )}
    </div>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <ChatDock />
    </BrowserRouter>
  </React.StrictMode>
)

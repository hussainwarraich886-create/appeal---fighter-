import { useState, useEffect, useRef } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'

export default function Success() {
  const router = useRouter()
  const { session_id } = router.query

  const [status, setStatus] = useState('loading') // loading | generating | done | error
  const [appealLetter, setAppealLetter] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [copied, setCopied] = useState(false)
  const letterRef = useRef(null)
  const hasFetched = useRef(false)

  useEffect(() => {
    if (!session_id || hasFetched.current) return
    hasFetched.current = true

    // Retrieve saved form data from localStorage
    let savedData = null
    try {
      const raw = localStorage.getItem('appealData')
      if (raw) savedData = JSON.parse(raw)
    } catch {
      // ignore parse errors
    }

    if (!savedData || !savedData.denialLetter) {
      setStatus('error')
      setErrorMsg(
        'We could not find your denial letter data. This can happen if you switched browsers or cleared your data. Please email your Stripe receipt to support@appealfighter.com and we will generate your letter manually within 2 hours.'
      )
      return
    }

    generateLetter(session_id, savedData)
  }, [session_id])

  const generateLetter = async (sessionId, data) => {
    setStatus('generating')
    try {
      const res = await fetch('/api/generate-appeal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          name: data.name,
          insurerName: data.insurerName,
          insuranceType: data.insuranceType,
          denialLetter: data.denialLetter,
        }),
      })

      const json = await res.json()

      if (!res.ok) throw new Error(json.error || 'Something went wrong.')

      setAppealLetter(json.appealLetter)
      setStatus('done')

      // Clear localStorage after successful generation
      localStorage.removeItem('appealData')
    } catch (err) {
      setStatus('error')
      setErrorMsg(err.message)
    }
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(appealLetter)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // fallback
      const el = document.createElement('textarea')
      el.value = appealLetter
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    }
  }

  const handlePrint = () => {
    const win = window.open('', '_blank')
    win.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Appeal Letter</title>
        <style>
          body { font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.8; max-width: 700px; margin: 40px auto; color: #000; }
          pre { white-space: pre-wrap; font-family: inherit; font-size: 12pt; }
        </style>
      </head>
      <body>
        <pre>${appealLetter.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
      </body>
      </html>
    `)
    win.document.close()
    win.focus()
    setTimeout(() => { win.print(); win.close() }, 300)
  }

  return (
    <>
      <Head>
        <title>Your Appeal Letter – AppealFighter</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>⚖️</text></svg>" />
      </Head>

      <nav className="nav">
        <div className="container nav-inner">
          <div className="logo">⚖️ <span>Appeal</span>Fighter</div>
        </div>
      </nav>

      <div style={{ minHeight: '80vh', padding: '60px 24px', maxWidth: 800, margin: '0 auto' }}>

        {/* LOADING STATE */}
        {(status === 'loading' || status === 'generating') && (
          <div style={{ textAlign: 'center', paddingTop: 80 }}>
            <div style={{ fontSize: '3rem', marginBottom: 24 }}>⚖️</div>
            <div style={{
              width: 48, height: 48,
              border: '4px solid #e5e7eb',
              borderTopColor: '#2563eb',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
              margin: '0 auto 24px'
            }} />
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 10 }}>
              {status === 'loading' ? 'Verifying your payment…' : 'Generating your appeal letter…'}
            </h2>
            <p style={{ color: '#6b7280' }}>
              {status === 'generating'
                ? 'Our AI is analyzing your denial and crafting the strongest possible appeal. This takes about 20–30 seconds.'
                : 'Hang tight, just a moment…'}
            </p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        )}

        {/* ERROR STATE */}
        {status === 'error' && (
          <div style={{ textAlign: 'center', paddingTop: 60 }}>
            <div style={{ fontSize: '3rem', marginBottom: 16 }}>😔</div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 12, color: '#dc2626' }}>
              Something Went Wrong
            </h2>
            <p style={{ color: '#6b7280', maxWidth: 500, margin: '0 auto 24px', lineHeight: 1.7 }}>
              {errorMsg}
            </p>
            <a
              href="/"
              style={{
                display: 'inline-block',
                background: '#2563eb',
                color: 'white',
                padding: '12px 28px',
                borderRadius: 8,
                fontWeight: 700,
                fontSize: '0.95rem',
              }}
            >
              ← Back to Home
            </a>
          </div>
        )}

        {/* SUCCESS STATE */}
        {status === 'done' && (
          <div>
            {/* Success banner */}
            <div style={{
              background: '#f0fdf4',
              border: '1.5px solid #86efac',
              borderRadius: 12,
              padding: '20px 24px',
              marginBottom: 32,
              display: 'flex',
              alignItems: 'flex-start',
              gap: 16,
            }}>
              <span style={{ fontSize: '1.75rem' }}>✅</span>
              <div>
                <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#166534', marginBottom: 4 }}>
                  Your appeal letter is ready!
                </div>
                <div style={{ color: '#15803d', fontSize: '0.9rem', lineHeight: 1.6 }}>
                  Copy the letter below and send it directly to your insurance company's appeals department.
                  Keep a record of your submission (email or certified mail with tracking is recommended).
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
              <button
                onClick={handleCopy}
                style={{
                  background: copied ? '#16a34a' : '#2563eb',
                  color: 'white',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: 8,
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  transition: 'background 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                {copied ? '✓ Copied!' : '📋 Copy Letter'}
              </button>
              <button
                onClick={handlePrint}
                style={{
                  background: 'white',
                  color: '#111827',
                  border: '1.5px solid #e5e7eb',
                  padding: '12px 24px',
                  borderRadius: 8,
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                }}
              >
                🖨️ Print / Save as PDF
              </button>
            </div>

            {/* Letter */}
            <div ref={letterRef} style={{
              background: 'white',
              border: '1.5px solid #e5e7eb',
              borderRadius: 12,
              padding: '40px',
              fontFamily: "'Times New Roman', Georgia, serif",
              fontSize: '0.95rem',
              lineHeight: 1.9,
              color: '#111827',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              boxShadow: '0 4px 6px -1px rgba(0,0,0,0.07)',
            }}>
              {appealLetter}
            </div>

            {/* Bottom actions */}
            <div style={{ marginTop: 24, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button
                onClick={handleCopy}
                style={{
                  background: copied ? '#16a34a' : '#2563eb',
                  color: 'white',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: 8,
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                }}
              >
                {copied ? '✓ Copied!' : '📋 Copy Letter'}
              </button>
              <button
                onClick={handlePrint}
                style={{
                  background: 'white',
                  color: '#111827',
                  border: '1.5px solid #e5e7eb',
                  padding: '12px 24px',
                  borderRadius: 8,
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                }}
              >
                🖨️ Print / Save as PDF
              </button>
              <a
                href="/"
                style={{
                  background: 'white',
                  color: '#6b7280',
                  border: '1.5px solid #e5e7eb',
                  padding: '12px 24px',
                  borderRadius: 8,
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  display: 'inline-block',
                }}
              >
                ← New Appeal
              </a>
            </div>

            {/* Next steps */}
            <div style={{
              background: '#eff6ff',
              border: '1px solid #bfdbfe',
              borderRadius: 12,
              padding: '24px',
              marginTop: 32,
            }}>
              <div style={{ fontWeight: 800, fontSize: '1rem', marginBottom: 12, color: '#1d4ed8' }}>
                📌 What to do next
              </div>
              <ol style={{ paddingLeft: 20, color: '#374151', lineHeight: 2, fontSize: '0.9rem' }}>
                <li>Fill in your address and phone number where indicated in brackets.</li>
                <li>Send via certified mail (with tracking) OR email to the insurer's appeals department.</li>
                <li>Keep a copy of everything — your letter, the original denial, and proof of submission.</li>
                <li>Follow up if you don't hear back within 30 days.</li>
                <li>If your internal appeal is denied, request an External Independent Review — you have a legal right to it for most insurance types.</li>
              </ol>
            </div>
          </div>
        )}
      </div>

      <footer className="footer">
        <div className="container">
          <div className="footer-logo">⚖️ AppealFighter</div>
          <div className="footer-copy" style={{ marginTop: 12 }}>
            © {new Date().getFullYear()} AppealFighter. Need help? Email{' '}
            <a href="mailto:support@appealfighter.com" style={{ color: 'rgba(255,255,255,0.6)' }}>
              support@appealfighter.com
            </a>
          </div>
          <p className="disclaimer">
            AppealFighter provides AI-generated document drafts for informational purposes. We are not
            a law firm and do not provide legal advice.
          </p>
        </div>
      </footer>
    </>
  )
}

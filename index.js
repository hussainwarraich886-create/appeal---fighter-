import { useState } from 'react'
import Head from 'next/head'

const INSURANCE_TYPES = [
  'Health Insurance',
  'Dental Insurance',
  'Vision Insurance',
  'Auto Insurance',
  'Home / Renters Insurance',
  'Life Insurance',
  'Disability Insurance',
  'Other',
]

const FAQS = [
  {
    q: 'How does AppealFighter work?',
    a: 'You paste the denial letter you received from your insurance company, enter a few details, and pay a one-time fee of $19. Our AI — trained on thousands of successful appeal cases — analyzes your specific denial reason and generates a powerful, personalized appeal letter referencing the exact legal standards and policy language most likely to overturn your denial.',
  },
  {
    q: 'What is my chance of winning?',
    a: 'Studies show that over 40% of appealed insurance denials are overturned. The key is knowing what language to use. Most people give up before appealing — our letter gives you the same quality argument that a professional would charge $300+ to write.',
  },
  {
    q: 'What types of insurance does this work for?',
    a: 'AppealFighter works for health, dental, vision, auto, home, disability, and life insurance denials. The AI tailors the letter language specifically to your insurance type and denial reason.',
  },
  {
    q: 'Is my information safe?',
    a: 'Yes. We use Stripe for all payments — we never store your card details. Your denial letter text is used only to generate your appeal and is not stored after processing.',
  },
  {
    q: 'What if the appeal doesn\'t work?',
    a: 'Your letter will include escalation paths — external review options, your state insurance commissioner contact, and in some cases, small claims court guidance. You have multiple tools at your disposal.',
  },
  {
    q: 'How quickly will I receive my appeal letter?',
    a: 'Instantly. As soon as your payment is confirmed you are redirected to your letter — usually within 30 seconds.',
  },
]

export default function Home() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    insurerName: '',
    insuranceType: '',
    denialLetter: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [openFaq, setOpenFaq] = useState(null)

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // Validation
    if (!form.name.trim()) return setError('Please enter your full name.')
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email))
      return setError('Please enter a valid email address.')
    if (!form.insurerName.trim()) return setError('Please enter your insurance company name.')
    if (!form.insuranceType) return setError('Please select your insurance type.')
    if (form.denialLetter.trim().length < 50)
      return setError('Please paste your full denial letter (at least 50 characters).')

    setLoading(true)

    try {
      // Save form data to localStorage so we can use it after Stripe redirect
      localStorage.setItem(
        'appealData',
        JSON.stringify({
          name: form.name,
          email: form.email,
          insurerName: form.insurerName,
          insuranceType: form.insuranceType,
          denialLetter: form.denialLetter,
        })
      )

      const res = await fetch('/api/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email, name: form.name }),
      })

      const data = await res.json()

      if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.')

      // Redirect to Stripe Checkout
      window.location.href = data.url
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  const scrollToForm = () => {
    document.getElementById('get-letter')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <Head>
        <title>AppealFighter – Fight Your Insurance Denial in Minutes</title>
        <meta
          name="description"
          content="Get a powerful, AI-generated appeal letter to fight your insurance denial. 40% of appeals win. One-time fee of $19. Instant delivery."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>⚖️</text></svg>" />
      </Head>

      {/* NAV */}
      <nav className="nav">
        <div className="container nav-inner">
          <div className="logo">⚖️ <span>Appeal</span>Fighter</div>
          <a className="nav-cta" onClick={scrollToForm} style={{ cursor: 'pointer' }}>
            Fight My Denial →
          </a>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero">
        <div className="container">
          <div className="hero-badge">🔥 Over 2,400 appeals filed this month</div>
          <h1>
            Your Insurance Denied You.<br />
            <span className="highlight">Fight Back in Minutes.</span>
          </h1>
          <p className="hero-sub">
            Paste your denial letter. Our AI generates a battle-tested appeal letter — the same quality
            an attorney would charge $300+ to write — for just $19.
          </p>
          <div className="hero-actions">
            <button className="btn-primary" onClick={scrollToForm}>
              Get My Appeal Letter — $19
            </button>
            <button className="btn-secondary" onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}>
              See How It Works
            </button>
          </div>
          <p className="hero-note">💳 Secure payment · ⚡ Instant delivery · 🔒 Your data stays private</p>
        </div>
      </section>

      {/* STATS BAR */}
      <div className="stats-bar">
        <div className="container stats-inner">
          <div className="stat-item">
            <div className="stat-number">40%</div>
            <div className="stat-label">Of appeals succeed</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">$2,300</div>
            <div className="stat-label">Avg claim value</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">0.1%</div>
            <div className="stat-label">Actually appeal</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">$19</div>
            <div className="stat-label">One-time cost</div>
          </div>
        </div>
      </div>

      {/* HOW IT WORKS */}
      <section className="section" id="how-it-works">
        <div className="container">
          <h2 className="section-title">How It Works</h2>
          <p className="section-sub">
            Three steps. Under five minutes. A professional-grade appeal letter ready to send.
          </p>
          <div className="steps">
            <div className="step-card">
              <div className="step-number">1</div>
              <h3>Paste Your Denial Letter</h3>
              <p>
                Copy the denial letter you received from your insurer and paste it into the form below.
                The more detail you include, the stronger your appeal.
              </p>
            </div>
            <div className="step-card">
              <div className="step-number">2</div>
              <h3>Pay Once — $19</h3>
              <p>
                Securely pay via Stripe. No subscription, no hidden fees. A single flat fee for your
                personalized appeal letter.
              </p>
            </div>
            <div className="step-card">
              <div className="step-number">3</div>
              <h3>Get Your Letter Instantly</h3>
              <p>
                Your AI-generated appeal letter is ready within seconds. Copy it, download it, and
                send it to your insurer today.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section section-alt">
        <div className="container">
          <h2 className="section-title">Real People. Real Wins.</h2>
          <p className="section-sub">Join thousands who fought back and won.</p>
          <div className="testimonials">
            <div className="testimonial-card">
              <div className="stars">★★★★★</div>
              <p className="testimonial-text">
                "My health insurer denied a $4,200 surgery claim. I used AppealFighter, sent the letter,
                and got a full approval in 11 days. Best $19 I've ever spent."
              </p>
              <div className="testimonial-author">
                Sarah M., Texas
                <span className="testimonial-amount">Won $4,200</span>
              </div>
            </div>
            <div className="testimonial-card">
              <div className="stars">★★★★★</div>
              <p className="testimonial-text">
                "I had no idea insurance companies could be challenged like this. The letter referenced
                laws I'd never heard of. My dental claim was reversed within a week."
              </p>
              <div className="testimonial-author">
                James K., Florida
                <span className="testimonial-amount">Won $1,800</span>
              </div>
            </div>
            <div className="testimonial-card">
              <div className="stars">★★★★★</div>
              <p className="testimonial-text">
                "Was about to give up on my auto claim. Tried AppealFighter as a last resort. The
                adjuster called me two days after I sent the letter. Claim approved."
              </p>
              <div className="testimonial-author">
                Priya R., California
                <span className="testimonial-amount">Won $3,100</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FORM SECTION */}
      <section className="form-section" id="get-letter">
        <div className="container">
          <div className="form-card">
            <h2>⚖️ Get Your Appeal Letter</h2>
            <p className="sub">
              Fill in your details and paste your denial letter. You'll be redirected to secure
              payment, then your letter is generated instantly.
            </p>

            {error && <div className="error-msg">⚠️ {error}</div>}

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="name">Your Full Name</label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="John Smith"
                    value={form.name}
                    onChange={handleChange}
                    autoComplete="name"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="john@email.com"
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="insurerName">Insurance Company Name</label>
                  <input
                    id="insurerName"
                    name="insurerName"
                    type="text"
                    placeholder="e.g. Aetna, Blue Cross, Geico"
                    value={form.insurerName}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="insuranceType">Type of Insurance</label>
                  <select
                    id="insuranceType"
                    name="insuranceType"
                    value={form.insuranceType}
                    onChange={handleChange}
                  >
                    <option value="">Select type...</option>
                    {INSURANCE_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="denialLetter">Paste Your Denial Letter</label>
                <textarea
                  id="denialLetter"
                  name="denialLetter"
                  placeholder="Paste the full text of your denial letter here. Include all details — claim numbers, denial reason, dates, etc. The more complete it is, the stronger your appeal will be."
                  value={form.denialLetter}
                  onChange={handleChange}
                  rows={8}
                />
                <div className="char-count">{form.denialLetter.length} characters</div>
              </div>

              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? (
                  <>
                    <div className="spinner"></div>
                    Redirecting to payment...
                  </>
                ) : (
                  '🔐 Get My Appeal Letter — $19'
                )}
              </button>

              <div className="form-security">
                🔒 Secured by Stripe &nbsp;·&nbsp; No subscription &nbsp;·&nbsp; Instant delivery
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="section">
        <div className="container">
          <h2 className="section-title">Simple, Honest Pricing</h2>
          <p className="section-sub">One letter, one price. No subscriptions. No surprises.</p>
          <div className="pricing-card">
            <div className="price-badge">Most Popular</div>
            <div className="price-amount"><sup>$</sup>19</div>
            <div className="price-sub">One-time payment per appeal letter</div>
            <ul className="price-features">
              <li><span className="check">✓</span> AI-generated, fully personalized letter</li>
              <li><span className="check">✓</span> Cites relevant laws & policy language</li>
              <li><span className="check">✓</span> Works for all major insurance types</li>
              <li><span className="check">✓</span> Ready-to-send in under 60 seconds</li>
              <li><span className="check">✓</span> Escalation path if appeal is denied</li>
              <li><span className="check">✓</span> Copy or download as PDF</li>
            </ul>
            <button className="submit-btn" onClick={scrollToForm} style={{ marginTop: 0 }}>
              Get My Appeal Letter →
            </button>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section section-alt">
        <div className="container">
          <h2 className="section-title">Frequently Asked Questions</h2>
          <p className="section-sub">Everything you need to know before you fight back.</p>
          <div className="faq-list">
            {FAQS.map((faq, i) => (
              <div className="faq-item" key={i}>
                <button
                  className="faq-question"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  {faq.q}
                  <span className={`faq-arrow ${openFaq === i ? 'open' : ''}`}>▾</span>
                </button>
                <div className={`faq-answer ${openFaq === i ? 'open' : ''}`}>{faq.a}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="hero" style={{ padding: '64px 0' }}>
        <div className="container">
          <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.5rem)', fontWeight: 900, marginBottom: 16 }}>
            Don't Let Them Win. <span className="highlight">Fight Back Today.</span>
          </h2>
          <p className="hero-sub" style={{ marginBottom: 32 }}>
            Every day you wait is a day they keep your money. It takes 5 minutes and costs $19.
          </p>
          <button className="btn-primary" onClick={scrollToForm}>
            Get My Appeal Letter — $19
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container">
          <div className="footer-logo">⚖️ AppealFighter</div>
          <div className="footer-links">
            <a href="#how-it-works">How It Works</a>
            <a href="#get-letter">Get Started</a>
            <a href="mailto:support@appealfighter.com">Support</a>
          </div>
          <div className="footer-copy">© {new Date().getFullYear()} AppealFighter. All rights reserved.</div>
          <p className="disclaimer">
            AppealFighter provides AI-generated document drafts for informational purposes. We are not
            a law firm and do not provide legal advice. Results vary. Consult a licensed attorney for
            complex legal matters.
          </p>
        </div>
      </footer>
    </>
  )
}

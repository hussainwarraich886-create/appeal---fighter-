import Stripe from 'stripe'
import Anthropic from '@anthropic-ai/sdk'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { sessionId, name, insurerName, insuranceType, denialLetter } = req.body

  // --- Validate inputs ---
  if (!sessionId || !name || !denialLetter) {
    return res.status(400).json({ error: 'Missing required fields.' })
  }

  // --- Verify Stripe payment ---
  let session
  try {
    session = await stripe.checkout.sessions.retrieve(sessionId)
  } catch (err) {
    console.error('Stripe session retrieval error:', err.message)
    return res.status(403).json({ error: 'Could not verify payment. Please contact support.' })
  }

  if (session.payment_status !== 'paid') {
    return res.status(403).json({ error: 'Payment not completed. Please complete checkout first.' })
  }

  // --- Generate appeal letter with Claude ---
  const today = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const systemPrompt = `You are an expert insurance appeals attorney with 20+ years of experience successfully
overturning insurance denials. You have deep knowledge of ERISA, the ACA, state insurance regulations,
medical necessity standards, and internal review procedures across all major insurance types.
You write firm, professional, persuasive appeal letters that cite specific regulations and put
insurance companies on notice that you know your rights. Your letters have a high success rate.`

  const userPrompt = `Write a complete, professional insurance denial appeal letter for the following situation.

PATIENT / POLICYHOLDER NAME: ${name}
DATE: ${today}
INSURANCE COMPANY: ${insurerName || 'the insurance company'}
INSURANCE TYPE: ${insuranceType || 'Insurance'}

DENIAL LETTER RECEIVED:
---
${denialLetter}
---

Write a powerful appeal letter that:

1. Opens with a formal header (To Whom It May Concern / Appeals Department)
2. Clearly states this is a formal appeal of the denial dated in the letter
3. Identifies the specific reason for denial from the letter above
4. Challenges the denial with precise legal/regulatory language:
   - For health/dental/vision: cite ERISA Section 503, ACA regulations, medical necessity standards per the plan's own criteria, and request an Independent Medical Review if applicable
   - For auto: cite state insurance code obligations, bad faith standards, and fair claims settlement practices
   - For home/renters: cite the policy's own coverage terms and state insurance regulations
   - For any type: reference the insurer's obligation to provide a full and fair review
5. States that the denial is incorrect, arbitrary, and not supported by the facts or applicable law
6. Demands a full written explanation of any upholding of the denial, with specific policy and regulatory citations
7. Sets a 30-day deadline for response
8. States consequences if not resolved: state insurance commissioner complaint, external review, and legal action
9. Closes professionally, requesting acknowledgment of receipt

Use placeholder [YOUR ADDRESS] and [YOUR PHONE NUMBER] where personal contact info is needed.
Write in first person as if the policyholder is writing the letter.
Be assertive and legally precise. Do not hedge or soften the language.
Format as a proper business letter, ready to print and mail or email.`

  try {
    const message = await anthropic.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 2048,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: userPrompt,
        },
      ],
    })

    const appealLetter = message.content[0].text

    return res.status(200).json({ appealLetter })
  } catch (err) {
    console.error('Anthropic API error:', err.message)
    return res
      .status(500)
      .json({ error: 'Failed to generate appeal letter. Please contact support@appealfighter.com.' })
  }
}

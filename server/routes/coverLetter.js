const router = require('express').Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const auth = require('../middleware/auth');
const History = require('../models/History');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

// POST /api/cover-letter
router.post('/', auth, async (req, res) => {
  const { resumeText, jobDescription, tone, recipientName, companyName } = req.body;
  if (!resumeText || resumeText.trim().length < 50)
    return res.status(400).json({ error: 'Resume text is required.' });
  if (!jobDescription || jobDescription.trim().length < 30)
    return res.status(400).json({ error: 'Job description is required for cover letter generation.' });

  const toneGuide = {
    professional: 'formal, polished, and professional',
    conversational: 'warm, personable, and conversational while still professional',
    confident: 'bold, assertive, and highly confident',
    creative: 'creative, expressive, and memorable — standing out from generic letters',
  }[tone] || 'professional and polished';

  const greeting = recipientName ? `Dear ${recipientName},` : 'Dear Hiring Manager,';
  const company = companyName || 'your company';

  const prompt = `You are an expert career coach and professional writer. Generate a compelling cover letter based on the resume and job description below.

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

REQUIREMENTS:
- Tone: ${toneGuide}
- Greeting: ${greeting}
- Company name to use: ${company}
- Length: 3-4 paragraphs (250-350 words)
- Opening: Hook the reader immediately — don't start with "I am applying for..."
- Middle paragraphs: Connect specific resume achievements to the role's key requirements
- Closing: Clear call to action
- Do NOT use generic filler phrases

Respond ONLY with a JSON object — no markdown, no explanation:
{
  "subject": "<Email subject line for this application>",
  "letter": "<Full cover letter text with proper line breaks using \\n\\n between paragraphs>",
  "highlights": ["<Key strength emphasized 1>", "<Key strength emphasized 2>", "<Key strength emphasized 3>"],
  "tips": ["<Personalization tip 1>", "<Personalization tip 2>"]
}`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const clean = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(clean);

    await History.create({
      userId: req.user._id,
      type: 'cover-letter',
      title: `Cover Letter — ${company}`,
      input: { resumeText: resumeText.slice(0, 200), jobDescription: jobDescription.slice(0, 200), tone, companyName },
      result: parsed,
    });

    res.json({ type: 'done', result: parsed });
  } catch (err) {
    console.error(err);
    res.status(500).json({ type: 'error', message: 'Cover letter generation failed.' });
  }
});

module.exports = router;
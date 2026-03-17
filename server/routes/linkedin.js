const router = require('express').Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const auth = require('../middleware/auth');
const History = require('../models/History');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

// POST /api/linkedin
router.post('/', auth, async (req, res) => {
  const { resumeText, currentHeadline, currentSummary, targetRole, industry } = req.body;
  if (!resumeText || resumeText.trim().length < 50)
    return res.status(400).json({ error: 'Resume text is required.' });

  const context = [
    targetRole ? `Target role: ${targetRole}` : '',
    industry ? `Industry: ${industry}` : '',
    currentHeadline ? `Current headline: ${currentHeadline}` : '',
    currentSummary ? `Current summary: ${currentSummary}` : '',
  ].filter(Boolean).join('\n');

  const prompt = `You are a LinkedIn optimization expert and personal branding specialist. Optimize this person's LinkedIn profile based on their resume.

RESUME:
${resumeText}

${context ? `ADDITIONAL CONTEXT:\n${context}` : ''}

Respond ONLY with a JSON object — no markdown, no explanation:
{
  "headline": "<Optimized LinkedIn headline — max 220 chars, keyword-rich, value-focused, NOT just job title>",
  "summary": "<Optimized About section — 3-4 paragraphs, first-person, starts with a hook, includes keywords, ends with CTA. Use \\n\\n between paragraphs. 200-250 words>",
  "headline_alternatives": [
    "<Alternative headline option 1>",
    "<Alternative headline option 2>"
  ],
  "skills_to_add": ["<skill1>","<skill2>","<skill3>","<skill4>","<skill5>","<skill6>","<skill7>","<skill8>"],
  "profile_tips": [
    { "section": "<LinkedIn section name>", "tip": "<Specific actionable tip>" },
    { "section": "<LinkedIn section name>", "tip": "<Specific actionable tip>" },
    { "section": "<LinkedIn section name>", "tip": "<Specific actionable tip>" },
    { "section": "<LinkedIn section name>", "tip": "<Specific actionable tip>" }
  ],
  "keywords": ["<keyword1>","<keyword2>","<keyword3>","<keyword4>","<keyword5>"],
  "seo_score": <integer 0-100 estimated current SEO score>,
  "optimized_seo_score": <integer 0-100 estimated score after applying suggestions>
}`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const clean = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(clean);

    await History.create({
      userId: req.user._id,
      type: 'linkedin',
      title: `LinkedIn Optimizer — ${targetRole || 'Profile'}`,
      input: { resumeText: resumeText.slice(0, 200), targetRole, industry },
      result: parsed,
    });

    res.json({ type: 'done', result: parsed });
  } catch (err) {
    console.error(err);
    res.status(500).json({ type: 'error', message: 'LinkedIn optimization failed.' });
  }
});

module.exports = router;
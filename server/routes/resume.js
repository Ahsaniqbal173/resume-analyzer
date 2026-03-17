const router = require('express').Router();
const multer = require('multer');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const pdfParse = require('pdf-parse');
const auth = require('../middleware/auth');
const History = require('../models/History');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

// POST /api/resume/parse-file
router.post('/parse-file', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded.' });
    let text = '';
    if (req.file.mimetype === 'application/pdf') {
      const parsed = await pdfParse(req.file.buffer);
      text = parsed.text;
    } else {
      text = req.file.buffer.toString('utf-8');
    }
    res.json({ text: text.trim() });
  } catch {
    res.status(500).json({ error: 'Failed to parse file.' });
  }
});

// POST /api/resume/analyze
router.post('/analyze', auth, async (req, res) => {
  const { resumeText, jobDescription } = req.body;
  if (!resumeText || resumeText.trim().length < 50)
    return res.status(400).json({ error: 'Resume text is too short or missing.' });

  const jdPart = jobDescription ? `\n\nJOB DESCRIPTION:\n${jobDescription}` : '';

  const prompt = `You are an expert resume reviewer and career coach. Analyze the resume below and respond ONLY with a valid JSON object — no markdown, no explanation, just raw JSON.

RESUME:
${resumeText}${jdPart}

Return this exact JSON structure:
{
  "overall_score": <integer 0-100>,
  "clarity_score": <integer 0-100>,
  "ats_score": <integer 0-100>,
  "match_score": <integer 0-100 or null if no job description provided>,
  "summary": "<2-3 sentence overall assessment>",
  "strengths": [
    { "title": "<short title>", "detail": "<one sentence>" },
    { "title": "<short title>", "detail": "<one sentence>" },
    { "title": "<short title>", "detail": "<one sentence>" }
  ],
  "improvements": [
    { "title": "<short title>", "detail": "<one sentence>" },
    { "title": "<short title>", "detail": "<one sentence>" },
    { "title": "<short title>", "detail": "<one sentence>" }
  ],
  "skills_found": ["<skill1>","<skill2>","<skill3>","<skill4>","<skill5>","<skill6>"],
  "missing_keywords": ["<keyword1>","<keyword2>","<keyword3>"],
  "action_items": ["<suggestion1>","<suggestion2>","<suggestion3>","<suggestion4>"],
  "experience_level": "<Junior | Mid-level | Senior | Executive>",
  "estimated_role": "<best fitting job title>"
}`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const clean = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(clean);

    await History.create({
      userId: req.user._id,
      type: 'resume',
      title: `Resume Analysis — ${parsed.estimated_role || 'Unknown Role'}`,
      input: { resumeText: resumeText.slice(0, 200), jobDescription: (jobDescription || '').slice(0, 200) },
      result: parsed,
    });

    res.json({ type: 'done', result: parsed });
  } catch (err) {
    console.error(err);
    res.status(500).json({ type: 'error', message: 'Analysis failed.' });
  }
});

module.exports = router;
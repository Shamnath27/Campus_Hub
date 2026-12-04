import dns from 'node:dns';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { z } from 'zod';
dns.setServers(['1.1.1.1', '8.8.8.8']);

// Load the workspace .env first, then permit a server/.env fallback.
// Explicit paths make this independent of the folder used to start Node.
const serverDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectDirectory = path.resolve(serverDirectory, '..');
dotenv.config({ path: path.join(projectDirectory, '.env'), quiet: true });
dotenv.config({ path: path.join(serverDirectory, '.env'), override: false, quiet: true });


const app = express();
const port = Number(process.env.PORT || 5000);
const allowedOrigins = [
  'http://localhost:5173', 'http://127.0.0.1:5173',
  'http://localhost:5174', 'http://127.0.0.1:5174',
  ...(process.env.CLIENT_URL || '').split(','),
].map(origin => origin.trim().replace(/\/$/, '')).filter(Boolean);
const codingLanguages = ['javascript', 'python', 'java', 'cpp'];
const judgeLanguageIds = { javascript: 63, python: 71, java: 62, cpp: 54 };
app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin(origin, cb) { const normalisedOrigin = origin?.replace(/\/$/, ''); return !normalisedOrigin || allowedOrigins.includes(normalisedOrigin) ? cb(null, true) : cb(new Error('Origin is not allowed by CORS')); } }));
app.use(express.json({ limit: '2mb' }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: 'draft-8', legacyHeaders: false }));

const questionSchema = new mongoose.Schema({
  type: { type: String, enum: ['mcq', 'coding', 'short'], required: true },
  prompt: { type: String, required: true, trim: true, maxlength: 1500 },
  options: [{ text: { type: String, trim: true, maxlength: 400 }, isCorrect: Boolean }],
  starterCode: { type: String, maxlength: 8000 },
  starterCodes: { type: Map, of: String, default: {} },
  languages: { type: [{ type: String, enum: codingLanguages }], default: () => [...codingLanguages] },
  executionMode: { type: String, enum: ['function', 'program'], default: 'program' },
  functionName: { type: String, trim: true, maxlength: 60, default: 'solve' },
  testCases: [{ input: { type: String, maxlength: 4000, default: '' }, expectedOutput: { type: String, maxlength: 4000, default: '' } }],
  points: { type: Number, min: 1, max: 100, default: 1 },
}, { _id: true });
const userSchema = new mongoose.Schema({
  name: { type: String, trim: true, minlength: 2, maxlength: 80, required: true },
  email: { type: String, trim: true, lowercase: true, unique: true, index: true, required: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['student', 'faculty', 'admin'], required: true, index: true },
  status: { type: String, enum: ['active', 'suspended'], default: 'active' },
}, { timestamps: true });
const assessmentSchema = new mongoose.Schema({
  title: { type: String, trim: true, required: true, maxlength: 140 },
  description: { type: String, trim: true, maxlength: 1000, default: '' },
  durationMinutes: { type: Number, min: 1, max: 480, required: true },
  questions: { type: [questionSchema], validate: [(items) => items.length > 0, 'At least one question is required'] },
  instructorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
  availableFrom: Date, availableUntil: Date,
}, { timestamps: true });
assessmentSchema.index({ status: 1, availableFrom: 1, createdAt: -1 });
const attemptSchema = new mongoose.Schema({
  assessmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assessment', required: true, index: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  startedAt: { type: Date, default: Date.now }, expiresAt: { type: Date, required: true },
  status: { type: String, enum: ['in_progress', 'submitted', 'expired'], default: 'in_progress', index: true },
  answers: [{
    questionId: mongoose.Schema.Types.ObjectId, value: String, language: { type: String, enum: codingLanguages },
    code: { type: String, maxlength: 12000 }, savedAt: Date,
    execution: {
      status: String, passed: Number, total: Number, ranAt: Date,
      results: [{ input: String, expectedOutput: String, actualOutput: String, passed: Boolean, status: String, error: String }],
    },
  }],
}, { timestamps: true });
attemptSchema.index({ assessmentId: 1, studentId: 1 }, { unique: true });
const submissionSchema = new mongoose.Schema({
  assessmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assessment', required: true, index: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  attemptId: { type: mongoose.Schema.Types.ObjectId, ref: 'Attempt', required: true, unique: true },
  answers: [{
    questionId: mongoose.Schema.Types.ObjectId, value: String, language: { type: String, enum: codingLanguages }, code: { type: String, maxlength: 12000 },
    execution: { status: String, passed: Number, total: Number, ranAt: Date, results: [{ input: String, expectedOutput: String, actualOutput: String, passed: Boolean, status: String, error: String }] },
  }],
  autoScore: { type: Number, default: 0 }, manualScore: { type: Number, default: 0 },
  totalPoints: { type: Number, required: true },
  evaluationStatus: { type: String, enum: ['auto_scored', 'needs_review', 'evaluated'], default: 'auto_scored' },
  feedback: { type: String, trim: true, maxlength: 2000, default: '' }, submittedAt: { type: Date, default: Date.now },
}, { timestamps: true });
submissionSchema.index({ assessmentId: 1, studentId: 1 });
const updateSchema = new mongoose.Schema({
  title: { type: String, trim: true, required: true, maxlength: 160 },
  category: { type: String, enum: ['test', 'event', 'competition', 'hiring', 'announcement'], default: 'announcement', index: true },
  content: { type: String, trim: true, required: true, maxlength: 3000 },
  imageUrl: { type: String, maxlength: 1500000, default: '' },
  actionLink: { type: String, trim: true, maxlength: 500, default: '' },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
}, { timestamps: true });
const User = mongoose.model('User', userSchema);
const Assessment = mongoose.model('Assessment', assessmentSchema);
const Attempt = mongoose.model('Attempt', attemptSchema);
const Submission = mongoose.model('Submission', submissionSchema);
const UpdatePost = mongoose.model('UpdatePost', updateSchema);

const fail = (res, status, message) => res.status(status).json({ message });
const safeUser = (user) => ({ id: user._id, name: user.name, email: user.email, role: user.role });
const signToken = (user) => jwt.sign({ sub: user._id.toString(), role: user.role }, process.env.JWT_SECRET, { expiresIn: '8h', issuer: 'campus-hub' });
const validate = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) return fail(res, 400, result.error.issues[0]?.message || 'Invalid request');
  req[source] = result.data; next();
};
const requireDatabase = (_req, res, next) => mongoose.connection.readyState === 1 ? next() : fail(res, 503, 'Database is not connected. Configure MONGODB_URI.');
const requireAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
    if (!token) return fail(res, 401, 'Authentication required');
    const payload = jwt.verify(token, process.env.JWT_SECRET, { issuer: 'campus-hub' });
    const user = await User.findById(payload.sub);
    if (!user || user.status !== 'active') return fail(res, 401, 'Your account is unavailable');
    req.user = user; next();
  } catch { return fail(res, 401, 'Invalid or expired session'); }
};
const allow = (...roles) => (req, res, next) => roles.includes(req.user.role) ? next() : fail(res, 403, 'You do not have permission for this action');
const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid identifier');
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 15, standardHeaders: 'draft-8', legacyHeaders: false, message: { message: 'Too many sign-in attempts. Try again later.' } });
const executionLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-8', legacyHeaders: false, message: { message: 'Too many code runs. Please wait before trying again.' } });
const loginSchema = z.object({ email: z.string().email().max(160).transform(v => v.toLowerCase()), password: z.string().min(8).max(200) });
const registerSchema = loginSchema.extend({ name: z.string().trim().min(2).max(80), role: z.enum(['student', 'faculty']) });
const testCaseInput = z.object({ input: z.string().max(4000).default(''), expectedOutput: z.string().max(4000).default('') });
const questionInput = z.object({ type: z.enum(['mcq', 'coding', 'short']), prompt: z.string().trim().min(3).max(1500), options: z.array(z.object({ text: z.string().trim().min(1).max(400), isCorrect: z.boolean() })).max(8).default([]), starterCode: z.string().max(8000).optional().default(''), starterCodes: z.record(z.enum(codingLanguages), z.string().max(8000)).optional().default({}), languages: z.array(z.enum(codingLanguages)).min(1).max(codingLanguages.length).default(codingLanguages), executionMode: z.enum(['function', 'program']).default('program'), functionName: z.string().trim().regex(/^[A-Za-z_][A-Za-z0-9_]*$/, 'Function name is invalid').max(60).default('solve'), testCases: z.array(testCaseInput).max(10).default([]), points: z.coerce.number().int().min(1).max(100).default(1) }).superRefine((q, ctx) => { if (q.type === 'mcq' && (q.options.length < 2 || q.options.filter(o => o.isCorrect).length !== 1)) ctx.addIssue({ code: 'custom', message: 'An MCQ needs at least two options and exactly one correct answer' }); if (q.type !== 'coding' && q.testCases.length) ctx.addIssue({ code: 'custom', message: 'Test cases are only available for coding questions' }); if (q.type === 'coding' && !q.testCases.length) ctx.addIssue({ code: 'custom', message: 'A coding question needs at least one compiler test case' }); if (q.executionMode === 'function' && !['javascript', 'python'].every(language => !q.languages.includes(language) || q.starterCodes?.[language] !== undefined)) ctx.addIssue({ code: 'custom', message: 'Function-mode code needs a starter template for each selected JavaScript or Python language' }); });
const assessmentInput = z.object({ title: z.string().trim().min(3).max(140), description: z.string().trim().max(1000).default(''), durationMinutes: z.coerce.number().int().min(1).max(480), status: z.enum(['draft', 'published']).default('draft'), questions: z.array(questionInput).min(1).max(80), availableFrom: z.string().datetime().optional(), availableUntil: z.string().datetime().optional() }).superRefine((data, ctx) => { if (data.availableFrom && data.availableUntil && new Date(data.availableUntil) <= new Date(data.availableFrom)) ctx.addIssue({ code: 'custom', message: 'End time must be after start time' }); });
const passwordInput = z.object({ currentPassword: z.string().min(8).max(200), newPassword: z.string().min(8).max(200) });
const updatePostInput = z.object({
  title: z.string().trim().min(3).max(160),
  category: z.enum(['test', 'event', 'competition', 'hiring', 'announcement']).default('announcement'),
  content: z.string().trim().min(3).max(3000),
  imageUrl: z.string().max(1500000).optional().default('').refine(v => !v || /^https?:\/\//i.test(v) || /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(v), 'Image must be an http(s) URL or PNG/JPEG/WEBP/GIF image'),
  actionLink: z.string().trim().max(500).optional().default('').refine(v => !v || /^https?:\/\//i.test(v), 'Action link must start with http:// or https://'),
});

const normaliseOutput = (value = '') => value.replace(/\r\n/g, '\n').trim();
const functionDriver = ({ language, sourceCode, functionName }) => {
  if (language === 'javascript') return `${sourceCode}\n\nconst fs = require('fs');\nconst raw = fs.readFileSync(0, 'utf8').trim();\nconst input = raw ? JSON.parse(raw) : null;\nPromise.resolve(${functionName}(input)).then(result => process.stdout.write(JSON.stringify(result))).catch(error => { console.error(error.stack || error); process.exit(1); });`;
  if (language === 'python') return `${sourceCode}\n\nimport sys, json\n_raw = sys.stdin.read().strip()\n_input = json.loads(_raw) if _raw else None\nprint(json.dumps(${functionName}(_input)))`;
  return sourceCode;
};
async function runWithJudge0({ language, code, testCases }) {
  if (!process.env.JUDGE0_API_URL || !process.env.JUDGE0_API_KEY) throw new Error('Code execution is not configured. Add Judge0 credentials to the API service.');
  if (!testCases.length) throw new Error('This coding question has no test cases configured.');
  const endpoint = process.env.JUDGE0_API_URL.replace(/\/$/, '') + '/submissions?base64_encoded=false&wait=true';
  const headers = { 'content-type': 'application/json', 'x-rapidapi-key': process.env.JUDGE0_API_KEY };
  if (process.env.JUDGE0_API_HOST) headers['x-rapidapi-host'] = process.env.JUDGE0_API_HOST;
  const results = await Promise.all(testCases.map(async testCase => {
    const response = await fetch(endpoint, { method: 'POST', headers, body: JSON.stringify({ source_code: code, language_id: judgeLanguageIds[language], stdin: testCase.input }), signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error('Code execution provider could not run this submission.');
    const result = await response.json(); const actualOutput = result.stdout || '';
    const hasExpectedOutput = testCase.expectedOutput !== null && testCase.expectedOutput !== undefined;
    const passed = result.status?.id === 3 && (!hasExpectedOutput || normaliseOutput(actualOutput) === normaliseOutput(testCase.expectedOutput));
    return { input: testCase.input, expectedOutput: testCase.expectedOutput, actualOutput, passed, status: result.status?.description || 'Unknown', error: result.compile_output || result.stderr || '' };
  }));
  return { status: 'completed', passed: results.filter(result => result.passed).length, total: results.length, ranAt: new Date(), results };
}

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'unavailable',
  });
});
app.post('/api/auth/register', authLimiter, requireDatabase, validate(registerSchema), async (req, res, next) => {
  try { if (await User.exists({ email: req.body.email })) return fail(res, 409, 'An account with this email already exists'); const user = await User.create({ ...req.body, passwordHash: await bcrypt.hash(req.body.password, 12) }); res.status(201).json({ user: safeUser(user), token: signToken(user) }); } catch (error) { next(error); }
});
app.post('/api/auth/login', authLimiter, requireDatabase, validate(loginSchema), async (req, res, next) => {
  try { const user = await User.findOne({ email: req.body.email }).select('+passwordHash'); if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) return fail(res, 401, 'Invalid email or password'); if (user.status !== 'active') return fail(res, 403, 'This account has been suspended'); res.json({ user: safeUser(user), token: signToken(user) }); } catch (error) { next(error); }
});
app.patch('/api/auth/password', requireDatabase, requireAuth, validate(passwordInput), async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('+passwordHash');
    if (!user || !(await bcrypt.compare(req.body.currentPassword, user.passwordHash))) return fail(res, 400, 'Current password is incorrect');
    user.passwordHash = await bcrypt.hash(req.body.newPassword, 12);
    await user.save();
    res.json({ message: 'Password updated successfully' });
  } catch (error) { next(error); }
});
app.get('/api/faculty', requireDatabase, requireAuth, async (_req, res, next) => {
  try { res.json(await User.find({ role: 'faculty', status: 'active' }).select('name email role').sort({ name: 1 }).lean()); } catch (error) { next(error); }
});
app.get('/api/assessments', requireDatabase, requireAuth, async (req, res, next) => {
  try { const page = Math.max(1, Number(req.query.page) || 1); const limit = Math.min(30, Math.max(1, Number(req.query.limit) || 12)); const filter = req.user.role === 'faculty' ? { instructorId: req.user._id } : { status: 'published' }; const [items, total] = await Promise.all([Assessment.find(filter).select('title description durationMinutes status questions availableFrom availableUntil createdAt').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(), Assessment.countDocuments(filter)]); res.json({ items: items.map(item => ({ ...item, questionCount: item.questions.length, questions: req.user.role === 'faculty' ? item.questions : undefined })), page, total, pages: Math.ceil(total / limit) }); } catch (error) { next(error); }
});
app.post('/api/assessments', requireDatabase, requireAuth, allow('faculty'), validate(assessmentInput), async (req, res, next) => { try { res.status(201).json(await Assessment.create({ ...req.body, instructorId: req.user._id })); } catch (error) { next(error); } });
app.put('/api/assessments/:id', requireDatabase, requireAuth, allow('faculty'), validate(z.object({ id: objectId }), 'params'), validate(assessmentInput), async (req, res, next) => {
  try {
    const existing = await Assessment.findOne({ _id: req.params.id, instructorId: req.user._id });
    if (!existing) return fail(res, 404, 'Assessment not found');
    if (existing.status !== 'draft') return fail(res, 409, 'Only draft assessments can be edited');
    existing.title = req.body.title;
    existing.description = req.body.description;
    existing.durationMinutes = req.body.durationMinutes;
    existing.availableUntil = req.body.availableUntil ? new Date(req.body.availableUntil) : undefined;
    existing.questions = req.body.questions;
    existing.status = req.body.status;
    await existing.save();
    res.json(existing);
  } catch (error) { next(error); }
});
app.patch('/api/assessments/:id/publish', requireDatabase, requireAuth, allow('faculty'), validate(z.object({ id: objectId }), 'params'), async (req, res, next) => { try { const assessment = await Assessment.findOneAndUpdate({ _id: req.params.id, instructorId: req.user._id }, { status: 'published' }, { new: true }); return assessment ? res.json(assessment) : fail(res, 404, 'Assessment not found'); } catch (error) { next(error); } });
app.post('/api/assessments/:id/attempt', requireDatabase, requireAuth, allow('student'), validate(z.object({ id: objectId }), 'params'), async (req, res, next) => {
  try { const assessment = await Assessment.findOne({ _id: req.params.id, status: 'published' }); if (!assessment) return fail(res, 404, 'Assessment is unavailable'); const now = new Date(); if ((assessment.availableFrom && assessment.availableFrom > now) || (assessment.availableUntil && assessment.availableUntil < now)) return fail(res, 403, 'Assessment is outside its available window'); const attempt = await Attempt.findOneAndUpdate({ assessmentId: assessment._id, studentId: req.user._id }, { $setOnInsert: { expiresAt: new Date(now.getTime() + assessment.durationMinutes * 60000) } }, { new: true, upsert: true }); if (attempt.status !== 'in_progress' || attempt.expiresAt < now) return fail(res, 409, 'This attempt is no longer active'); const questions = assessment.questions.map(({ _id, type, prompt, options, starterCode, starterCodes, languages, points }) => ({ _id, type, prompt, options: type === 'mcq' ? options.map(({ _id: optionId, text }) => ({ _id: optionId, text })) : [], starterCode, starterCodes, languages: type === 'coding' ? languages : [], points })); res.json({ attempt, assessment: { _id: assessment._id, title: assessment.title, durationMinutes: assessment.durationMinutes, questions } }); } catch (error) { next(error); }
});
const answerInput = z.object({ questionId: objectId, value: z.string().max(12000).optional(), language: z.enum(codingLanguages).optional(), code: z.string().max(12000).optional() });
app.patch('/api/attempts/:id/answers', requireDatabase, requireAuth, allow('student'), validate(z.object({ id: objectId }), 'params'), validate(answerInput), async (req, res, next) => {
  try { const attempt = await Attempt.findOne({ _id: req.params.id, studentId: req.user._id, status: 'in_progress' }); if (!attempt || attempt.expiresAt < new Date()) return fail(res, 409, 'Attempt is not active'); const assessment = await Assessment.findOne({ _id: attempt.assessmentId, 'questions._id': req.body.questionId }); const question = assessment?.questions.id(req.body.questionId); const allowedLanguages = question?.languages?.length ? question.languages : codingLanguages; if (!question) return fail(res, 400, 'Question is invalid'); if (question.type === 'coding' && (!req.body.language || !allowedLanguages.includes(req.body.language))) return fail(res, 400, 'Choose one of the languages allowed for this question'); const index = attempt.answers.findIndex(a => a.questionId.toString() === req.body.questionId); const previous = index >= 0 ? attempt.answers[index].toObject() : {}; const answer = { ...previous, questionId: req.body.questionId, value: question.type === 'coding' ? (req.body.code || '') : (req.body.value || ''), language: question.type === 'coding' ? req.body.language : undefined, code: question.type === 'coding' ? (req.body.code || '') : undefined, savedAt: new Date() }; if (index >= 0) attempt.answers[index] = answer; else attempt.answers.push(answer); await attempt.save(); res.json({ savedAt: answer.savedAt }); } catch (error) { next(error); }
});
app.post('/api/attempts/:id/run', executionLimiter, requireDatabase, requireAuth, allow('student'), validate(z.object({ id: objectId }), 'params'), validate(z.object({ questionId: objectId, language: z.enum(codingLanguages), code: z.string().min(1).max(12000), testInput: z.string().max(4000).optional() })), async (req, res, next) => {
  try {
    const attempt = await Attempt.findOne({ _id: req.params.id, studentId: req.user._id, status: 'in_progress' });
    if (!attempt || attempt.expiresAt < new Date()) return fail(res, 409, 'Attempt is not active');
    const assessment = await Assessment.findOne({ _id: attempt.assessmentId, 'questions._id': req.body.questionId });
    const question = assessment?.questions.id(req.body.questionId);
    const allowedLanguages = question?.languages?.length ? question.languages : codingLanguages;
    if (!question || question.type !== 'coding') return fail(res, 400, 'Coding question is invalid');
    if (!allowedLanguages.includes(req.body.language)) return fail(res, 400, 'This language is not allowed for the question');
    if (question.executionMode === 'function' && !['javascript', 'python'].includes(req.body.language)) return fail(res, 400, 'Function runner currently supports JavaScript and Python. Use program mode for Java or C++.');
    const executableCode = question.executionMode === 'function' ? functionDriver({ language: req.body.language, sourceCode: req.body.code, functionName: question.functionName || 'solve' }) : req.body.code;
    const testCases = req.body.testInput === undefined ? question.testCases || [] : [{ input: req.body.testInput, expectedOutput: null }];
    const execution = await runWithJudge0({ language: req.body.language, code: executableCode, testCases });
    if (req.body.testInput === undefined) {
      const index = attempt.answers.findIndex(answer => answer.questionId.toString() === req.body.questionId);
      const answer = { questionId: req.body.questionId, value: req.body.code, language: req.body.language, code: req.body.code, execution, savedAt: new Date() };
      if (index >= 0) attempt.answers[index] = answer; else attempt.answers.push(answer);
      await attempt.save();
    }
    res.json({ execution });
  } catch (error) { if (error.name === 'TimeoutError') return fail(res, 504, 'Code execution timed out'); if (error.message.includes('execution')) return fail(res, 503, error.message); next(error); }
});
app.post('/api/attempts/:id/submit', requireDatabase, requireAuth, allow('student'), validate(z.object({ id: objectId }), 'params'), async (req, res, next) => {
  try { const attempt = await Attempt.findOne({ _id: req.params.id, studentId: req.user._id, status: 'in_progress' }); if (!attempt) return fail(res, 409, 'Attempt is already closed'); const assessment = await Assessment.findById(attempt.assessmentId); if (!assessment) return fail(res, 404, 'Assessment not found'); const answers = new Map(attempt.answers.map(a => [a.questionId.toString(), a.value])); const autoScore = assessment.questions.reduce((sum, q) => q.type === 'mcq' && q.options.find(o => o.isCorrect)?._id.toString() === answers.get(q._id.toString()) ? sum + q.points : sum, 0); const totalPoints = assessment.questions.reduce((sum, q) => sum + q.points, 0); const needsReview = assessment.questions.some(q => q.type !== 'mcq' && answers.get(q._id.toString())?.trim()); const submission = await Submission.create({ assessmentId: assessment._id, studentId: req.user._id, attemptId: attempt._id, answers: attempt.answers, autoScore, totalPoints, evaluationStatus: needsReview ? 'needs_review' : 'auto_scored' }); attempt.status = 'submitted'; await attempt.save(); res.status(201).json({ submission }); } catch (error) { next(error); }
});
app.get('/api/submissions/me', requireDatabase, requireAuth, allow('student'), async (req, res, next) => { try { res.json(await Submission.find({ studentId: req.user._id }).populate('assessmentId', 'title').sort({ submittedAt: -1 }).lean()); } catch (error) { next(error); } });
app.get('/api/assessments/:id/submissions', requireDatabase, requireAuth, allow('faculty'), validate(z.object({ id: objectId }), 'params'), async (req, res, next) => { try { if (!(await Assessment.exists({ _id: req.params.id, instructorId: req.user._id }))) return fail(res, 404, 'Assessment not found'); res.json(await Submission.find({ assessmentId: req.params.id }).populate('studentId', 'name email').populate('assessmentId', 'title questions').sort({ submittedAt: -1 }).lean()); } catch (error) { next(error); } });
app.patch('/api/submissions/:id/evaluate', requireDatabase, requireAuth, allow('faculty'), validate(z.object({ id: objectId }), 'params'), validate(z.object({ manualScore: z.coerce.number().min(0).max(10000), feedback: z.string().trim().max(2000).default('') })), async (req, res, next) => { try { const submission = await Submission.findById(req.params.id).populate('assessmentId', 'instructorId'); if (!submission || submission.assessmentId.instructorId.toString() !== req.user._id.toString()) return fail(res, 404, 'Submission not found'); submission.manualScore = req.body.manualScore; submission.feedback = req.body.feedback; submission.evaluationStatus = 'evaluated'; await submission.save(); res.json(submission); } catch (error) { next(error); } });
app.get('/api/updates', requireDatabase, requireAuth, async (_req, res, next) => {
  try { res.json(await UpdatePost.find().populate('authorId', 'name email role').sort({ createdAt: -1 }).limit(50).lean()); } catch (error) { next(error); }
});
app.post('/api/updates', requireDatabase, requireAuth, allow('faculty'), validate(updatePostInput), async (req, res, next) => {
  try {
    const post = await UpdatePost.create({ ...req.body, authorId: req.user._id });
    await post.populate('authorId', 'name email role');
    res.status(201).json(post);
  } catch (error) { next(error); }
});
app.delete('/api/updates/:id', requireDatabase, requireAuth, allow('faculty'), validate(z.object({ id: objectId }), 'params'), async (req, res, next) => {
  try {
    const deleted = await UpdatePost.findOneAndDelete({ _id: req.params.id, authorId: req.user._id });
    return deleted ? res.json({ deleted: true }) : fail(res, 404, 'Update post not found');
  } catch (error) { next(error); }
});
app.use((error, _req, res, _next) => { console.error(error); if (error?.code === 11000) return fail(res, 409, 'This record already exists'); return fail(res, 500, process.env.NODE_ENV === 'production' ? 'Something went wrong' : (error.message || 'Something went wrong')); });
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) console.warn('JWT_SECRET must be set to a strong value before authentication can be used.');
if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
      console.log('MongoDB connected');
    })
    .catch(error => {
      console.error('MongoDB connection error:', error);
    });
}
app.listen(port, () => console.log(`Campus Hub API is running at http://localhost:${port}`));

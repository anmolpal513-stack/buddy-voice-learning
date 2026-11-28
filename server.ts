import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  evaluateAnswer,
  explainLesson,
  generateQuiz,
  generateSessionReport,
} from './server/aiLearningEngine.ts';
import {
  askBuddyQuestion,
  extractChapterStructure,
  generateBuddyGreeting,
  getServerAiStatus,
} from './server/geminiService.ts';
import {
  extractSessionIdFromHeader,
  markSessionQuotaExhausted,
} from './server/geminiClient.ts';
import {
  createRateLimiter,
  StructuredOutputValidationError,
} from './server/learningGuards.ts';
import { evaluateSpokenAnswerSemanticallyLocally } from './server/spokenAnswerEvaluator.ts';
import {
  AnswerEvaluateRequestSchema,
  BuddyAskRequestSchema,
  BuddyGreetRequestSchema,
  LessonExplainRequestSchema,
  QuizGenerateRequestSchema,
  SessionReportRequestSchema,
} from './server/learningSchemas.ts';
import { CHAPTER_LIST, findChapterById } from './src/data/chapters.ts';
import { validateChapterTextInput } from './src/services/chapterExtractor.ts';
import { validateBuddyQuestion } from './src/services/demoResponder.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

function formatAiEndpointError(error: unknown): { status: number; message: string } {
  if (error instanceof StructuredOutputValidationError) {
    return {
      status: 502,
      message:
        'Buddy received an unexpected response format even after retrying. Please try again.',
    };
  }

  const raw = error instanceof Error ? error.message : String(error);
  const lower = raw.toLowerCase();

  if (lower.includes('429') || lower.includes('resource_exhausted')) {
    return {
      status: 429,
      message: 'The AI service is temporarily rate-limited. Please wait a moment and try again.',
    };
  }
  if (lower.includes('503') || lower.includes('unavailable') || lower.includes('timed out')) {
    return {
      status: 503,
      message: 'The AI service is temporarily busy. Please try again in a few seconds.',
    };
  }
  if (lower.includes('403') || lower.includes('api_key_invalid') || lower.includes('permission_denied')) {
    return {
      status: 502,
      message: 'The server AI key could not be verified. Please check the server configuration.',
    };
  }
  return {
    status: 502,
    message: 'Buddy could not complete that AI learning request right now. Please try again.',
  };
}

function formatZodIssues(issues: Array<{ path: PropertyKey[]; message: string }>): string {
  return issues
    .slice(0, 3)
    .map((issue) => `${issue.path.map(String).join('.') || 'request'}: ${issue.message}`)
    .join('; ');
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // If the browser session already switched to demo mode after a 429, keep it in demo mode
  app.use('/api', (req, _res, next) => {
    if (req.headers['x-learnplay-demo-mode'] === '1') {
      const sessionId = extractSessionIdFromHeader(req.headers['x-learnplay-session-id']);
      markSessionQuotaExhausted(sessionId);
    }
    next();
  });

  const healthLimiter = createRateLimiter({
    windowMs: 60_000,
    maxRequests: 120,
    keyPrefix: 'health',
  });

  const aiLimiter = createRateLimiter({
    windowMs: 60_000,
    maxRequests: process.env.NODE_ENV === 'production' ? 30 : 90,
    keyPrefix: 'ai',
  });

  const chapterJsonParser = express.json({ limit: '128kb' });
  const mediumJsonParser = express.json({ limit: '64kb' });
  const answerJsonParser = express.json({ limit: '32kb' });

  // -------------------------------------------------------------------------
  // Health & Status Endpoints
  // -------------------------------------------------------------------------
  app.get('/api/health', healthLimiter.middleware, (req, res) => {
    const sessionId = extractSessionIdFromHeader(req.headers['x-learnplay-session-id']);
    const status = getServerAiStatus(sessionId);
    res.json({
      ok: true,
      status: 'healthy',
      appName: status.appName,
      mode: status.mode,
      model: status.model,
      ...(status.quotaFallback
        ? { quotaFallback: true, demoNotice: status.demoNotice }
        : {}),
      timestamp: new Date().toISOString(),
      endpoints: [
        'GET /api/health',
        'POST /api/lesson/explain',
        'POST /api/quiz/generate',
        'POST /api/answers/evaluate',
        'POST /api/session/report',
      ],
    });
  });

  app.get('/api/status', healthLimiter.middleware, (req, res) => {
    const sessionId = extractSessionIdFromHeader(req.headers['x-learnplay-session-id']);
    res.json(getServerAiStatus(sessionId));
  });

  // -------------------------------------------------------------------------
  // AI Learning Engine Endpoints (Zod-validated, Grounded, Rate-Limited)
  // -------------------------------------------------------------------------
  app.post(
    '/api/lesson/explain',
    aiLimiter.middleware,
    chapterJsonParser,
    async (req, res) => {
      const parsed = LessonExplainRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: `Invalid lesson explanation request: ${formatZodIssues(parsed.error.issues)}`,
        });
        return;
      }

      const sessionId = extractSessionIdFromHeader(req.headers['x-learnplay-session-id']);
      try {
        const result = await explainLesson(parsed.data, { sessionId });
        res.json(result);
      } catch (error) {
        const formatted = formatAiEndpointError(error);
        res.status(formatted.status).json({ error: formatted.message });
      }
    },
  );

  app.post(
    '/api/quiz/generate',
    aiLimiter.middleware,
    chapterJsonParser,
    async (req, res) => {
      const parsed = QuizGenerateRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: `Invalid quiz generation request: ${formatZodIssues(parsed.error.issues)}`,
        });
        return;
      }

      const sessionId = extractSessionIdFromHeader(req.headers['x-learnplay-session-id']);
      try {
        const result = await generateQuiz(parsed.data, { sessionId });
        res.json(result);
      } catch (error) {
        const formatted = formatAiEndpointError(error);
        res.status(formatted.status).json({ error: formatted.message });
      }
    },
  );

  app.post(
    '/api/answers/evaluate',
    aiLimiter.middleware,
    answerJsonParser,
    async (req, res) => {
      const parsed = AnswerEvaluateRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: `Invalid answer evaluation request: ${formatZodIssues(parsed.error.issues)}`,
        });
        return;
      }

      const sessionId = extractSessionIdFromHeader(req.headers['x-learnplay-session-id']);
      try {
        const result = await evaluateAnswer(parsed.data, { sessionId });
        res.json(result);
      } catch (error) {
        const formatted = formatAiEndpointError(error);
        res.status(formatted.status).json({ error: formatted.message });
      }
    },
  );

  // Dev-only local semantic evaluator endpoint (never mounted in production)
  if (process.env.NODE_ENV !== 'production') {
    app.post(
      '/api/dev/evaluate-spoken-local',
      aiLimiter.middleware,
      answerJsonParser,
      (req, res) => {
        const parsed = AnswerEvaluateRequestSchema.safeParse(req.body);
        if (!parsed.success || parsed.data.questionType !== 'spoken') {
          res.status(400).json({
            error: 'Invalid spoken answer evaluation payload for local dev tester.',
          });
          return;
        }
        const status = getServerAiStatus();
        const result = evaluateSpokenAnswerSemanticallyLocally(
          parsed.data,
          'local-semantic-evaluator',
          status.mode,
        );
        res.json(result);
      },
    );
  }

  app.post(
    '/api/session/report',
    aiLimiter.middleware,
    mediumJsonParser,
    async (req, res) => {
      const parsed = SessionReportRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: `Invalid session report request: ${formatZodIssues(parsed.error.issues)}`,
        });
        return;
      }

      const sessionId = extractSessionIdFromHeader(req.headers['x-learnplay-session-id']);
      try {
        const result = await generateSessionReport(parsed.data, { sessionId });
        res.json(result);
      } catch (error) {
        const formatted = formatAiEndpointError(error);
        res.status(formatted.status).json({ error: formatted.message });
      }
    },
  );

  // -------------------------------------------------------------------------
  // Chapter Upload Extraction & Companion Endpoints
  // -------------------------------------------------------------------------
  app.post(
    '/api/chapters/extract',
    aiLimiter.middleware,
    chapterJsonParser,
    async (req, res) => {
      const validation = validateChapterTextInput(req.body?.text);
      if (!validation.ok || !validation.cleaned) {
        res.status(400).json({ error: validation.error ?? 'Invalid chapter text.' });
        return;
      }

      const rawFileName =
        typeof req.body?.fileName === 'string'
          ? req.body.fileName.trim().slice(0, 120)
          : undefined;

      const sessionId = extractSessionIdFromHeader(req.headers['x-learnplay-session-id']);
      try {
        const draft = await extractChapterStructure(validation.cleaned, rawFileName, sessionId);
        res.json(draft);
      } catch (error) {
        const formatted = formatAiEndpointError(error);
        res.status(formatted.status).json({ error: formatted.message });
      }
    },
  );

  app.get('/api/chapters', healthLimiter.middleware, (_req, res) => {
    const summaries = CHAPTER_LIST.map((chapter) => ({
      id: chapter.id,
      title: chapter.title,
      subtitle: chapter.subtitle,
      subject: chapter.subject,
      ageRange: chapter.ageRange,
      durationMinutes: chapter.durationMinutes,
      introSummary: chapter.introSummary,
      stepCount: chapter.steps.length,
    }));
    res.json({ chapters: summaries });
  });

  app.get('/api/chapters/:id', healthLimiter.middleware, (req, res) => {
    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    const chapter = findChapterById(id);
    if (!chapter) {
      res.status(404).json({ error: 'Chapter not found.' });
      return;
    }
    res.json({ chapter });
  });

  app.post('/api/buddy/greet', aiLimiter.middleware, mediumJsonParser, async (req, res) => {
    const parsed = BuddyGreetRequestSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({
        error: `Invalid greeting request: ${formatZodIssues(parsed.error.issues)}`,
      });
      return;
    }

    const sessionId = extractSessionIdFromHeader(req.headers['x-learnplay-session-id']);
    try {
      const greeting = await generateBuddyGreeting(parsed.data, { sessionId });
      res.json(greeting);
    } catch (error) {
      const formatted = formatAiEndpointError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/buddy/ask', aiLimiter.middleware, chapterJsonParser, async (req, res) => {
    const parsed = BuddyAskRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: `Invalid question request: ${formatZodIssues(parsed.error.issues)}`,
      });
      return;
    }

    const validation = validateBuddyQuestion(parsed.data.question);
    if (!validation.ok || !validation.sanitized) {
      res.status(400).json({ error: validation.error ?? 'Invalid question.' });
      return;
    }

    const sessionId = extractSessionIdFromHeader(req.headers['x-learnplay-session-id']);
    try {
      const answer = await askBuddyQuestion(
        {
          ...parsed.data,
          question: validation.sanitized,
        },
        { sessionId },
      );
      res.json(answer);
    } catch (error) {
      const formatted = formatAiEndpointError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Clean JSON error handler for oversized payloads or malformed JSON bodies
  app.use(
    (
      err: Error & { status?: number; type?: string },
      req: Request,
      res: Response,
      next: NextFunction,
    ) => {
      if (!req.path.startsWith('/api/')) {
        next(err);
        return;
      }
      if (err.type === 'entity.too.large' || err.status === 413) {
        res.status(413).json({
          error: 'That request is too large. Please keep chapter text under the size limit.',
        });
        return;
      }
      if (err.type === 'entity.parse.failed' || err.status === 400) {
        res.status(400).json({
          error: 'Invalid JSON body sent to the server.',
        });
        return;
      }
      res.status(500).json({
        error: 'Something went wrong on the server. Please try again.',
      });
    },
  );

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    const status = getServerAiStatus();
    console.log(
      `LearnPlay AI server running at http://localhost:${PORT} (mode: ${status.mode}, model: ${status.model})`,
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start LearnPlay AI server:', err);
  process.exit(1);
});

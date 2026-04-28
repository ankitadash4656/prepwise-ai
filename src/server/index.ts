import express, { Request, Response, NextFunction } from 'express';
import 'dotenv/config';
import cors from 'cors';
import { body, validationResult } from 'express-validator';
import adminPrepRoutes from './routes/adminPrep.js';
import { connectDB } from './config/db.js';

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Admin Prep Routes
app.use('/api/admin', adminPrepRoutes);

// Types
interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  avatarUrl?: string;
}

interface InterviewBreakdown {
  title: string;
  score: string;
  bullets: string[];
}

interface InterviewReport {
  id: string;
  role: string;
  type: string;
  score: number;
  createdAt: string;
  verdict: string;
  overallImpression: string;
  breakdown: InterviewBreakdown[];
}

interface Template {
  _id: string;
  title: string;
  description: string;
  role: string;
  type: string;
  icon: string;
}

// In-memory storage
let users: User[] = [
  {
    id: 'u1',
    name: 'Ankit',
    email: 'ankitadash4656@gmail.com',
    password: '22bcsj43',
    avatarUrl: '/src/assets/profile_img/f1.jpg',
  },
];

let interviews: InterviewReport[] = [
  {
    id: 'r1',
    role: 'Frontend Developer',
    type: 'Technical',
    score: 12,
    createdAt: new Date().toISOString(),
    verdict: 'Not Recommended',
    overallImpression: 'Your responses showed intent but lacked structured examples and strong role-specific impact.',
    breakdown: [
      {
        title: 'Communication Skills',
        score: '5/20',
        bullets: ['Responses lacked structure.', 'Examples were limited.'],
      },
      {
        title: 'Technical Depth',
        score: '4/20',
        bullets: ['Concepts were partially correct.', 'More practical examples needed.'],
      },
    ],
  },
];

const templates: Template[] = [
  {
    _id: 't1',
    title: 'Software Engineer',
    description: 'General software engineering interview covering data structures, algorithms, and system design.',
    role: 'Software Engineer',
    type: 'Technical',
    icon: '💻',
  },
  {
    _id: 't2',
    title: 'Product Manager',
    description: 'Focuses on product sense, strategy, and execution for PM roles.',
    role: 'Product Manager',
    type: 'Behavioral',
    icon: '📊',
  },
  {
    _id: 't3',
    title: 'Frontend Developer',
    description: 'Deep dive into React, CSS, and modern web technologies.',
    role: 'Frontend Developer',
    type: 'Technical',
    icon: '🎨',
  },
];

let performance: number[] = [30, 45, 20, 58, 35, 48, 62];

// Helper for validation errors
const validate = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

function createToken(user: User) {
  return `prepwise-token-${user.id}`;
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'PrepWise API', timestamp: new Date().toISOString() });
});

// Auth Routes
app.post('/api/auth/login', 
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
  validate,
  (req: Request, res: Response) => {
    const { email, password } = req.body;
    const user = users.find((item) => item.email === email && item.password === password);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    return res.json({
      token: createToken(user),
      user: { id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl },
    });
  }
);

app.post('/api/auth/signup',
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('name').notEmpty(),
  validate,
  (req: Request, res: Response) => {
    const { email, password, name } = req.body;
    const exists = users.some((item) => item.email === email);
    if (exists) {
      return res.status(409).json({ message: 'Email already exists' });
    }
    const user: User = { id: `u${users.length + 1}`, name: name || 'PrepWise User', email, password };
    users.push(user);
    return res.status(201).json({
      token: createToken(user),
      user: { id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl },
    });
  }
);

app.post('/api/auth/google', (req: Request, res: Response) => {
  const googleEmail = req.body?.email || 'google.user@prepwise.dev';
  const googleName = req.body?.name || 'Google User';
  let user = users.find((item) => item.email === googleEmail);

  if (!user) {
    user = {
      id: `u${users.length + 1}`,
      name: googleName,
      email: googleEmail,
      password: 'google-oauth',
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=500&q=80',
    };
    users.push(user);
  }

  return res.json({
    token: createToken(user),
    user: { id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl },
  });
});

// Interview Routes
app.post('/api/interviews/complete', (req: Request, res: Response) => {
  const { role = 'Frontend Developer', type = 'Technical' } = req.body;
  const score = Math.max(5, Math.floor(Math.random() * 70));
  const report: InterviewReport = {
    id: `r${interviews.length + 1}`,
    role,
    type,
    score,
    createdAt: new Date().toISOString(),
    verdict: score >= 60 ? 'Recommended' : 'Not Recommended',
    overallImpression:
      score >= 60
        ? 'Strong answers and good communication. Continue refining with quantified examples.'
        : 'Responses need stronger structure, confidence, and technical specificity.',
    breakdown: [
      {
        title: 'Communication',
        score: `${Math.min(20, Math.floor(score / 3))}/20`,
        bullets: ['Use STAR format.', 'Keep answers focused and concise.'],
      },
      {
        title: 'Technical',
        score: `${Math.min(20, Math.floor(score / 3))}/20`,
        bullets: ['Add more real project depth.', 'Explain trade-offs clearly.'],
      },
    ],
  };
  interviews.unshift(report);
  performance.push(score);
  if (performance.length > 10) performance.shift();
  return res.status(201).json(report);
});

app.get('/api/interviews/summary', (_req: Request, res: Response) => {
  const total = interviews.length;
  const avg = total ? Math.round(interviews.reduce((sum, i) => sum + i.score, 0) / total) : 0;
  const last = total ? interviews[0].score : 0;
  const recent = interviews.slice(0, 5).map((item) => ({
    id: item.id,
    role: item.role,
    type: item.type,
    score: `${item.score}/100`,
  }));

  res.json({
    stats: {
      totalInterviews: total,
      avgScore: `${avg}/100`,
      lastScore: `${last}/100`,
      activeUsers: users.length,
    },
    recent,
    performance,
    users: users.map(u => ({
      name: u.name,
      email: u.email,
      avatar: u.avatarUrl || `https://i.pravatar.cc/150?u=${u.id}`,
      topScore: interviews.filter(i => true).reduce((max, i) => Math.max(max, i.score), 0), // Simplification: showing overall max
      domain: interviews[0]?.role || 'Not specified'
    }))
  });
});

app.get('/api/interviews/latest-report', (_req: Request, res: Response) => {
  if (!interviews.length) return res.status(404).json({ message: 'No reports available' });
  return res.json(interviews[0]);
});

app.get('/api/interviews/:id', (req: Request, res: Response) => {
  const report = interviews.find((item) => item.id === req.params.id);
  if (!report) return res.status(404).json({ message: 'Report not found' });
  return res.json(report);
});

// Template Routes
app.get('/api/templates', (_req, res) => {
  return res.json(templates);
});

app.listen(port, () => {
  console.log(`PrepWise API (In-Memory) running at http://localhost:${port}`);
});

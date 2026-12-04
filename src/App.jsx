import React, { useEffect, useRef, useState } from 'react';
import './styles.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const demos = [
  {
    _id: 'demo-ui',
    title: 'UI Design Fundamentals',
    description: 'Layout systems, semantic HTML, and accessible CSS practice.',
    durationMinutes: 20,
    questionCount: 3,
    status: 'published',
    availableUntil: new Date(Date.now() + 2 * 86400000).toISOString(),
    demo: true,
  },
  {
    _id: 'demo-js',
    title: 'JavaScript Essentials',
    description: 'Core JavaScript functions, array transforms, and DOM basics.',
    durationMinutes: 15,
    questionCount: 2,
    status: 'published',
    availableUntil: new Date(Date.now() + 5 * 86400000).toISOString(),
    demo: true,
  },
];

const formatDeadline = (value) => {
  if (!value) return 'No deadline';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return 'No deadline';
  return d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
};

const demoUpdates = [
  {
    _id: 'demo-u1',
    title: 'Campus Coding Challenge 2026 — Registration Open',
    category: 'competition',
    content: 'Solve algorithmic problems in Java, Python, JavaScript, or C++. Top performers qualify for campus placement fast-track interviews.',
    imageUrl: '',
    actionLink: '',
    authorId: { name: 'CampusHub Faculty', role: 'faculty', email: 'faculty@campushub.edu' },
    createdAt: new Date().toISOString(),
  },
  {
    _id: 'demo-u2',
    title: 'Software Engineer Intern Hiring Drive',
    category: 'hiring',
    content: 'Final year CS/IT students can complete the Data Structures & Algorithms Fundamentals Assessment before Friday to shortlist.',
    imageUrl: '',
    actionLink: '',
    authorId: { name: 'Placement Cell', role: 'faculty', email: 'placements@campushub.edu' },
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

const qs = [
  {
    _id: 'q1',
    type: 'mcq',
    prompt: 'Which CSS property creates a flexible layout container?',
    points: 2,
    options: [
      { _id: 'a', text: 'display: flex' },
      { _id: 'b', text: 'position: grid' },
      { _id: 'c', text: 'float: left' },
    ],
  },
  {
    _id: 'q2',
    type: 'short',
    prompt: 'In one sentence, explain why accessible colour contrast matters.',
    points: 3,
  },
  {
    _id: 'q3',
    type: 'coding',
    prompt: 'Write a JavaScript function called greeting that returns “Hello, Campus Hub!”.',
    points: 5,
    languages: ['javascript', 'python', 'java', 'cpp'],
    starterCode: 'function greeting() {\n  // your code\n}',
  },
];

const LANG_META = {
  javascript: { name: 'JavaScript', short: 'JS', file: 'solution.js' },
  python: { name: 'Python', short: 'PY', file: 'main.py' },
  java: { name: 'Java', short: 'JAVA', file: 'Main.java' },
  cpp: { name: 'C++', short: 'C++', file: 'main.cpp' },
};

const CATEGORY_LABELS = {
  test: 'New Test',
  event: 'Event',
  competition: 'Competition',
  hiring: 'Job Hiring',
  announcement: 'Announcement',
};

const api = (p, o = {}, t) =>
  fetch(API + p, {
    ...o,
    headers: {
      'Content-Type': 'application/json',
      ...(t ? { Authorization: 'Bearer ' + t } : {}),
      ...o.headers,
    },
  }).then(async (r) => {
    const d = await r.json();
    if (!r.ok) throw Error(d.message || 'Request failed');
    return d;
  });

function CareerHatIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 10L12 5 2 10l10 5 10-5z" />
      <path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" />
      <path d="M22 10v6" />
    </svg>
  );
}

function EyeIcon({ open }) {
  return open ? (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function Logo({ showIcon = true, subtitle = '' }) {
  return (
    <div className={`brand ${showIcon ? '' : 'brand-wordmark'}`}>
      {showIcon && (
        <span className="brand-hat">
          <CareerHatIcon />
        </span>
      )}
      <span className="brand-text">
        <strong>
          Campus<span>Hub</span>
        </strong>
        {subtitle ? <small>{subtitle}</small> : null}
      </span>
    </div>
  );
}

function NavIcon({ id }) {
  if (id === 'overview') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
      </svg>
    );
  }
  if (id === 'create') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v8M8 12h8" />
      </svg>
    );
  }
  if (id === 'evaluate') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    );
  }
  if (id === 'history') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 3v18h18" />
        <path d="M18 17V9M13 17V5M8 17v-3" />
      </svg>
    );
  }
  if (id === 'updates') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
    );
  }
  if (id === 'settings') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    );
  }
  if (id === 'contact') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    );
  }
  if (id === 'about') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="16" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12.01" y2="8" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6M8 13h8M8 17h5" />
    </svg>
  );
}

function Founder({ close }) {
  return (
    <div className="modal" onMouseDown={close}>
      <section onMouseDown={(e) => e.stopPropagation()}>
        <button className="x" onClick={close} aria-label="Close modal">
          ×
        </button>
        <p className="modal-eyebrow">ABOUT THE DEVELOPER</p>
        <strong className="avatar">SM</strong>
        <h2>Shamnath M</h2>
        <b>Founder & Developer</b>
        <p>Final Year Student · Vel Tech Multi Tech</p>
        <p>A practical full-stack project built to simplify campus management and assessment.</p>
        <div>
          <a href="mailto:shamnath243@gmail.com">shamnath243@gmail.com</a> ·{' '}
          <a href="https://www.linkedin.com" target="_blank" rel="noreferrer">
            LinkedIn ↗
          </a>
        </div>
      </section>
    </div>
  );
}

function Landing({ go, founder }) {
  const [previewRole, setPreviewRole] = useState('student');

  const studentRows = [
    { name: 'Data Structures Lab 2', detail: '4 questions · 60 min', col3: 'Fri, 6:00 PM' },
    { name: 'DBMS Normalization Quiz', detail: '10 questions · 25 min', col3: 'Mon, 11:59 PM' },
    { name: 'Operating Systems Mid-Term', detail: '15 questions · 45 min', col3: 'Wed, 2:00 PM' },
  ];

  const facultyRows = [
    { name: 'Data Structures Lab 2', detail: '18 / 24 submitted', col3: 'Needs review' },
    { name: 'DBMS Normalization Quiz', detail: '24 / 24 auto-scored', col3: 'Graded' },
    { name: 'Compiler Design Practical', detail: 'Draft · 3 questions', col3: 'Unpublished' },
  ];

  const rows = previewRole === 'student' ? studentRows : facultyRows;

  return (
    <main className="landing">
      <div className="nav-wrap">
        <header className="nav">
          <Logo showIcon={false} />
          <div className="nav-actions">
            <button className="nav-link" onClick={founder}>
              About
            </button>
            <button className="primary small" onClick={go}>
              Sign in
            </button>
          </div>
        </header>
      </div>

      <section className="hero">
        <div className="hero-copy">
          <h1>
            Coursework tests, coding labs, and <span>grading</span> in one place.
          </h1>
          <p className="hero-lead">
            Take timed quizzes and programming assignments from your browser, run your code against test inputs, and check faculty feedback without switching tools.
          </p>
          <div className="hero-cta-row">
            <button className="primary" onClick={go}>
              Sign in to CampusHub →
            </button>
          </div>
        </div>

        <div className="hero-panel">
          <div className="hero-panel-head">
            <strong>{previewRole === 'student' ? 'Upcoming Tests & Deadlines' : 'Class Assessment Queue'}</strong>
            <div className="hero-panel-tabs">
              <button
                type="button"
                className={previewRole === 'student' ? 'active' : ''}
                onClick={() => setPreviewRole('student')}
              >
                Student
              </button>
              <button
                type="button"
                className={previewRole === 'faculty' ? 'active' : ''}
                onClick={() => setPreviewRole('faculty')}
              >
                Faculty
              </button>
            </div>
          </div>

          <table className="hero-table">
            <thead>
              <tr>
                <th>Assessment</th>
                <th>{previewRole === 'student' ? 'Deadline' : 'Status'}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.name}>
                  <td>
                    <strong>{r.name}</strong>
                    <small>{r.detail}</small>
                  </td>
                  <td>{r.col3}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="hero-panel-foot">
            <span>Supports MCQ, short answer &amp; stdin/stdout code</span>
            <button type="button" onClick={go} style={{ color: 'var(--blue-600)', fontWeight: 700 }}>
              Open portal →
            </button>
          </div>
        </div>
      </section>

      <section className="features">
        <article>
          <h3>Auto-saved attempts</h3>
          <p>Answers and code save as you move between questions, with a live countdown while the test is open.</p>
        </article>
        <article>
          <h3>Stdin / stdout code runner</h3>
          <p>Write and test code in JavaScript, Python, Java, or C++ against faculty test cases or custom input.</p>
        </article>
        <article>
          <h3>Faculty review &amp; updates</h3>
          <p>MCQs score on submission; faculty grade written or coding answers and post exam and hiring notices.</p>
        </article>
      </section>

      <footer>© 2026 CampusHub</footer>
    </main>
  );
}

function Auth({ back, logged }) {
  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('student');
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      logged(
        await api('/auth/' + (mode === 'login' ? 'login' : 'register'), {
          method: 'POST',
          body: JSON.stringify(mode === 'login' ? f : { ...f, role }),
        })
      );
    } catch (e) {
      setErr(e.message);
    }
    setBusy(false);
  };

  return (
    <main className="auth">
      <aside>
        <Logo subtitle="Academic Services" />
        <div>
          <h1>CampusHub Portal</h1>
          <p>Sign in with your college email to take assigned tests, check upcoming deadlines, or review student submissions.</p>
        </div>
      </aside>
      <section>
        <button className="back" onClick={back}>
          ← Back home
        </button>
        <form onSubmit={submit}>
          <small>{mode === 'login' ? 'WELCOME BACK' : 'CREATE ACCOUNT'}</small>
          <h2>{mode === 'login' ? 'Sign in to CampusHub' : 'Join CampusHub'}</h2>
          <p>Use your registered account to continue.</p>
          {mode === 'register' && (
            <div className="switch">
              <button type="button" className={role === 'student' ? 'selected' : ''} onClick={() => setRole('student')}>
                Student
              </button>
              <button type="button" className={role === 'faculty' ? 'selected' : ''} onClick={() => setRole('faculty')}>
                Faculty
              </button>
            </div>
          )}
          {mode === 'register' && (
            <label>
              Full name
              <input required minLength="2" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
            </label>
          )}
          <label>
            Email address
            <input
              required
              type="email"
              placeholder="you@university.edu"
              value={f.email}
              onChange={(e) => setF({ ...f, email: e.target.value })}
            />
          </label>
          <label>
            Password
            <div className="password-wrap">
              <input
                required
                minLength="8"
                type={showPw ? 'text' : 'password'}
                placeholder="At least 8 characters"
                value={f.password}
                onChange={(e) => setF({ ...f, password: e.target.value })}
              />
              <button
                type="button"
                className="eye-btn"
                onClick={() => setShowPw(!showPw)}
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                <EyeIcon open={showPw} />
              </button>
            </div>
          </label>
          {err && <p className="error">{err}</p>}
          <button className="primary full" disabled={busy}>
            {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create secure account'}
          </button>
          <p className="center">
            {mode === 'login' ? 'New to CampusHub?' : 'Already have an account?'}{' '}
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setErr('');
              }}
            >
              {mode === 'login' ? 'Create account' : 'Sign in'}
            </button>
          </p>
        </form>
      </section>
    </main>
  );
}

function Card({ x, faculty, start, publish, onEdit }) {
  const count = x.questionCount ?? x.questions?.length ?? 0;
  return (
    <article className="assessment-card">
      <div className="card-top">
        <span className="card-icon" aria-hidden="true">
          <NavIcon id="assessments" />
        </span>
        {x.status === 'draft' ? <span className="status-badge draft">Draft</span> : null}
      </div>
      <h3>{x.title}</h3>
      <p className="assessment-desc">{x.description || 'No description added.'}</p>
      <div className="assessment-footer">
        <div className="assessment-meta">
          <span>{x.durationMinutes} min</span>
          <span>·</span>
          <span>
            {count} {count === 1 ? 'question' : 'questions'}
          </span>
          {x.availableUntil ? (
            <>
              <span>·</span>
              <span>Due {formatDeadline(x.availableUntil)}</span>
            </>
          ) : null}
        </div>
        {faculty ? (
          <div className="card-actions">
            {x.status === 'draft' && (
              <>
                <button className="btn-ghost small" onClick={() => onEdit(x)}>
                  Edit
                </button>
                <button className="btn-publish" onClick={() => publish(x._id)}>
                  Publish
                </button>
              </>
            )}
            {x.status !== 'draft' && (
              <span className="assessment-meta" style={{ color: 'var(--blue-600)' }}>
                Open for students
              </span>
            )}
          </div>
        ) : (
          <button className="btn-navy" onClick={() => start(x)}>
            Start test →
          </button>
        )}
      </div>
    </article>
  );
}

function Overview({ items, faculty, tab, start, publish, onEdit, showHero = true }) {
  const publishedCount = items.filter((x) => x.status === 'published').length;
  const draftCount = items.length - publishedCount;
  const totalQuestions = items.reduce((sum, x) => sum + (x.questionCount ?? x.questions?.length ?? 0), 0);

  const upcomingDeadlines = items
    .filter((x) => x.availableUntil && new Date(x.availableUntil).getTime() > Date.now())
    .sort((a, b) => new Date(a.availableUntil) - new Date(b.availableUntil));
  const nextItem = upcomingDeadlines[0];

  if (!showHero) {
    return (
      <section className="content">
        <div className="title" style={{ marginTop: 0 }}>
          <h2>{faculty ? 'All your assessments' : 'All available tests'}</h2>
        </div>
        {items.length ? (
          <div className="assessment-grid">
            {items.map((x) => (
              <Card key={x._id} x={x} faculty={faculty} start={start} publish={publish} onEdit={onEdit} />
            ))}
          </div>
        ) : (
          <p className="empty">No assessments posted yet.</p>
        )}
      </section>
    );
  }

  return (
    <section className="content">
      <div className="overview-banner">
        <div>
          <h1>{faculty ? 'Your class assessments.' : 'Your pending tests for this week.'}</h1>
          <p>
            {faculty
              ? 'Draft new tests, set deadlines, and review student submissions.'
              : 'Pick a test from the table below to begin. Your answers save as you go.'}
          </p>
        </div>
        <button className="primary" onClick={() => tab(faculty ? 'create' : 'assessments')}>
          {faculty ? '+ New assessment' : 'Card view →'}
        </button>
      </div>

      <div className="results-kpis">
        <div className="kpi-card">
          <small>{faculty ? 'Total Assessments' : 'Pending Tests'}</small>
          <strong>{items.length}</strong>
          <span>{faculty ? 'Created in your portal' : 'Available to attempt right now'}</span>
        </div>
        <div className="kpi-card">
          <small>{faculty ? 'Published' : 'Next Deadline'}</small>
          <strong style={!faculty && nextItem ? { fontSize: '1.35rem' } : undefined}>
            {faculty ? publishedCount : nextItem ? formatDeadline(nextItem.availableUntil) : 'None set'}
          </strong>
          <span>
            {faculty
              ? 'Visible to students'
              : nextItem
              ? nextItem.title
              : 'No upcoming close date on active tests'}
          </span>
        </div>
        <div className="kpi-card">
          <small>{faculty ? 'Drafts' : 'Total Questions'}</small>
          <strong>{faculty ? draftCount : totalQuestions}</strong>
          <span>{faculty ? 'Saved and editable before publishing' : `Across ${items.length} active tests`}</span>
        </div>
      </div>

      <div className="results-table-wrap">
        <div className="results-header">
          <h3>{faculty ? 'Class Assessments & Deadlines' : 'Pending Tests & Deadlines'}</h3>
          <button
            type="button"
            onClick={() => tab('assessments')}
            style={{ color: 'var(--blue-600)', fontSize: '0.84rem', fontWeight: 700 }}
          >
            View all →
          </button>
        </div>

        {items.length ? (
          <table className="results-table">
            <thead>
              <tr>
                <th>Assessment</th>
                <th>Questions</th>
                <th>Time Limit</th>
                <th>Deadline</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((x) => {
                const count = x.questionCount ?? x.questions?.length ?? 0;
                const deadlineText = formatDeadline(x.availableUntil);
                const isSoon =
                  x.availableUntil &&
                  new Date(x.availableUntil).getTime() - Date.now() < 3 * 86400000 &&
                  new Date(x.availableUntil).getTime() > Date.now();
                return (
                  <tr key={x._id}>
                    <td>
                      <strong>{x.title}</strong>
                      {x.description ? <span className="feedback-note">{x.description}</span> : null}
                    </td>
                    <td>
                      {count} {count === 1 ? 'question' : 'questions'}
                    </td>
                    <td>{x.durationMinutes} min</td>
                    <td>
                      <span className={`deadline-text ${isSoon ? 'soon' : !x.availableUntil ? 'none' : ''}`}>
                        {deadlineText}
                      </span>
                    </td>
                    <td>
                      <div className="table-actions">
                        {faculty ? (
                          x.status === 'draft' ? (
                            <>
                              <button type="button" className="btn-ghost small" onClick={() => onEdit(x)}>
                                Edit
                              </button>
                              <button type="button" className="btn-navy btn-table" onClick={() => publish(x._id)}>
                                Publish
                              </button>
                            </>
                          ) : (
                            <button type="button" className="btn-ghost small" onClick={() => tab('evaluate')}>
                              Review submissions
                            </button>
                          )
                        ) : (
                          <button type="button" className="btn-navy btn-table" onClick={() => start(x)}>
                            Start →
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p className="empty" style={{ border: 0 }}>
            {faculty ? 'No assessments yet. Create your first one above.' : 'No pending tests assigned right now.'}
          </p>
        )}
      </div>
    </section>
  );
}

function Create({ session, done, editing = null, cancelEdit }) {
  const templates = {
    javascript: "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf8').trim();\n// write your solution using input\nconsole.log('');",
    python: "import sys\ninput_data = sys.stdin.read().strip()\n# write your solution using input_data\nprint('')",
    java: 'import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner scanner = new Scanner(System.in);\n    // read stdin and print output\n    System.out.println();\n  }\n}',
    cpp: '#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n  string input; getline(cin, input);\n  // read stdin and print output\n  cout << "";\n  return 0;\n}',
  };

  const blank = () => ({
    type: 'mcq',
    prompt: '',
    options: [
      { text: '', isCorrect: true },
      { text: '', isCorrect: false },
    ],
    starterCode: '',
    starterCodes: { ...templates },
    languages: ['javascript', 'python', 'java', 'cpp'],
    testCases: [],
    points: 1,
  });

  const toLocalInput = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const hydrate = (item) => {
    if (!item) return { title: '', description: '', durationMinutes: 30, availableUntil: '', questions: [blank()] };
    return {
      title: item.title || '',
      description: item.description || '',
      durationMinutes: item.durationMinutes || 30,
      availableUntil: toLocalInput(item.availableUntil),
      questions: (item.questions?.length ? item.questions : [blank()]).map((q) => ({
        type: q.type || 'mcq',
        prompt: q.prompt || '',
        options: q.options?.length ? q.options.map((o) => ({ text: o.text || '', isCorrect: Boolean(o.isCorrect) })) : [],
        starterCode: q.starterCode || '',
        starterCodes: { ...templates, ...(q.starterCodes || {}) },
        languages: q.languages?.length ? q.languages : ['javascript', 'python', 'java', 'cpp'],
        testCases: (q.testCases || []).map((t) => ({ input: t.input || '', expectedOutput: t.expectedOutput || '' })),
        points: q.points || 1,
      })),
    };
  };

  const [f, setF] = useState(() => hydrate(editing));
  const [step, setStep] = useState(1);
  const [qIndex, setQIndex] = useState(0);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [editorLanguage, setEditorLanguage] = useState({});

  useEffect(() => {
    setF(hydrate(editing));
    setStep(1);
    setQIndex(0);
    setErr('');
  }, [editing?._id]);

  const uq = (i, v) => setF({ ...f, questions: f.questions.map((q, n) => (n === i ? { ...q, ...v } : q)) });
  const toggle = (i, l) => {
    const current = f.questions[i].languages;
    const next = current.includes(l) ? current.filter((x) => x !== l) : [...current, l];
    if (next.length) uq(i, { languages: next });
  };
  const test = (i, n, v) =>
    uq(i, { testCases: f.questions[i].testCases.map((t, k) => (k === n ? { ...t, ...v } : t)) });

  const goStep2 = () => {
    if (f.title.trim().length < 3) return setErr('Please enter an assessment title (at least 3 characters).');
    setErr('');
    setStep(2);
  };

  const goStep3 = () => {
    for (let i = 0; i < f.questions.length; i++) {
      const q = f.questions[i];
      if (!q.prompt.trim() || q.prompt.trim().length < 3) {
        setQIndex(i);
        return setErr(`Question ${i + 1} needs a prompt (at least 3 characters).`);
      }
      if (q.type === 'mcq' && q.options.some((o) => !o.text.trim())) {
        setQIndex(i);
        return setErr(`All MCQ options in Question ${i + 1} must have text.`);
      }
      if (q.type === 'coding' && !q.testCases.length) {
        setQIndex(i);
        return setErr(`Coding Question ${i + 1} needs at least one test case.`);
      }
    }
    setErr('');
    setStep(3);
  };

  const submitAssessment = async (status) => {
    setBusy(true);
    setErr('');
    try {
      const payload = {
        ...f,
        availableUntil: f.availableUntil ? new Date(f.availableUntil).toISOString() : undefined,
        status,
        questions: f.questions.map((q) => ({
          ...q,
          starterCode: q.starterCodes?.[q.languages[0]] || q.starterCode || '',
        })),
      };
      if (editing?._id) {
        await api(`/assessments/${editing._id}`, { method: 'PUT', body: JSON.stringify(payload) }, session.token);
      } else {
        await api('/assessments', { method: 'POST', body: JSON.stringify(payload) }, session.token);
      }
      done();
    } catch (e) {
      setErr(e.message);
    }
    setBusy(false);
  };

  const q = f.questions[qIndex] || f.questions[0];
  const active = editorLanguage[qIndex] || q.languages[0] || 'javascript';
  const totalPoints = f.questions.reduce((sum, item) => sum + Number(item.points || 0), 0);

  return (
    <div className="content builder">
      {editing && (
        <div className="notice" style={{ width: '100%', margin: '0 0 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Editing draft: <strong>{editing.title}</strong></span>
          <button type="button" className="btn-ghost small" onClick={cancelEdit}>
            Cancel edit
          </button>
        </div>
      )}

      <div className="wizard-steps">
        <button type="button" className={`wizard-step ${step === 1 ? 'active' : step > 1 ? 'done' : ''}`} onClick={() => setStep(1)}>
          <b>1</b>
          <div>
            <span>Assessment Details</span>
            <small>Title, duration &amp; overview</small>
          </div>
        </button>
        <button type="button" className={`wizard-step ${step === 2 ? 'active' : step > 2 ? 'done' : ''}`} onClick={goStep2}>
          <b>2</b>
          <div>
            <span>Add Questions ({f.questions.length})</span>
            <small>MCQ, coding &amp; short answer</small>
          </div>
        </button>
        <button type="button" className={`wizard-step ${step === 3 ? 'active' : ''}`} onClick={goStep3}>
          <b>3</b>
          <div>
            <span>Publish or Draft</span>
            <small>Review &amp; launch</small>
          </div>
        </button>
      </div>

      {step === 1 && (
        <section>
          <h2>Step 1 · Assessment Details</h2>
          <div className="grid">
            <label>
              Assessment title
              <input
                required
                value={f.title}
                onChange={(e) => setF({ ...f, title: e.target.value })}
                placeholder="React Fundamentals Quiz"
              />
            </label>
            <label>
              Duration (minutes)
              <input
                type="number"
                min="1"
                max="480"
                value={f.durationMinutes}
                onChange={(e) => setF({ ...f, durationMinutes: +e.target.value })}
              />
            </label>
          </div>
          <label>
            Deadline (optional)
            <input
              type="datetime-local"
              value={f.availableUntil}
              onChange={(e) => setF({ ...f, availableUntil: e.target.value })}
            />
          </label>
          <label>
            Description
            <textarea
              value={f.description}
              onChange={(e) => setF({ ...f, description: e.target.value })}
              placeholder="Tell students what this assessment covers."
            />
          </label>
          {err && <p className="error">{err}</p>}
          <div className="wizard-nav">
            <span />
            <button type="button" className="primary" onClick={goStep2}>
              Next: Questions →
            </button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section>
          <div className="question-tabs">
            {f.questions.map((_, idx) => (
              <button
                key={idx}
                type="button"
                className={`question-tab ${qIndex === idx ? 'active' : ''}`}
                onClick={() => setQIndex(idx)}
              >
                Question {idx + 1}
              </button>
            ))}
            <button
              type="button"
              className="add"
              style={{ margin: 0 }}
              onClick={() => {
                setF({ ...f, questions: [...f.questions, blank()] });
                setQIndex(f.questions.length);
              }}
            >
              ＋ Add question
            </button>
          </div>

          <div className="qtitle">
            <span>Question {qIndex + 1} of {f.questions.length}</span>
            {f.questions.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  const next = f.questions.filter((_, n) => n !== qIndex);
                  setF({ ...f, questions: next });
                  setQIndex(Math.max(0, qIndex - 1));
                }}
              >
                Remove question
              </button>
            )}
          </div>

          <div className="grid">
            <label>
              Question type
              <select
                value={q.type}
                onChange={(e) =>
                  uq(qIndex, {
                    type: e.target.value,
                    options:
                      e.target.value === 'mcq'
                        ? [
                            { text: '', isCorrect: true },
                            { text: '', isCorrect: false },
                          ]
                        : [],
                    testCases: e.target.value === 'coding' ? q.testCases : [],
                  })
                }
              >
                <option value="mcq">MCQ - auto scored</option>
                <option value="coding">Coding - compiler checked</option>
                <option value="short">Short answer - faculty review</option>
              </select>
            </label>
            <label>
              Points
              <input
                type="number"
                min="1"
                max="100"
                value={q.points}
                onChange={(e) => uq(qIndex, { points: +e.target.value })}
              />
            </label>
          </div>

          <label>
            Question prompt
            <textarea value={q.prompt} onChange={(e) => uq(qIndex, { prompt: e.target.value })} placeholder="Enter your question..." />
          </label>

          {q.type === 'mcq' && (
            <div className="options">
              <p>Select exactly one correct option</p>
              {q.options.map((o, n) => (
                <div key={n}>
                  <input
                    type="radio"
                    checked={o.isCorrect}
                    onChange={() => uq(qIndex, { options: q.options.map((z, k) => ({ ...z, isCorrect: k === n })) })}
                  />
                  <input
                    placeholder={'Option ' + (n + 1)}
                    value={o.text}
                    onChange={(e) =>
                      uq(qIndex, { options: q.options.map((z, k) => (k === n ? { ...z, text: e.target.value } : z)) })
                    }
                  />
                  {q.options.length > 2 && (
                    <button type="button" onClick={() => uq(qIndex, { options: q.options.filter((_, k) => k !== n) })}>
                      ×
                    </button>
                  )}
                </div>
              ))}
              {q.options.length < 8 && (
                <button
                  type="button"
                  className="add"
                  onClick={() => uq(qIndex, { options: [...q.options, { text: '', isCorrect: false }] })}
                >
                  + Add option
                </button>
              )}
            </div>
          )}

          {q.type === 'coding' && (
            <div className="coding-config">
              <div className="language-picker">
                <p>Allowed programming languages</p>
                {Object.keys(templates).map((l) => (
                  <label key={l}>
                    <input type="checkbox" checked={q.languages.includes(l)} onChange={() => toggle(qIndex, l)} />
                    {LANG_META[l].name}
                  </label>
                ))}
              </div>
              <div className="starter-tabs">
                <label>
                  Starter-code language
                  <select
                    value={active}
                    onChange={(e) => setEditorLanguage({ ...editorLanguage, [qIndex]: e.target.value })}
                  >
                    {q.languages.map((l) => (
                      <option key={l} value={l}>
                        {LANG_META[l].name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {LANG_META[active]?.name || active} starter code
                  <textarea
                    className="code"
                    value={q.starterCodes?.[active] ?? templates[active]}
                    onChange={(e) =>
                      uq(qIndex, { starterCodes: { ...q.starterCodes, [active]: e.target.value } })
                    }
                  />
                </label>
              </div>
              <div className="test-cases">
                <p>
                  Compiler test cases
                  <small>Student code receives stdin and must print the exact stdout.</small>
                </p>
                {q.testCases.map((t, n) => (
                  <div className="test-case" key={n}>
                    <input
                      placeholder="Input (stdin)"
                      value={t.input}
                      onChange={(e) => test(qIndex, n, { input: e.target.value })}
                    />
                    <input
                      placeholder="Expected output (stdout)"
                      value={t.expectedOutput}
                      onChange={(e) => test(qIndex, n, { expectedOutput: e.target.value })}
                    />
                    <button
                      type="button"
                      onClick={() => uq(qIndex, { testCases: q.testCases.filter((_, k) => k !== n) })}
                    >
                      ×
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="add"
                  onClick={() => uq(qIndex, { testCases: [...q.testCases, { input: '', expectedOutput: '' }] })}
                >
                  + Add test case
                </button>
              </div>
            </div>
          )}

          {err && <p className="error">{err}</p>}

          <div className="wizard-nav">
            <button type="button" className="btn-ghost" onClick={() => (qIndex > 0 ? setQIndex(qIndex - 1) : setStep(1))}>
              ← {qIndex > 0 ? `Previous Q${qIndex}` : 'Details'}
            </button>
            <div className="wizard-nav-right">
              {qIndex < f.questions.length - 1 ? (
                <button type="button" className="btn-ghost" onClick={() => setQIndex(qIndex + 1)}>
                  Next Question →
                </button>
              ) : null}
              <button type="button" className="primary" onClick={goStep3}>
                Next: Review &amp; Publish →
              </button>
            </div>
          </div>
        </section>
      )}

      {step === 3 && (
        <section>
          <h2>Step 3 · Review &amp; Save</h2>
          <div className="review-summary">
            <div className="review-stat">
              <small>Title</small>
              <strong>{f.title}</strong>
            </div>
            <div className="review-stat">
              <small>Duration</small>
              <strong>{f.durationMinutes} min</strong>
            </div>
            <div className="review-stat">
              <small>Questions / Total Points</small>
              <strong>
                {f.questions.length} Qs · {totalPoints} pts
              </strong>
            </div>
          </div>

          {f.questions.map((item, idx) => (
            <div className="review-item" key={idx}>
              <div>
                <strong>
                  Q{idx + 1}. {item.prompt}
                </strong>
                <small>
                  {item.type.toUpperCase()} · {item.points} pts
                  {item.type === 'coding' ? ` · ${item.testCases.length} test cases` : ''}
                </small>
              </div>
              <button
                type="button"
                className="btn-ghost small"
                onClick={() => {
                  setQIndex(idx);
                  setStep(2);
                }}
              >
                Edit
              </button>
            </div>
          ))}

          {err && <p className="error">{err}</p>}

          <div className="wizard-nav">
            <button type="button" className="btn-ghost" onClick={() => setStep(2)}>
              ← Back to questions
            </button>
            <div className="wizard-nav-right">
              <button type="button" className="btn-ghost" disabled={busy} onClick={() => submitAssessment('draft')}>
                {busy ? 'Saving…' : 'Save as draft'}
              </button>
              <button type="button" className="primary" disabled={busy} onClick={() => submitAssessment('published')}>
                {busy ? 'Publishing…' : 'Publish assessment →'}
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function Execution({ value }) {
  const e = value?.execution;
  if (!e) return null;
  return (
    <div className="execution">
      <b>{e.status === 'completed' ? `${e.passed}/${e.total} test cases passed` : e.status}</b>
      {e.results?.map((r, i) => (
        <div className={`execution-item ${r.passed ? 'passed' : 'failed'}`} key={i}>
          <small>
            <span>
              Test Case {i + 1}: {r.passed ? 'Passed' : 'Failed'}
            </span>
            <span>{r.status}</span>
          </small>
          <p>Expected: {r.expectedOutput || '(empty)'}</p>
          <p>Actual: {r.actualOutput || r.error || '(empty)'}</p>
        </div>
      ))}
    </div>
  );
}

function Attempt({ session, data, done }) {
  const initial = Object.fromEntries(
    (data.attempt.answers || []).map((x) => [
      x.questionId,
      x.language ? { code: x.code || x.value || '', language: x.language, execution: x.execution } : x.value,
    ])
  );
  const [a, setA] = useState(initial);
  const [s, setS] = useState(Math.max(0, ~~((new Date(data.attempt.expiresAt) - Date.now()) / 1000)));
  const [n, setN] = useState('');
  const [current, setCurrent] = useState(0);
  const [consoleTab, setConsoleTab] = useState('tests');
  const [customInput, setCustomInput] = useState('');
  const [customRun, setCustomRun] = useState({});
  const [running, setRunning] = useState(false);
  const gutterRef = useRef(null);

  const questions = data.assessment.questions;

  useEffect(() => {
    const t = setInterval(() => setS((x) => (x > 0 ? x - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, []);

  const save = async (q, value) => {
    setA((x) => ({ ...x, [q._id]: value }));
    setN('Saving…');
    if (data.demo) {
      setTimeout(() => setN('Saved'), 250);
      return;
    }
    try {
      const body =
        q.type === 'coding'
          ? { questionId: q._id, code: value.code, language: value.language }
          : { questionId: q._id, value };
      await api('/attempts/' + data.attempt._id + '/answers', { method: 'PATCH', body: JSON.stringify(body) }, session.token);
      setN('Saved');
    } catch (e) {
      setN(e.message);
    }
  };

  const run = async (q, value, testInputValue) => {
    const isCustom = testInputValue !== undefined;
    if (!value.code.trim()) return setN('Write code before running');
    setRunning(true);
    setN(isCustom ? 'Running custom input…' : 'Running test cases…');

    if (data.demo) {
      if (isCustom) {
        setCustomRun((prev) => ({
          ...prev,
          [q._id]: {
            status: 'Accepted (Demo)',
            output: `Input received: ${testInputValue || '(empty)'}\nHello, Campus Hub!`,
          },
        }));
        setConsoleTab('custom');
        setRunning(false);
        return setN('Custom run completed');
      }
      const execution = {
        status: 'completed',
        passed: 1,
        total: 1,
        results: [
          {
            passed: true,
            status: 'Accepted',
            expectedOutput: 'Hello, Campus Hub!',
            actualOutput: 'Hello, Campus Hub!',
          },
        ],
      };
      setA((x) => ({ ...x, [q._id]: { ...value, execution } }));
      setConsoleTab('tests');
      setRunning(false);
      return setN('1/1 test case passed');
    }

    try {
      const payload = {
        questionId: q._id,
        code: value.code,
        language: value.language,
        ...(isCustom ? { testInput: testInputValue } : {}),
      };
      const r = await api('/attempts/' + data.attempt._id + '/run', { method: 'POST', body: JSON.stringify(payload) }, session.token);
      if (isCustom) {
        const first = r.execution?.results?.[0];
        setCustomRun((prev) => ({
          ...prev,
          [q._id]: {
            status: first?.status || r.execution?.status || 'Completed',
            output: first?.actualOutput || first?.error || '(empty)',
          },
        }));
        setConsoleTab('custom');
        setN('Custom run completed');
      } else {
        setA((x) => ({ ...x, [q._id]: { ...value, execution: r.execution } }));
        setConsoleTab('tests');
        setN(`${r.execution.passed}/${r.execution.total} test cases passed`);
      }
    } catch (e) {
      setN(e.message);
    }
    setRunning(false);
  };

  const submit = async () => {
    if (data.demo) return done();
    try {
      await api('/attempts/' + data.attempt._id + '/submit', { method: 'POST' }, session.token);
      done();
    } catch (e) {
      setN(e.message);
    }
  };

  const q = questions[current];
  const allowedLangs = q.languages?.length ? q.languages : ['javascript', 'python', 'java', 'cpp'];
  const defaultLanguage = allowedLangs[0] || 'javascript';
  const value =
    a[q._id] ??
    (q.type === 'coding' ? { code: q.starterCodes?.[defaultLanguage] || q.starterCode || '', language: defaultLanguage } : '');

  const changeLanguage = (next) =>
    save(q, {
      language: next,
      code: q.starterCodes?.[next] || q.starterCode || '',
      execution: value?.execution || null,
    });

  const resetCode = () =>
    save(q, {
      ...value,
      code: q.starterCodes?.[value.language] || q.starterCode || '',
    });

  // Smart Auto-Indentation for Tab, Shift+Tab, Enter, and closing brace alignment
  const handleCodeKeyDown = (e) => {
    const el = e.target;
    const code = value.code || '';
    const start = el.selectionStart;
    const end = el.selectionEnd;

    const setCaret = (pos) => {
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = pos;
      });
    };

    if (e.key === 'Tab') {
      e.preventDefault();
      if (start !== end && code.slice(start, end).includes('\n')) {
        const lineStart = code.lastIndexOf('\n', start - 1) + 1;
        const selectedBlock = code.slice(lineStart, end);
        const lines = selectedBlock.split('\n');
        const updated = e.shiftKey
          ? lines.map((line) => (line.startsWith('  ') ? line.slice(2) : line.replace(/^\s/, '')))
          : lines.map((line) => '  ' + line);
        const joined = updated.join('\n');
        save(q, { ...value, code: code.slice(0, lineStart) + joined + code.slice(end) });
        requestAnimationFrame(() => {
          el.selectionStart = lineStart;
          el.selectionEnd = lineStart + joined.length;
        });
        return;
      }
      if (e.shiftKey) {
        const lineStart = code.lastIndexOf('\n', start - 1) + 1;
        const linePrefix = code.slice(lineStart, start);
        if (linePrefix.startsWith('  ')) {
          save(q, { ...value, code: code.slice(0, lineStart) + code.slice(lineStart + 2) });
          setCaret(Math.max(lineStart, start - 2));
        }
        return;
      }
      save(q, { ...value, code: code.slice(0, start) + '  ' + code.slice(end) });
      setCaret(start + 2);
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      const lineStart = code.lastIndexOf('\n', start - 1) + 1;
      const beforeCursorOnLine = code.slice(lineStart, start);
      const baseIndent = beforeCursorOnLine.match(/^\s*/)?.[0] || '';
      const trimmedBefore = beforeCursorOnLine.trimEnd();
      const opensBlock = /[{(\[:]$/.test(trimmedBefore);
      const nextChar = code[end];
      const closesBlock = opensBlock && ((trimmedBefore.endsWith('{') && nextChar === '}') || (trimmedBefore.endsWith('(') && nextChar === ')') || (trimmedBefore.endsWith('[') && nextChar === ']'));

      if (closesBlock) {
        const insertion = '\n' + baseIndent + '  \n' + baseIndent;
        save(q, { ...value, code: code.slice(0, start) + insertion + code.slice(end) });
        setCaret(start + 1 + baseIndent.length + 2);
        return;
      }

      const nextIndent = opensBlock ? baseIndent + '  ' : baseIndent;
      save(q, { ...value, code: code.slice(0, start) + '\n' + nextIndent + code.slice(end) });
      setCaret(start + 1 + nextIndent.length);
      return;
    }

    if ((e.key === '}' || e.key === ']' || e.key === ')') && start === end) {
      const lineStart = code.lastIndexOf('\n', start - 1) + 1;
      const beforeCursorOnLine = code.slice(lineStart, start);
      if (/^[ ]{2,}$/.test(beforeCursorOnLine)) {
        e.preventDefault();
        const dedented = beforeCursorOnLine.slice(2) + e.key;
        save(q, { ...value, code: code.slice(0, lineStart) + dedented + code.slice(end) });
        setCaret(lineStart + dedented.length);
      }
    }
  };

  const clock = String(~~(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  const isLast = current === questions.length - 1;
  const lineCount = q.type === 'coding' ? Math.max(12, (value.code || '').split('\n').length) : 1;
  const activeMeta = LANG_META[value.language] || LANG_META.javascript;

  return (
    <main className="attempt">
      <header>
        <div className="attempt-head-left">
          <Logo />
          <span className="attempt-title-chip">{data.assessment.title}</span>
        </div>

        <div className="attempt-head-center">
          <span>
            <b>
              Question {current + 1} of {questions.length}
            </b>
            <b>{Math.round(((current + 1) / questions.length) * 100)}%</b>
          </span>
          <div className="attempt-progress">
            <b style={{ width: `${((current + 1) / questions.length) * 100}%` }} />
          </div>
        </div>

        <div className="attempt-head-right">
          {n ? <span className="save-pill">{n}</span> : null}
          <b className={`timer-pill ${s < 120 ? 'red' : ''}`}>Time Left: {clock}</b>
          <button className="primary small" onClick={submit}>
            Submit assessment
          </button>
        </div>
      </header>

      <section className={`attempt-body ${q.type === 'coding' ? '' : 'standard'}`}>
        {q.type === 'coding' ? (
          <div className="coding-workspace">
            <div className="coding-problem-pane">
              <div className="q-badge-row">
                <span className="q-badge">
                  Coding Question {current + 1} · {q.points} pts
                </span>
              </div>
              <h3>{q.prompt}</h3>

              <div className="console-tabs">
                <button
                  type="button"
                  className={consoleTab === 'tests' ? 'active' : ''}
                  onClick={() => setConsoleTab('tests')}
                >
                  Test Cases
                </button>
                <button
                  type="button"
                  className={consoleTab === 'custom' ? 'active' : ''}
                  onClick={() => setConsoleTab('custom')}
                >
                  Output / Custom Input
                </button>
              </div>

              <div className="console-panel">
                {consoleTab === 'tests' ? (
                  value.execution ? (
                    <Execution value={value} />
                  ) : (
                    <p className="empty" style={{ padding: '1.5rem 1rem', margin: 0 }}>
                      Click <strong>Run ▶</strong> in the editor to execute test cases. Passed results are saved and forwarded to faculty on submission.
                    </p>
                  )
                ) : (
                  <div className="custom-stdin-box">
                    <textarea
                      value={customInput}
                      onChange={(e) => setCustomInput(e.target.value)}
                      placeholder="Enter custom stdin input..."
                    />
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.6rem' }}>
                      <button
                        type="button"
                        className="btn-blue small"
                        disabled={running}
                        onClick={() => run(q, value, customInput)}
                      >
                        {running ? 'Running…' : 'Run Custom Input ▶'}
                      </button>
                    </div>
                    {customRun[q._id] && (
                      <div className="execution-item passed" style={{ marginTop: '0.75rem' }}>
                        <small>
                          <span>Output</span>
                          <span>{customRun[q._id].status}</span>
                        </small>
                        <p>{customRun[q._id].output}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="ide-shell">
              <div className="ide-topbar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span className="ide-file-tab">{activeMeta.file}</span>
                  <span className="ide-indent-badge">Auto-Indent ON</span>
                </div>
                <div className="ide-actions">
                  <button type="button" className="ide-reset" onClick={resetCode}>
                    Reset
                  </button>
                  <button type="button" className="ide-run" disabled={running} onClick={() => run(q, value)}>
                    {running ? 'Running…' : 'Run ▶'}
                  </button>
                </div>
              </div>

              <div className="ide-main">
                <div className="ide-rail" aria-label="Select programming language">
                  {allowedLangs.map((l) => (
                    <button
                      key={l}
                      type="button"
                      title={LANG_META[l]?.name || l}
                      className={`ide-lang-btn ${value.language === l ? 'active' : ''}`}
                      onClick={() => changeLanguage(l)}
                    >
                      {LANG_META[l]?.short || l.toUpperCase()}
                    </button>
                  ))}
                </div>

                <div className="ide-editor-wrap">
                  <div className="ide-gutter" ref={gutterRef} aria-hidden="true">
                    {Array.from({ length: lineCount }, (_, idx) => (
                      <div key={idx}>{idx + 1}</div>
                    ))}
                  </div>
                  <textarea
                    className="ide-textarea"
                    spellCheck={false}
                    value={value.code}
                    onKeyDown={handleCodeKeyDown}
                    onScroll={(e) => {
                      if (gutterRef.current) gutterRef.current.scrollTop = e.target.scrollTop;
                    }}
                    onChange={(e) => save(q, { ...value, code: e.target.value })}
                    placeholder="Write your code here…"
                  />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <article className="question-shell">
            <div className="q-badge-row">
              <span className="q-badge">
                {q.type === 'mcq' ? 'Multiple Choice' : 'Short Answer'} · {q.points} pts
              </span>
            </div>
            <h3>{q.prompt}</h3>
            {q.type === 'mcq' ? (
              <div className="mcq-options">
                {q.options.map((o, idx) => (
                  <label className={`mcq-option ${value === o._id ? 'chosen' : ''}`} key={o._id}>
                    <input type="radio" name={q._id} checked={value === o._id} onChange={() => save(q, o._id)} />
                    <span className="mcq-letter">{String.fromCharCode(65 + idx)}</span>
                    <span>{o.text}</span>
                  </label>
                ))}
              </div>
            ) : (
              <textarea
                rows={7}
                value={value}
                onChange={(e) => save(q, e.target.value)}
                placeholder="Write your answer clearly here…"
              />
            )}
          </article>
        )}

        <div className="attempt-nav">
          <button className="btn-ghost" type="button" disabled={!current} onClick={() => setCurrent(current - 1)}>
            ← Previous
          </button>

          <div className="q-pills">
            {questions.map((item, idx) => {
              const ans = a[item._id];
              const hasAnswer =
                item.type === 'coding' ? Boolean(ans?.code?.trim()) : Boolean(typeof ans === 'string' && ans.trim());
              return (
                <button
                  key={item._id}
                  type="button"
                  className={`q-pill ${idx === current ? 'active' : hasAnswer ? 'answered' : ''}`}
                  onClick={() => setCurrent(idx)}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {isLast ? (
            <button className="primary" type="button" onClick={submit}>
              Submit assessment →
            </button>
          ) : (
            <button className="primary" type="button" onClick={() => setCurrent(current + 1)}>
              Next question →
            </button>
          )}
        </div>
      </section>
    </main>
  );
}

function History({ session }) {
  const [l, setL] = useState([]);
  useEffect(() => {
    api('/submissions/me', {}, session.token)
      .then(setL)
      .catch(() =>
        setL([
          {
            _id: 'd',
            assessmentId: { title: 'UI Design Fundamentals' },
            autoScore: 7,
            manualScore: 0,
            totalPoints: 10,
            evaluationStatus: 'needs_review',
            submittedAt: new Date(),
          },
        ])
      );
  }, []);

  const avgPct = l.length
    ? Math.round(
        l.reduce((sum, x) => sum + (x.totalPoints ? ((x.autoScore + x.manualScore) / x.totalPoints) * 100 : 0), 0) /
          l.length
      )
    : 0;
  const evaluatedCount = l.filter((x) => x.evaluationStatus !== 'needs_review').length;

  return (
    <section className="content">
      <div className="results-kpis">
        <div className="kpi-card">
          <small>Overall Average</small>
          <strong>{avgPct}%</strong>
          <span>Across {l.length} submitted {l.length === 1 ? 'assessment' : 'assessments'}</span>
        </div>
        <div className="kpi-card">
          <small>Completed Assessments</small>
          <strong>{l.length}</strong>
          <span>All attempts recorded safely</span>
        </div>
        <div className="kpi-card">
          <small>Evaluated</small>
          <strong>
            {evaluatedCount} / {l.length}
          </strong>
          <span>Includes auto-scored &amp; faculty reviewed</span>
        </div>
      </div>

      <div className="results-table-wrap">
        <div className="results-header">
          <h3>Completed Assessments</h3>
        </div>
        {l.length ? (
          <table className="results-table">
            <thead>
              <tr>
                <th>Assessment Name</th>
                <th>Score</th>
                <th>Status</th>
                <th>Date Submitted</th>
              </tr>
            </thead>
            <tbody>
              {l.map((x) => {
                const earned = x.autoScore + x.manualScore;
                const pct = x.totalPoints ? Math.round((earned / x.totalPoints) * 100) : 0;
                const isGood = pct >= 70;
                return (
                  <tr key={x._id}>
                    <td>
                      <strong>{x.assessmentId?.title || 'Assessment'}</strong>
                      {x.feedback ? <span className="feedback-note">Faculty feedback: {x.feedback}</span> : null}
                    </td>
                    <td>
                      <span className={`score-pill ${isGood ? 'good' : 'warn'}`}>
                        {pct}% ({earned}/{x.totalPoints})
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${x.evaluationStatus === 'needs_review' ? 'draft' : 'published'}`}>
                        {x.evaluationStatus.replace('_', ' ')}
                      </span>
                    </td>
                    <td>{new Date(x.submittedAt).toLocaleDateString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p className="empty" style={{ border: 0 }}>
            No assessment results yet.
          </p>
        )}
      </div>
    </section>
  );
}

function UpdatesFeed({ session, faculty, user }) {
  const [posts, setPosts] = useState([]);
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState({ title: '', category: 'test', content: '', imageUrl: '', actionLink: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const loadPosts = () =>
    api('/updates', {}, session.token)
      .then((rows) => setPosts(Array.isArray(rows) ? rows : []))
      .catch(() => setPosts(demoUpdates));

  useEffect(() => {
    loadPosts();
  }, []);

  const handleImageFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 1100;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        setForm((prev) => ({ ...prev, imageUrl: canvas.toDataURL('image/jpeg', 0.82) }));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const publishPost = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const created = await api('/updates', { method: 'POST', body: JSON.stringify(form) }, session.token);
      setPosts((prev) => [created, ...prev]);
      setForm({ title: '', category: 'test', content: '', imageUrl: '', actionLink: '' });
    } catch (error) {
      setErr(error.message);
    }
    setBusy(false);
  };

  const deletePost = async (id) => {
    try {
      await api(`/updates/${id}`, { method: 'DELETE' }, session.token);
      setPosts((prev) => prev.filter((p) => p._id !== id));
    } catch (error) {
      alert(error.message);
    }
  };

  const visible = filter === 'all' ? posts : posts.filter((p) => p.category === filter);

  return (
    <section className="content feed-layout">
      {faculty && (
        <form className="feed-composer" onSubmit={publishPost}>
          <h3>Post an Update for Students</h3>
          <div className="feed-composer-grid">
            <input
              required
              minLength={3}
              placeholder="Headline (e.g., New DSA Assessment / Campus Hiring Drive)"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option value="test">New Test</option>
              <option value="event">Event</option>
              <option value="competition">Competition</option>
              <option value="hiring">Job Hiring</option>
              <option value="announcement">Announcement</option>
            </select>
          </div>
          <textarea
            required
            minLength={3}
            placeholder="Share details about upcoming tests, hackathons, events, or job openings..."
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
          />
          <div className="image-upload-row">
            <label className="file-pick-btn">
              + Attach image
              <input type="file" accept="image/*" onChange={handleImageFile} />
            </label>
            <input
              style={{ flex: 1, minWidth: '220px' }}
              placeholder="Optional image URL (https://...)"
              value={form.imageUrl.startsWith('data:') ? '' : form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            />
            <input
              style={{ flex: 1, minWidth: '200px' }}
              placeholder="Optional apply / register link (https://...)"
              value={form.actionLink}
              onChange={(e) => setForm({ ...form, actionLink: e.target.value })}
            />
          </div>
          {form.imageUrl && (
            <div className="image-preview">
              <img src={form.imageUrl} alt="Update preview" />
              <button type="button" onClick={() => setForm({ ...form, imageUrl: '' })}>
                Remove
              </button>
            </div>
          )}
          {err && <p className="error">{err}</p>}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.9rem' }}>
            <button className="primary" disabled={busy}>
              {busy ? 'Posting…' : 'Post update →'}
            </button>
          </div>
        </form>
      )}

      <div className="feed-filters">
        {[
          ['all', 'All Updates'],
          ['test', 'New Tests'],
          ['event', 'Events'],
          ['competition', 'Competitions'],
          ['hiring', 'Job Hirings'],
          ['announcement', 'Announcements'],
        ].map((item) => (
          <button
            key={item[0]}
            type="button"
            className={`feed-filter-btn ${filter === item[0] ? 'active' : ''}`}
            onClick={() => setFilter(item[0])}
          >
            {item[1]}
          </button>
        ))}
      </div>

      {visible.length ? (
        <div className="feed-list">
          {visible.map((p) => {
            const authorName = p.authorId?.name || 'Faculty';
            const isOwner = faculty && String(p.authorId?._id || '') === String(user.id || '');
            return (
              <article className="feed-card" key={p._id}>
                <div className="feed-card-head">
                  <div className="feed-author">
                    <b>{authorName[0].toUpperCase()}</b>
                    <div>
                      <strong>{authorName}</strong>
                      <small>{new Date(p.createdAt).toLocaleDateString()} · Faculty Update</small>
                    </div>
                  </div>
                  <span className={`category-pill ${p.category}`}>{CATEGORY_LABELS[p.category] || p.category}</span>
                </div>
                <h3>{p.title}</h3>
                <p>{p.content}</p>
                {p.imageUrl ? <img className="feed-image" src={p.imageUrl} alt={p.title} /> : null}
                {(p.actionLink || isOwner) && (
                  <div className="feed-card-foot">
                    {p.actionLink ? (
                      <a className="btn-blue small" href={p.actionLink} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
                        Open link ↗
                      </a>
                    ) : (
                      <span />
                    )}
                    {isOwner && (
                      <button type="button" className="btn-ghost small" onClick={() => deletePost(p._id)}>
                        Delete
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <p className="empty">No updates in this category yet.</p>
      )}
    </section>
  );
}

function SettingsView({ session, user, focusSection }) {
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [showCur, setShowCur] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [facultyList, setFacultyList] = useState([]);

  useEffect(() => {
    api('/faculty', {}, session.token)
      .then((rows) => setFacultyList(Array.isArray(rows) ? rows : []))
      .catch(() => setFacultyList([{ _id: 'f1', name: 'Shamnath M', email: 'shamnath243@gmail.com' }]));
  }, []);

  const changePassword = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    setErr('');
    try {
      const res = await api('/auth/password', { method: 'PATCH', body: JSON.stringify(pw) }, session.token);
      setMsg(res.message || 'Password updated successfully.');
      setPw({ currentPassword: '', newPassword: '' });
    } catch (error) {
      setErr(error.message);
    }
    setBusy(false);
  };

  return (
    <section className="content">
      <div className="settings-grid">
        <form className="settings-card" onSubmit={changePassword}>
          <h3>Change Password</h3>
          <p>Update your account password anytime to keep your CampusHub workspace secure.</p>
          <label>
            Current password
            <div className="password-wrap">
              <input
                required
                minLength={8}
                type={showCur ? 'text' : 'password'}
                value={pw.currentPassword}
                onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })}
              />
              <button type="button" className="eye-btn" onClick={() => setShowCur(!showCur)} aria-label="Toggle current password">
                <EyeIcon open={showCur} />
              </button>
            </div>
          </label>
          <label>
            New password
            <div className="password-wrap">
              <input
                required
                minLength={8}
                type={showNew ? 'text' : 'password'}
                value={pw.newPassword}
                onChange={(e) => setPw({ ...pw, newPassword: e.target.value })}
              />
              <button type="button" className="eye-btn" onClick={() => setShowNew(!showNew)} aria-label="Toggle new password">
                <EyeIcon open={showNew} />
              </button>
            </div>
          </label>
          {err && <p className="error">{err}</p>}
          {msg && <p className="success-banner">{msg}</p>}
          <button className="primary full" style={{ marginTop: '1rem' }} disabled={busy}>
            {busy ? 'Updating…' : 'Update password'}
          </button>
        </form>

        <div className="settings-card" style={focusSection === 'contact' ? { borderColor: 'var(--blue-600)' } : undefined}>
          <h3>Faculty Assigned &amp; Contact</h3>
          <p>Reach out to your campus faculty or academic coordinator for assessment queries and reviews.</p>
          <div className="faculty-list">
            {facultyList.length ? (
              facultyList.map((f) => (
                <div className="faculty-item" key={f._id || f.email}>
                  <div>
                    <strong>{f.name}</strong>
                    <small>{f.email}</small>
                  </div>
                  <a href={`mailto:${f.email}`}>Email ↗</a>
                </div>
              ))
            ) : (
              <div className="faculty-item">
                <div>
                  <strong>CampusHub Academic Support</strong>
                  <small>shamnath243@gmail.com</small>
                </div>
                <a href="mailto:shamnath243@gmail.com">Email ↗</a>
              </div>
            )}
          </div>
        </div>

        <div className="settings-card" style={focusSection === 'about' ? { borderColor: 'var(--blue-600)' } : undefined}>
          <h3>About CampusHub</h3>
          <p>
            CampusHub is an integrated academic assessment and coding evaluation platform built for students and faculty.
          </p>
          <div className="faculty-list">
            <div className="faculty-item">
              <div>
                <strong>Signed in as</strong>
                <small>{user.name} · {user.email}</small>
              </div>
              <span className="role-chip" style={{ margin: 0 }}>{user.role || 'student'}</span>
            </div>
            <div className="faculty-item">
              <div>
                <strong>Founder &amp; Developer</strong>
                <small>Shamnath M · Vel Tech Multi Tech</small>
              </div>
              <a href="mailto:shamnath243@gmail.com">Contact ↗</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function EvalRow({ x, session }) {
  const [score, setScore] = useState(x.manualScore);
  const [feedback, setFeedback] = useState(x.feedback || '');
  const [state, setState] = useState('');
  const reviewQuestions = (x.assessmentId?.questions || []).filter((q) => q.type === 'coding' || q.type === 'short');

  const save = async () => {
    try {
      await api(
        '/submissions/' + x._id + '/evaluate',
        { method: 'PATCH', body: JSON.stringify({ manualScore: Number(score), feedback }) },
        session.token
      );
      setState('✓ Evaluated');
    } catch (e) {
      setState(e.message);
    }
  };

  return (
    <article>
      <div>
        <h3>{x.studentId?.name || 'Student'}</h3>
        <p>
          {x.studentId?.email} · Auto score {x.autoScore}/{x.totalPoints}
        </p>
        {reviewQuestions.map((q) => {
          const answer = (x.answers || []).find((a) => String(a.questionId) === String(q._id));
          if (q.type === 'short') {
            return (
              <details className="code-review" key={q._id} open>
                <summary>Short Answer · {q.points} pts</summary>
                <p className="code-question">{q.prompt}</p>
                <p style={{ marginTop: '0.5rem', color: 'var(--text-primary)' }}>
                  {answer?.value || 'No answer submitted.'}
                </p>
              </details>
            );
          }
          const execSummary = answer?.execution
            ? `${answer.execution.passed}/${answer.execution.total} passed`
            : 'Not run';
          return (
            <details className="code-review" key={q._id} open>
              <summary>
                <span>Submitted Code · {LANG_META[answer?.language]?.name || 'Not selected'}</span>
                <span className={`score-pill ${answer?.execution?.passed === answer?.execution?.total && answer?.execution?.total ? 'good' : 'warn'}`}>
                  {execSummary}
                </span>
              </summary>
              <p className="code-question">{q.prompt}</p>
              <pre>{answer?.code || answer?.value || 'No code submitted.'}</pre>
              <Execution value={answer} />
            </details>
          );
        })}
      </div>
      <label>
        Manual score
        <input type="number" min="0" value={score} onChange={(e) => setScore(e.target.value)} />
      </label>
      <label>
        Feedback
        <textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Give constructive feedback…" />
      </label>
      <button className="green" onClick={save}>
        {state || 'Save evaluation'}
      </button>
    </article>
  );
}

function Evaluate({ session, items }) {
  const [id, setId] = useState('');
  const [l, setL] = useState([]);
  const [msg, setMsg] = useState('Choose an assessment to load submissions.');

  const load = async () => {
    try {
      setL(await api('/assessments/' + id + '/submissions', {}, session.token));
      setMsg('');
    } catch (e) {
      setMsg(e.message);
    }
  };

  return (
    <section className="content evaluate">
      <div>
        <select value={id} onChange={(e) => setId(e.target.value)}>
          <option value="">Select assessment</option>
          {items.map((x) => (
            <option key={x._id} value={x._id}>
              {x.title}
            </option>
          ))}
        </select>
        <button className="primary small" onClick={load}>
          Load submissions
        </button>
      </div>
      {msg && <p className="empty">{msg}</p>}
      {l.map((x) => (
        <EvalRow key={x._id} x={x} session={session} />
      ))}
    </section>
  );
}

function Shell({ session, logout }) {
  const [tab, setTab] = useState('overview');
  const [settingsSection, setSettingsSection] = useState('password');
  const [editing, setEditing] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [note, setNote] = useState('');
  const [attempt, setAttempt] = useState(null);

  const user = session.user || {};
  const name = typeof user.name === 'string' && user.name.trim() ? user.name.trim() : 'Campus member';
  const faculty = user.role === 'faculty';

  const load = () =>
    api('/assessments', {}, session.token)
      .then((x) => {
        setItems(Array.isArray(x.items) ? x.items : []);
        setNote('');
      })
      .catch(() => {
        setItems(demos);
        setNote('Demo data is shown until MongoDB is configured.');
      });

  useEffect(() => {
    load();
  }, []);

  if (attempt) {
    return (
      <Attempt
        session={session}
        data={attempt}
        done={() => {
          setAttempt(null);
          setTab('history');
        }}
      />
    );
  }

  const start = async (x) => {
    if (x.demo) {
      return setAttempt({
        attempt: { _id: 'demo', expiresAt: new Date(Date.now() + x.durationMinutes * 60000) },
        assessment: { ...x, questions: qs },
        demo: true,
      });
    }
    try {
      setAttempt(await api('/assessments/' + x._id + '/attempt', { method: 'POST' }, session.token));
    } catch (e) {
      alert(e.message);
    }
  };

  const publish = async (id) => {
    try {
      await api('/assessments/' + id + '/publish', { method: 'PATCH' }, session.token);
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleEditDraft = (item) => {
    setEditing(item);
    setTab('create');
  };

  const nav = faculty
    ? [
        ['overview', 'Overview'],
        ['create', 'Create assessment'],
        ['assessments', 'My assessments'],
        ['evaluate', 'Evaluate'],
        ['updates', 'Updates'],
      ]
    : [
        ['overview', 'Overview'],
        ['assessments', 'Assessments'],
        ['history', 'My results'],
        ['updates', 'Updates'],
      ];

  const openSettings = (section) => {
    setSettingsSection(section);
    setTab('settings');
    setProfileOpen(false);
  };

  return (
    <main className="shell">
      <aside>
        <Logo subtitle="Academic Services" />
        <small>{faculty ? 'FACULTY PORTAL' : 'STUDENT PORTAL'}</small>
        {nav.map((x) => (
          <button
            className={`nav-item ${tab === x[0] ? 'active' : ''}`}
            onClick={() => {
              if (x[0] === 'create') setEditing(null);
              setTab(x[0]);
            }}
            key={x[0]}
          >
            <NavIcon id={x[0]} />
            <span>{x[1]}</span>
          </button>
        ))}

        <div className="sidebar-footer">
          <button
            className={`sidebar-subbtn ${tab === 'settings' ? 'active' : ''}`}
            onClick={() => openSettings('password')}
          >
            <NavIcon id="settings" />
            <span>Settings</span>
          </button>
          <button className="logout" onClick={logout}>
            Log out
          </button>
        </div>
      </aside>

      <section className="work" onClick={() => profileOpen && setProfileOpen(false)}>
        <header>
          <div>
            <small>CAMPUS HUB</small>
            <h2>
              {tab === 'create'
                ? editing
                  ? 'Edit draft assessment'
                  : 'Create an assessment'
                : tab === 'evaluate'
                ? 'Evaluate submissions'
                : tab === 'history'
                ? 'Assessment Results & Analytics'
                : tab === 'updates'
                ? 'Campus Updates & Feed'
                : tab === 'settings'
                ? 'Settings & Support'
                : tab === 'assessments'
                ? faculty
                  ? 'My assessments'
                  : 'Available assessments'
                : 'Welcome back, ' + name.split(' ')[0]}
            </h2>
          </div>

          <div className="profile-menu-wrap" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="profile-trigger" onClick={() => setProfileOpen(!profileOpen)}>
              <span className="profile-avatar-sm">{name[0].toUpperCase()}</span>
              <span>{name.split(' ')[0]}</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>▾</span>
            </button>

            {profileOpen && (
              <div className="profile-popover">
                <div className="profile-popover-head">
                  <span className="profile-avatar-sm">{name[0].toUpperCase()}</span>
                  <div>
                    <strong>{name}</strong>
                    <span className="role-chip" style={{ marginTop: '0.3rem' }}>
                      Signed in as: {user.role || 'student'}
                    </span>
                  </div>
                </div>
                <div className="profile-popover-actions">
                  <button type="button" className="danger" onClick={logout}>
                    Log out
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        <div className="mobile-tabs">
          {nav.map((x) => (
            <button
              key={x[0]}
              className={tab === x[0] ? 'active' : ''}
              onClick={() => {
                if (x[0] === 'create') setEditing(null);
                setTab(x[0]);
              }}
            >
              {x[1]}
            </button>
          ))}
          <button className={tab === 'settings' ? 'active' : ''} onClick={() => openSettings('password')}>
            Settings
          </button>
        </div>

        {note && <p className="notice">Note: {note}</p>}
        {tab === 'create' ? (
          <Create
            session={session}
            editing={editing}
            cancelEdit={() => {
              setEditing(null);
              setTab('assessments');
            }}
            done={() => {
              setEditing(null);
              load();
              setTab('assessments');
            }}
          />
        ) : tab === 'evaluate' ? (
          <Evaluate session={session} items={items} />
        ) : tab === 'history' ? (
          <History session={session} />
        ) : tab === 'updates' ? (
          <UpdatesFeed session={session} faculty={faculty} user={user} />
        ) : tab === 'settings' ? (
          <SettingsView session={session} user={user} focusSection={settingsSection} />
        ) : (
          <Overview
            items={items}
            faculty={faculty}
            tab={setTab}
            start={start}
            publish={publish}
            onEdit={handleEditDraft}
            showHero={tab === 'overview'}
          />
        )}
      </section>
    </main>
  );
}

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { failed: true, message: error?.message || 'Unknown interface error' };
  }
  componentDidCatch(error, info) {
    console.error('Campus Hub UI error:', error, info);
  }
  render() {
    return this.state.failed ? (
      <main className="app-error">
        <Logo />
        <h1>We could not open your workspace.</h1>
        <p>{this.state.message}</p>
        <p className="error-hint">
          This local diagnostic is safe to share. It does not include passwords, tokens, or database credentials.
        </p>
        <button
          className="primary"
          onClick={() => {
            localStorage.removeItem('campus-session');
            location.reload();
          }}
        >
          Clear session and return to sign in
        </button>
      </main>
    ) : (
      this.props.children
    );
  }
}

export default function App() {
  const [screen, setScreen] = useState('landing');
  const [session, setSession] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('campus-session'));
      return saved && saved.token && saved.user && typeof saved.user.name === 'string' ? saved : null;
    } catch {
      return null;
    }
  });
  const [founder, setFounder] = useState(false);

  const logged = (response) => {
    if (!response?.token || !response?.user || typeof response.user.name !== 'string') {
      throw new Error('The server returned an incomplete sign-in response.');
    }
    const next = {
      token: response.token,
      user: {
        id: response.user.id,
        name: response.user.name,
        role: response.user.role,
        email: response.user.email,
      },
    };
    localStorage.setItem('campus-session', JSON.stringify(next));
    setSession(next);
    setScreen('app');
  };

  const logout = () => {
    localStorage.removeItem('campus-session');
    setSession(null);
    setScreen('landing');
  };

  return (
    <AppErrorBoundary>
      {session ? (
        <Shell session={session} logout={logout} />
      ) : screen === 'auth' ? (
        <Auth back={() => setScreen('landing')} logged={logged} />
      ) : (
        <Landing go={() => setScreen('auth')} founder={() => setFounder(true)} />
      )}
      {founder && <Founder close={() => setFounder(false)} />}
    </AppErrorBoundary>
  );
}

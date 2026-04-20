/* ===================================================
   PPL Ground School — Application Logic
   =================================================== */

const App = (() => {

  // ── State ───────────────────────────────────────────
  const state = {
    currentTopic: null,
    currentView: 'home',      // home | topic | lesson | quiz
    currentLesson: null,
    quiz: {
      questions: [],
      current: 0,
      score: 0,
      answered: false,
    },
    progress: {},  // { topicId: { lessons: Set, quizBest: number } }
  };

  // ── Init ────────────────────────────────────────────
  function init() {
    loadProgress();
    buildSidebar();
    buildHomeCards();
    renderHome();
  }

  // ── Progress persistence ─────────────────────────────
  function loadProgress() {
    try {
      const saved = localStorage.getItem('ppl_progress');
      if (saved) {
        const raw = JSON.parse(saved);
        // Re-hydrate Sets
        for (const [tid, data] of Object.entries(raw)) {
          state.progress[tid] = {
            lessons: new Set(data.lessons || []),
            quizBest: data.quizBest || 0,
          };
        }
      }
    } catch (e) { /* ignore */ }
  }

  function saveProgress() {
    try {
      const serialised = {};
      for (const [tid, data] of Object.entries(state.progress)) {
        serialised[tid] = {
          lessons: [...data.lessons],
          quizBest: data.quizBest,
        };
      }
      localStorage.setItem('ppl_progress', JSON.stringify(serialised));
    } catch (e) { /* ignore */ }
  }

  function markLessonRead(topicId, lessonId) {
    if (!state.progress[topicId]) state.progress[topicId] = { lessons: new Set(), quizBest: 0 };
    state.progress[topicId].lessons.add(lessonId);
    saveProgress();
    updateSidebarProgress();
  }

  function recordQuizScore(topicId, score) {
    if (!state.progress[topicId]) state.progress[topicId] = { lessons: new Set(), quizBest: 0 };
    if (score > state.progress[topicId].quizBest) {
      state.progress[topicId].quizBest = score;
    }
    saveProgress();
  }

  function getTopicProgress(topicId) {
    const topic = PPL_DATA.topics.find(t => t.id === topicId);
    if (!topic) return 0;
    const p = state.progress[topicId];
    if (!p) return 0;
    const total = topic.lessons.length;
    const done = p.lessons.size;
    return total > 0 ? Math.round((done / total) * 100) : 0;
  }

  // ── Build Sidebar ────────────────────────────────────
  function buildSidebar() {
    const sidebar = document.getElementById('sidebar');
    sidebar.innerHTML = `<div class="sidebar-label">Topics</div>`;

    PPL_DATA.topics.forEach(topic => {
      const item = document.createElement('div');
      item.className = 'topic-item';
      item.dataset.id = topic.id;
      item.innerHTML = `
        <span class="t-icon">${topic.icon}</span>
        <div class="t-info">
          <div class="t-title">${topic.title}</div>
          <div class="t-sub">${topic.subtitle}</div>
          <div class="progress-wrap">
            <div class="progress-bar-bg">
              <div class="progress-bar-fill" id="prog-${topic.id}" style="width:0%"></div>
            </div>
          </div>
        </div>
      `;
      item.addEventListener('click', () => navigateTopic(topic.id));
      sidebar.appendChild(item);
    });
    updateSidebarProgress();
  }

  function updateSidebarProgress() {
    PPL_DATA.topics.forEach(topic => {
      const bar = document.getElementById(`prog-${topic.id}`);
      if (bar) bar.style.width = getTopicProgress(topic.id) + '%';
    });
  }

  function setActiveSidebarItem(topicId) {
    document.querySelectorAll('.topic-item').forEach(el => {
      el.classList.toggle('active', el.dataset.id === topicId);
    });
  }

  // ── Build home cards ─────────────────────────────────
  function buildHomeCards() {
    const grid = document.getElementById('homeTopicCards');
    const totalLessons = PPL_DATA.topics.reduce((a, t) => a + t.lessons.length, 0);
    const totalQuestions = PPL_DATA.topics.reduce((a, t) => a + t.quizzes.length, 0);

    document.getElementById('statLessons').textContent = totalLessons;
    document.getElementById('statQuestions').textContent = totalQuestions;
    document.getElementById('statTopics').textContent = PPL_DATA.topics.length;

    PPL_DATA.topics.forEach(topic => {
      const card = document.createElement('div');
      card.className = 'topic-card';
      card.innerHTML = `
        <div class="tc-icon">${topic.icon}</div>
        <div class="tc-title">${topic.title}</div>
        <div class="tc-sub">${topic.subtitle}</div>
        <div class="tc-meta">${topic.lessons.length} lessons · ${topic.quizzes.length} questions</div>
      `;
      card.addEventListener('click', () => navigateTopic(topic.id));
      grid.appendChild(card);
    });
  }

  // ── Navigation ───────────────────────────────────────
  function renderHome() {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById('viewHome').classList.add('active');
    document.querySelectorAll('.topic-item').forEach(el => el.classList.remove('active'));
    state.currentView = 'home';
    state.currentTopic = null;
  }

  function navigateTopic(topicId) {
    const topic = PPL_DATA.topics.find(t => t.id === topicId);
    if (!topic) return;
    state.currentTopic = topic;
    state.currentView = 'topic';

    setActiveSidebarItem(topicId);

    // Build topic view
    const view = document.getElementById('viewTopic');
    view.innerHTML = `
      <div class="breadcrumb">
        <button class="breadcrumb-link" onclick="App.renderHome()">Home</button>
        <span class="breadcrumb-sep">›</span>
        <span>${topic.title}</span>
      </div>
      <div class="section-header">
        <div>
          <div class="section-title">${topic.icon} ${topic.title}</div>
          <div class="section-subtitle">${topic.subtitle} — ${topic.lessons.length} lessons · ${topic.quizzes.length} practice questions</div>
        </div>
      </div>
      <div class="tab-row">
        <button class="tab-btn active" id="tabLessons" onclick="App.showTab('lessons')">📖 Lessons</button>
        <button class="tab-btn" id="tabQuiz" onclick="App.showTab('quiz')">⚡ Quiz</button>
      </div>
      <div id="tabContentLessons">
        <div class="lesson-list" id="lessonList"></div>
      </div>
      <div id="tabContentQuiz" style="display:none">
        <div class="quiz-container" id="quizContainer"></div>
      </div>
    `;

    buildLessonList(topic);

    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    view.classList.add('active');
  }

  function buildLessonList(topic) {
    const list = document.getElementById('lessonList');
    const p = state.progress[topic.id] || { lessons: new Set() };
    list.innerHTML = '';
    topic.lessons.forEach((lesson, i) => {
      const done = p.lessons.has(lesson.id);
      const item = document.createElement('div');
      item.className = 'lesson-item';
      item.innerHTML = `
        <span class="lesson-num">0${i + 1}</span>
        <div>
          <div class="lesson-title">${lesson.title}</div>
        </div>
        <span class="lesson-arrow">${done ? '✓' : '›'}</span>
      `;
      if (done) item.style.borderColor = 'rgba(16,185,129,0.3)';
      item.addEventListener('click', () => navigateLesson(topic, lesson));
      list.appendChild(item);
    });
  }

  function showTab(tab) {
    const isLesson = tab === 'lessons';
    document.getElementById('tabContentLessons').style.display = isLesson ? 'block' : 'none';
    document.getElementById('tabContentQuiz').style.display = isLesson ? 'none' : 'block';
    document.getElementById('tabLessons').classList.toggle('active', isLesson);
    document.getElementById('tabQuiz').classList.toggle('active', !isLesson);
    if (!isLesson) startQuiz(state.currentTopic);
  }

  function navigateLesson(topic, lesson) {
    state.currentLesson = lesson;
    state.currentView = 'lesson';

    const view = document.getElementById('viewTopic');
    view.innerHTML = `
      <div class="breadcrumb">
        <button class="breadcrumb-link" onclick="App.renderHome()">Home</button>
        <span class="breadcrumb-sep">›</span>
        <button class="breadcrumb-link" onclick="App.navigateTopic('${topic.id}')">${topic.title}</button>
        <span class="breadcrumb-sep">›</span>
        <span>${lesson.title}</span>
      </div>
      <div class="lesson-content">
        <h2 style="font-family:'Bebas Neue',sans-serif;font-size:1.9rem;color:var(--cloud);letter-spacing:0.04em;margin-bottom:20px;">${lesson.title}</h2>
        ${lesson.content}
      </div>
      <div style="margin-top:20px;display:flex;gap:10px;flex-wrap:wrap;">
        <button class="btn btn-primary" onclick="App.markAndBack('${topic.id}','${lesson.id}')">✓ Mark as Read & Back</button>
        <button class="btn btn-outline" onclick="App.navigateTopic('${topic.id}')">← Back to ${topic.title}</button>
      </div>
    `;

    window.scrollTo(0, 0);
    markLessonRead(topic.id, lesson.id);
  }

  function markAndBack(topicId, lessonId) {
    markLessonRead(topicId, lessonId);
    navigateTopic(topicId);
  }

  // ── Quiz engine ──────────────────────────────────────
  function startQuiz(topic) {
    const qs = [...topic.quizzes].sort(() => Math.random() - 0.5);
    state.quiz = { questions: qs, current: 0, score: 0, answered: false };
    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    const { questions, current } = state.quiz;
    const container = document.getElementById('quizContainer');
    if (!container) return;

    if (current >= questions.length) {
      renderScoreScreen();
      return;
    }

    const q = questions[current];
    const total = questions.length;
    const pct = Math.round((current / total) * 100);
    const letters = ['A', 'B', 'C', 'D'];

    container.innerHTML = `
      <div class="quiz-progress">
        <div class="quiz-progress-track">
          <div class="quiz-progress-fill" style="width:${pct}%"></div>
        </div>
        <div class="quiz-progress-label">Q${current + 1} of ${total}</div>
      </div>
      <div class="quiz-card">
        <div class="quiz-q-num">Question ${current + 1}</div>
        <div class="quiz-question">${q.q}</div>
        <div class="quiz-options" id="quizOptions">
          ${q.options.map((opt, i) => `
            <button class="quiz-option" onclick="App.selectAnswer(${i})" id="opt-${i}">
              <span class="option-letter">${letters[i]}</span>
              <span>${opt}</span>
            </button>
          `).join('')}
        </div>
        <div class="quiz-explanation" id="quizExplanation">${q.explanation}</div>
        <div class="quiz-actions">
          <button class="btn btn-primary" id="nextBtn" onclick="App.nextQuestion()" style="display:none">
            ${current + 1 === total ? 'See Results →' : 'Next Question →'}
          </button>
          <button class="btn btn-outline" onclick="App.showTab('lessons')">← Back to Lessons</button>
        </div>
      </div>
    `;

    state.quiz.answered = false;
  }

  function selectAnswer(index) {
    if (state.quiz.answered) return;
    state.quiz.answered = true;

    const q = state.quiz.questions[state.quiz.current];
    const correct = q.answer;
    const isCorrect = index === correct;
    if (isCorrect) state.quiz.score++;

    // Style options
    document.querySelectorAll('.quiz-option').forEach((btn, i) => {
      btn.disabled = true;
      if (i === correct) btn.classList.add('correct');
      else if (i === index && !isCorrect) btn.classList.add('incorrect');
    });

    document.getElementById('quizExplanation').classList.add('visible');
    document.getElementById('nextBtn').style.display = 'inline-flex';
  }

  function nextQuestion() {
    state.quiz.current++;
    renderQuizQuestion();
  }

  function renderScoreScreen() {
    const { score, questions } = state.quiz;
    const total = questions.length;
    const pct = Math.round((score / total) * 100);
    const pass = pct >= 75;
    const container = document.getElementById('quizContainer');

    recordQuizScore(state.currentTopic.id, pct);
    updateSidebarProgress();

    const msgs = {
      pass: ["Excellent work! Ready for the real exam.", "Cleared for solo navigation!", "Outstanding airmanship.", "Check ride approved!"],
      fail: ["Study the explanations and try again.", "Review the lessons and retake.", "Keep at it — you'll get there!", "More ground school time needed."]
    };
    const msg = pass ? msgs.pass[Math.floor(Math.random() * msgs.pass.length)] : msgs.fail[Math.floor(Math.random() * msgs.fail.length)];

    container.innerHTML = `
      <div class="score-screen">
        <div class="score-ring ${pass ? 'pass' : 'fail'}">${pct}%</div>
        <div class="score-title">${pass ? '✈️ Pass' : '📖 Keep Studying'}</div>
        <div class="score-msg">${msg}</div>
        <div class="score-breakdown">
          <div class="score-stat"><div class="score-stat-num g">${score}</div><div class="score-stat-label">Correct</div></div>
          <div class="score-stat"><div class="score-stat-num r">${total - score}</div><div class="score-stat-label">Incorrect</div></div>
          <div class="score-stat"><div class="score-stat-num">${total}</div><div class="score-stat-label">Total</div></div>
        </div>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
          <button class="btn btn-primary" onclick="App.startQuiz(App.currentTopic())">↺ Retake Quiz</button>
          <button class="btn btn-outline" onclick="App.showTab('lessons')">📖 Back to Lessons</button>
        </div>
      </div>
    `;
  }

  // ── Public API ───────────────────────────────────────
  return {
    init,
    renderHome,
    navigateTopic,
    showTab,
    selectAnswer,
    nextQuestion,
    markAndBack,
    startQuiz: (topic) => { startQuiz(topic); },
    currentTopic: () => state.currentTopic,
  };

})();

document.addEventListener('DOMContentLoaded', () => App.init());

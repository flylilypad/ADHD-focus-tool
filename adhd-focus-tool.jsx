import { useState, useEffect, useRef, useCallback } from "react";

const CHORES = [
  { id: 1, emoji: "🍽️", label: "Wash up / dishes", minutes: 10 },
  { id: 2, emoji: "🧹", label: "Quick floor sweep", minutes: 8 },
  { id: 3, emoji: "🛏️", label: "Make the bed", minutes: 5 },
  { id: 4, emoji: "🧺", label: "Put on laundry", minutes: 5 },
  { id: 5, emoji: "🧺", label: "Fold laundry", minutes: 10 },
  { id: 6, emoji: "🗑️", label: "Take out bins", minutes: 3 },
  { id: 7, emoji: "🧽", label: "Wipe kitchen surfaces", minutes: 5 },
  { id: 8, emoji: "🚿", label: "Quick bathroom wipe", minutes: 7 },
  { id: 9, emoji: "📦", label: "Clear one surface", minutes: 10 },
  { id: 10, emoji: "🌿", label: "Water plants", minutes: 4 },
  { id: 11, emoji: "🐾", label: "Feed / tend to pet", minutes: 5 },
  { id: 12, emoji: "📬", label: "Sort mail / post", minutes: 5 },
];

const ENCOURAGEMENTS = [
  "You absolute legend! ✨",
  "That's one less thing. Huge win! 🏆",
  "Look at you GO! 🚀",
  "Nailed it. Genuinely proud. 💛",
  "Done! Your brain did the thing! 🧠✨",
  "YES! That's what I'm talking about! 🎉",
  "You showed up. That matters so much. 🌟",
  "One task at a time. And you just did one. 💪",
];

const NUDGES = [
  "Hey. Just one tiny thing. That's all.",
  "You don't have to do everything. Just this.",
  "5 minutes. You can do 5 minutes.",
  "Future you will be so grateful. Promise.",
  "Pick one. Any one. Just start.",
  "The phone will still be there after. The dishes won't wash themselves though 👀",
  "You've got this. I believe in you.",
];

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function getRandomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

const CONFETTI_COLORS = ["#f9c74f","#f8961e","#90be6d","#43aa8b","#577590","#f3722c","#ff6b6b"];

function Confetti({ active }) {
  const pieces = Array.from({ length: 30 }, (_, i) => i);
  if (!active) return null;
  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 100 }}>
      {pieces.map(i => (
        <div key={i} style={{
          position: "absolute",
          left: `${Math.random() * 100}%`,
          top: `-10px`,
          width: `${6 + Math.random() * 8}px`,
          height: `${6 + Math.random() * 8}px`,
          background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          borderRadius: Math.random() > 0.5 ? "50%" : "2px",
          animation: `confettiFall ${1.5 + Math.random() * 2}s ease-in forwards`,
          animationDelay: `${Math.random() * 0.5}s`,
          transform: `rotate(${Math.random() * 360}deg)`,
        }} />
      ))}
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState("home"); // home | picker | timer | done | celebrate
  const [customTasks, setCustomTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [newTaskMinutes, setNewTaskMinutes] = useState(5);
  const [selectedTask, setSelectedTask] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [running, setRunning] = useState(false);
  const [completedToday, setCompletedToday] = useState([]);
  const [encouragement, setEncouragement] = useState("");
  const [nudge, setNudge] = useState("");
  const [confetti, setConfetti] = useState(false);
  const [allTasks, setAllTasks] = useState(CHORES);
  const [showAddTask, setShowAddTask] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    setNudge(getRandomFrom(NUDGES));
  }, []);

  useEffect(() => {
    if (running && secondsLeft > 0) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft(s => {
          if (s <= 1) {
            clearInterval(intervalRef.current);
            setRunning(false);
            handleTaskComplete();
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, secondsLeft]);

  function handlePickTask(task) {
    setSelectedTask(task);
    setSecondsLeft(task.minutes * 60);
    setRunning(false);
    setScreen("timer");
  }

  function handleStartTimer() {
    setRunning(true);
  }

  function handlePauseTimer() {
    setRunning(false);
  }

  function handleTaskComplete() {
    const msg = getRandomFrom(ENCOURAGEMENTS);
    setEncouragement(msg);
    setCompletedToday(prev => [...prev, selectedTask]);
    setConfetti(true);
    setTimeout(() => setConfetti(false), 3000);
    setScreen("celebrate");
  }

  function handleAddCustomTask() {
    if (!newTask.trim()) return;
    const task = {
      id: Date.now(),
      emoji: "⭐",
      label: newTask.trim(),
      minutes: newTaskMinutes,
      custom: true,
    };
    setAllTasks(prev => [...prev, task]);
    setNewTask("");
    setNewTaskMinutes(5);
    setShowAddTask(false);
  }

  function handleSkip() {
    setScreen("picker");
    setNudge(getRandomFrom(NUDGES));
  }

  const progress = selectedTask ? 1 - secondsLeft / (selectedTask.minutes * 60) : 0;
  const circumference = 2 * Math.PI * 80;

  const styles = `
    @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,500;0,9..144,700;1,9..144,400&family=DM+Sans:wght@300;400;500&display=swap');

    @keyframes confettiFall {
      to { transform: translateY(110vh) rotate(720deg); opacity: 0; }
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(16px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes popIn {
      0% { transform: scale(0.8); opacity: 0; }
      70% { transform: scale(1.05); }
      100% { transform: scale(1); opacity: 1; }
    }
    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.03); }
    }
    @keyframes wiggle {
      0%,100% { transform: rotate(-2deg); }
      50% { transform: rotate(2deg); }
    }
    @keyframes slideUp {
      from { transform: translateY(30px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #fdf6ee;
      font-family: 'DM Sans', sans-serif;
      min-height: 100vh;
    }
    .app {
      max-width: 430px;
      margin: 0 auto;
      min-height: 100vh;
      background: #fdf6ee;
      padding: 0 0 40px;
      position: relative;
      overflow: hidden;
    }
    .blob {
      position: fixed;
      border-radius: 50%;
      filter: blur(60px);
      opacity: 0.18;
      pointer-events: none;
      z-index: 0;
    }
    .blob1 { background: #f9c74f; width: 300px; height: 300px; top: -80px; right: -60px; }
    .blob2 { background: #90be6d; width: 250px; height: 250px; bottom: 50px; left: -80px; }
    .blob3 { background: #f3722c; width: 200px; height: 200px; top: 40%; right: -40px; }
    .content { position: relative; z-index: 1; padding: 0 24px; }
    h1 {
      font-family: 'Fraunces', serif;
      font-size: 2.2rem;
      font-weight: 700;
      color: #2d2013;
      line-height: 1.15;
    }
    h2 {
      font-family: 'Fraunces', serif;
      font-size: 1.5rem;
      font-weight: 500;
      color: #2d2013;
    }
    .header {
      padding: 40px 24px 20px;
      position: relative;
      z-index: 1;
    }
    .tagline {
      font-size: 0.95rem;
      color: #9b7e5a;
      margin-top: 6px;
      font-weight: 300;
    }
    .streak-bar {
      display: flex;
      gap: 8px;
      align-items: center;
      background: #fff8ee;
      border: 1.5px solid #f3d9b0;
      border-radius: 40px;
      padding: 8px 16px;
      margin: 16px 24px 0;
      position: relative; z-index: 1;
    }
    .streak-dot {
      width: 10px; height: 10px; border-radius: 50%;
      background: #e8d5b7;
    }
    .streak-dot.done { background: #f9c74f; }
    .streak-label { font-size: 0.8rem; color: #9b7e5a; margin-left: 4px; }
    .nudge-card {
      margin: 20px 24px 0;
      background: #fff3dc;
      border: 1.5px solid #f5d68a;
      border-radius: 18px;
      padding: 16px 20px;
      font-size: 1rem;
      color: #7a5c1e;
      font-style: italic;
      font-family: 'Fraunces', serif;
      position: relative; z-index: 1;
      animation: fadeIn 0.5s ease;
    }
    .section-title {
      font-size: 0.75rem;
      font-weight: 500;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #c49a5a;
      margin: 28px 24px 12px;
      position: relative; z-index: 1;
    }
    .task-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      padding: 0 24px;
      position: relative; z-index: 1;
    }
    .task-card {
      background: #fff;
      border: 1.5px solid #eddcbf;
      border-radius: 18px;
      padding: 18px 14px;
      cursor: pointer;
      transition: all 0.18s ease;
      animation: slideUp 0.4s ease both;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .task-card:hover {
      border-color: #f9c74f;
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(249,199,79,0.18);
    }
    .task-card:active { transform: scale(0.97); }
    .task-emoji { font-size: 1.6rem; }
    .task-name { font-size: 0.88rem; font-weight: 500; color: #2d2013; line-height: 1.3; }
    .task-mins { font-size: 0.75rem; color: #c49a5a; }
    .task-card.custom-card {
      border-style: dashed;
      border-color: #ddd;
      background: #fafafa;
      justify-content: center;
      align-items: center;
      text-align: center;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      border: none;
      border-radius: 40px;
      font-family: 'DM Sans', sans-serif;
      font-size: 1rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.18s ease;
      padding: 14px 28px;
    }
    .btn-primary {
      background: #2d2013;
      color: #fdf6ee;
      box-shadow: 0 4px 16px rgba(45,32,19,0.18);
    }
    .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(45,32,19,0.25); }
    .btn-primary:active { transform: scale(0.97); }
    .btn-secondary {
      background: #fff3dc;
      color: #7a5c1e;
      border: 1.5px solid #f5d68a;
    }
    .btn-ghost {
      background: transparent;
      color: #9b7e5a;
      font-size: 0.9rem;
    }
    .btn-danger {
      background: #fff0ee;
      color: #c0392b;
      border: 1.5px solid #f5c0ba;
    }
    .timer-screen {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 40px 24px;
      gap: 24px;
      position: relative; z-index: 1;
      animation: fadeIn 0.4s ease;
    }
    .timer-task-label {
      font-family: 'Fraunces', serif;
      font-size: 1.6rem;
      color: #2d2013;
      text-align: center;
      font-weight: 500;
    }
    .timer-emoji-big { font-size: 3rem; animation: wiggle 2s ease-in-out infinite; display: block; }
    .ring-wrapper {
      position: relative;
      width: 200px; height: 200px;
    }
    .ring-svg { transform: rotate(-90deg); }
    .ring-track { fill: none; stroke: #eddcbf; stroke-width: 8; }
    .ring-progress {
      fill: none; stroke: #f9c74f; stroke-width: 8;
      stroke-linecap: round;
      transition: stroke-dashoffset 0.5s linear;
    }
    .ring-time {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
    .time-display {
      font-family: 'Fraunces', serif;
      font-size: 2.8rem;
      font-weight: 700;
      color: #2d2013;
      line-height: 1;
    }
    .time-sub { font-size: 0.75rem; color: #c49a5a; }
    .timer-actions { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%; }
    .timer-hint {
      font-size: 0.85rem;
      color: #9b7e5a;
      text-align: center;
      font-style: italic;
      font-family: 'Fraunces', serif;
    }
    .celebrate-screen {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 60px 24px 40px;
      gap: 20px;
      text-align: center;
      animation: fadeIn 0.5s ease;
      position: relative; z-index: 1;
    }
    .celebrate-emoji { font-size: 5rem; animation: popIn 0.6s ease; }
    .celebrate-msg {
      font-family: 'Fraunces', serif;
      font-size: 1.8rem;
      font-weight: 700;
      color: #2d2013;
      line-height: 1.25;
      animation: popIn 0.6s ease 0.1s both;
    }
    .completed-list {
      width: 100%;
      background: #fff;
      border: 1.5px solid #eddcbf;
      border-radius: 18px;
      padding: 16px;
      animation: popIn 0.5s ease 0.2s both;
    }
    .completed-list-title {
      font-size: 0.7rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #c49a5a;
      margin-bottom: 10px;
    }
    .completed-item {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.88rem;
      color: #2d2013;
      padding: 4px 0;
    }
    .completed-item-check { color: #90be6d; font-size: 1rem; }
    .add-task-form {
      background: #fff;
      border: 1.5px solid #eddcbf;
      border-radius: 18px;
      padding: 20px;
      margin: 0 24px 16px;
      position: relative; z-index: 1;
      animation: slideUp 0.3s ease;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .input {
      border: 1.5px solid #eddcbf;
      border-radius: 12px;
      padding: 12px 14px;
      font-family: 'DM Sans', sans-serif;
      font-size: 0.95rem;
      color: #2d2013;
      background: #fdf6ee;
      width: 100%;
      outline: none;
    }
    .input:focus { border-color: #f9c74f; }
    .input-row { display: flex; gap: 10px; align-items: center; }
    .minutes-input { width: 70px; text-align: center; }
    .input-label { font-size: 0.8rem; color: #9b7e5a; white-space: nowrap; }
    .back-btn {
      position: absolute;
      top: 24px; left: 24px;
      z-index: 2;
      background: #fff;
      border: 1.5px solid #eddcbf;
      border-radius: 50%;
      width: 40px; height: 40px;
      display: flex; align-items: center; justify-content: center;
      cursor: pointer;
      font-size: 1.1rem;
      color: #9b7e5a;
      transition: all 0.15s;
    }
    .back-btn:hover { border-color: #f9c74f; color: #2d2013; }
    .done-for-now {
      font-size: 0.8rem;
      color: #9b7e5a;
      text-align: center;
      margin-top: 8px;
    }
    .home-cta {
      padding: 24px;
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
  `;

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        <div className="blob blob1" />
        <div className="blob blob2" />
        <div className="blob blob3" />
        <Confetti active={confetti} />

        {/* HOME */}
        {screen === "home" && (
          <>
            <div className="header">
              <h1>One Thing<br />at a Time</h1>
              <p className="tagline">for brains that need a gentle nudge 🧡</p>
            </div>

            <div className="streak-bar">
              {[...Array(5)].map((_, i) => (
                <div key={i} className={`streak-dot ${i < completedToday.length ? "done" : ""}`} />
              ))}
              <span className="streak-label">{completedToday.length} done today {completedToday.length > 0 ? "🌟" : ""}</span>
            </div>

            <div className="nudge-card">"{nudge}"</div>

            <div className="home-cta">
              <button className="btn btn-primary" style={{ width: "100%", fontSize: "1.1rem", padding: "18px" }}
                onClick={() => setScreen("picker")}>
                Pick a task →
              </button>
              {completedToday.length > 0 && (
                <button className="btn btn-ghost" style={{ width: "100%" }}
                  onClick={() => setScreen("celebrate")}>
                  See what I've done ✨
                </button>
              )}
            </div>

            {completedToday.length > 0 && (
              <div style={{ padding: "0 24px", position: "relative", zIndex: 1 }}>
                <div className="completed-list">
                  <p className="completed-list-title">Completed today</p>
                  {completedToday.map((t, i) => (
                    <div key={i} className="completed-item">
                      <span className="completed-item-check">✓</span>
                      <span>{t.emoji} {t.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* TASK PICKER */}
        {screen === "picker" && (
          <>
            <button className="back-btn" onClick={() => setScreen("home")}>←</button>
            <div className="header" style={{ paddingTop: "72px" }}>
              <h2>What's doable<br />right now?</h2>
              <p className="tagline">Pick whatever feels the least scary.</p>
            </div>

            <p className="section-title">Quick wins</p>
            <div className="task-grid">
              {allTasks.map((task, i) => (
                <div key={task.id} className="task-card"
                  style={{ animationDelay: `${i * 0.04}s` }}
                  onClick={() => handlePickTask(task)}>
                  <span className="task-emoji">{task.emoji}</span>
                  <span className="task-name">{task.label}</span>
                  <span className="task-mins">~{task.minutes} min</span>
                </div>
              ))}
              <div className="task-card custom-card" onClick={() => setShowAddTask(v => !v)}>
                <span style={{ fontSize: "1.8rem" }}>＋</span>
                <span className="task-name" style={{ color: "#9b7e5a", fontSize: "0.8rem" }}>Add your own</span>
              </div>
            </div>

            {showAddTask && (
              <div className="add-task-form" style={{ marginTop: "20px" }}>
                <p style={{ fontSize: "0.85rem", fontWeight: 500, color: "#2d2013" }}>Add a task</p>
                <input className="input" placeholder="e.g. Tidy the hallway..."
                  value={newTask} onChange={e => setNewTask(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleAddCustomTask()} />
                <div className="input-row">
                  <span className="input-label">Time needed:</span>
                  <input className="input minutes-input" type="number" min="1" max="60"
                    value={newTaskMinutes} onChange={e => setNewTaskMinutes(Number(e.target.value))} />
                  <span className="input-label">minutes</span>
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleAddCustomTask}>Add task</button>
                  <button className="btn btn-ghost" onClick={() => setShowAddTask(false)}>Cancel</button>
                </div>
              </div>
            )}
            <div style={{ height: 40 }} />
          </>
        )}

        {/* TIMER */}
        {screen === "timer" && selectedTask && (
          <>
            <button className="back-btn" onClick={() => { setRunning(false); setScreen("picker"); }}>←</button>
            <div className="timer-screen">
              <span className="timer-emoji-big">{selectedTask.emoji}</span>
              <p className="timer-task-label">{selectedTask.label}</p>

              <div className="ring-wrapper">
                <svg className="ring-svg" width="200" height="200" viewBox="0 0 200 200">
                  <circle className="ring-track" cx="100" cy="100" r="80" />
                  <circle className="ring-progress" cx="100" cy="100" r="80"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - progress)}
                    stroke={running ? "#f9c74f" : "#eddcbf"}
                  />
                </svg>
                <div className="ring-time">
                  <span className="time-display">{formatTime(secondsLeft)}</span>
                  <span className="time-sub">{running ? "in progress" : "ready to start"}</span>
                </div>
              </div>

              <p className="timer-hint">
                {running
                  ? "You're doing it. Don't stop now 🌟"
                  : secondsLeft === selectedTask.minutes * 60
                  ? "Take a breath. Then press go."
                  : "Paused. You're still doing great."}
              </p>

              <div className="timer-actions">
                {!running ? (
                  <button className="btn btn-primary" style={{ width: "100%", fontSize: "1.05rem", padding: "16px" }}
                    onClick={handleStartTimer}>
                    {secondsLeft === selectedTask.minutes * 60 ? "▶  Start timer" : "▶  Resume"}
                  </button>
                ) : (
                  <button className="btn btn-secondary" style={{ width: "100%" }}
                    onClick={handlePauseTimer}>
                    ⏸  Pause
                  </button>
                )}
                <button className="btn btn-ghost" onClick={handleTaskComplete}>
                  ✓ Mark as done early
                </button>
                <button className="btn btn-ghost" style={{ color: "#c0392b", fontSize: "0.82rem" }}
                  onClick={handleSkip}>
                  Skip this one
                </button>
              </div>
            </div>
          </>
        )}

        {/* CELEBRATE */}
        {screen === "celebrate" && (
          <div className="celebrate-screen">
            <span className="celebrate-emoji">🎉</span>
            <p className="celebrate-msg">{encouragement || "You did it!"}</p>
            <p style={{ color: "#9b7e5a", fontFamily: "Fraunces, serif", fontStyle: "italic" }}>
              {completedToday.length} task{completedToday.length !== 1 ? "s" : ""} done today
            </p>

            {completedToday.length > 0 && (
              <div className="completed-list">
                <p className="completed-list-title">Today's wins</p>
                {completedToday.map((t, i) => (
                  <div key={i} className="completed-item">
                    <span className="completed-item-check">✓</span>
                    <span>{t.emoji} {t.label}</span>
                  </div>
                ))}
              </div>
            )}

            <button className="btn btn-primary" style={{ width: "100%", fontSize: "1rem", padding: "16px" }}
              onClick={() => { setScreen("picker"); setNudge(getRandomFrom(NUDGES)); }}>
              Do one more thing →
            </button>
            <button className="btn btn-ghost" onClick={() => setScreen("home")}>
              Back to home
            </button>
            <p className="done-for-now">or close the tab — you've earned it 💛</p>
          </div>
        )}
      </div>
    </>
  );
}

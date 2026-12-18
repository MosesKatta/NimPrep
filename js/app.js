/**
 * NIMCET 2027 Command Center - Core Application Engine
 * Pure Vanilla JS (No build step, GitHub Pages ready)
 */
(function () {
  "use strict";

  const DATA = window.NIMCET_DATA;
  const { EXAM_CONFIG, UNITS, NODES, CURATED_LIBRARY } = DATA;

  const STORAGE_KEY = "nimcet_2027_cmd_v2";
  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ========================================================================
     1. UTILITIES
     ======================================================================== */
  const Utils = {
    escapeHtml(str) {
      if (str == null) return "";
      return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    },

    getTodayStr(offsetDays = 0) {
      const d = new Date();
      d.setDate(d.getDate() + offsetDays);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${y}-${m}-${day}`;
    },

    getPastDays(count) {
      const days = [];
      for (let i = count - 1; i >= 0; i--) days.push(this.getTodayStr(-i));
      return days;
    },

    daysBetween(isoA, isoB) {
      if (!isoA || !isoB) return 0;
      const a = new Date(isoA).setHours(0, 0, 0, 0);
      const b = new Date(isoB).setHours(0, 0, 0, 0);
      return Math.round((b - a) / (1000 * 60 * 60 * 24));
    },

    formatMMSS(totalSec) {
      const s = Math.max(0, Math.floor(totalSec));
      return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
    },

    uid(prefix = "id") {
      return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    },

    getYouTubeEmbedUrl(rawUrl) {
      if (!rawUrl || typeof rawUrl !== "string") return null;
      const trimmed = rawUrl.trim();
      try {
        const url = new URL(trimmed);
        const host = url.hostname.replace(/^www\./, "");
        if (host === "youtu.be") {
          const vid = url.pathname.slice(1).split("/")[0];
          if (vid) return `https://www.youtube.com/embed/${encodeURIComponent(vid)}?rel=0`;
        }
        if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
          if (url.pathname.startsWith("/embed/")) return trimmed;
          const listId = url.searchParams.get("list");
          const videoId = url.searchParams.get("v");
          if (videoId && listId) {
            return `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?list=${encodeURIComponent(listId)}&rel=0`;
          }
          if (listId) return `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(listId)}&rel=0`;
          if (videoId) return `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?rel=0`;
        }
      } catch (_) {
        return null;
      }
      return null;
    },

    renderMarkdown(md) {
      if (!md) return "<p class='card-subtitle'>No content.</p>";
      const escaped = this.escapeHtml(md);
      const codeBlocks = [];
      const text = escaped.replace(/```([\s\S]*?)```/g, (_, code) => {
        const idx = codeBlocks.length;
        codeBlocks.push(`<pre><code>${code.trim()}</code></pre>`);
        return `@@CODE_${idx}@@`;
      });

      const lines = text.split(/\r?\n/);
      const out = [];
      let inList = false;
      const inline = (line) =>
        line
          .replace(/`([^`]+)`/g, "<code>$1</code>")
          .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
          .replace(/\*([^*]+)\*/g, "<em>$1</em>");

      for (const raw of lines) {
        const line = raw.trim();
        if (line.startsWith("@@CODE_")) {
          if (inList) { out.push("</ul>"); inList = false; }
          out.push(line);
          continue;
        }
        if (/^###\s+/.test(line)) {
          if (inList) { out.push("</ul>"); inList = false; }
          out.push(`<h3>${inline(line.replace(/^###\s+/, ""))}</h3>`);
        } else if (/^##\s+/.test(line)) {
          if (inList) { out.push("</ul>"); inList = false; }
          out.push(`<h2>${inline(line.replace(/^##\s+/, ""))}</h2>`);
        } else if (/^#\s+/.test(line)) {
          if (inList) { out.push("</ul>"); inList = false; }
          out.push(`<h1>${inline(line.replace(/^#\s+/, ""))}</h1>`);
        } else if (/^>\s+/.test(line)) {
          if (inList) { out.push("</ul>"); inList = false; }
          out.push(`<blockquote>${inline(line.replace(/^>\s+/, ""))}</blockquote>`);
        } else if (/^[-*]\s+/.test(line)) {
          if (!inList) { out.push("<ul>"); inList = true; }
          out.push(`<li>${inline(line.replace(/^[-*]\s+/, ""))}</li>`);
        } else if (line === "") {
          if (inList) { out.push("</ul>"); inList = false; }
        } else {
          if (inList) { out.push("</ul>"); inList = false; }
          out.push(`<p>${inline(line)}</p>`);
        }
      }
      if (inList) out.push("</ul>");
      let html = out.join("\n");
      codeBlocks.forEach((b, i) => { html = html.replace(`@@CODE_${i}@@`, b); });
      return html;
    },

    parseBatchMCQs(rawText, defaultSubject = "math", defaultTopic = "General") {
      const trimmed = (rawText || "").trim();
      if (!trimmed) return [];
      if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
        const parsed = JSON.parse(trimmed);
        const arr = Array.isArray(parsed) ? parsed : [parsed];
        return arr
          .filter((q) => q && q.question && Array.isArray(q.options) && q.options.length >= 2)
          .map((q) => ({
            id: this.uid("q"),
            subject: EXAM_CONFIG.subjects[q.subject] ? q.subject : defaultSubject,
            topic: q.topic || defaultTopic,
            question: String(q.question).trim(),
            options: q.options.slice(0, 4).map((o) => String(o).trim()),
            correctIndex: Math.min(3, Math.max(0, Number(q.correctIndex ?? q.answer ?? 0))),
            explanation: String(q.explanation || "").trim()
          }));
      }
      const blocks = trimmed.split(/\n\s*\n+/);
      const results = [];
      for (const block of blocks) {
        const lines = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        const qObj = {
          id: this.uid("q"),
          subject: defaultSubject,
          topic: defaultTopic,
          question: "",
          options: [],
          correctIndex: 0,
          explanation: ""
        };
        for (const line of lines) {
          if (/^Q:/i.test(line)) qObj.question = line.replace(/^Q:\s*/i, "");
          else if (/^[A-D][):.]/i.test(line)) qObj.options.push(line.replace(/^[A-D][):.]\s*/i, ""));
          else if (/^ANS:/i.test(line)) {
            const val = line.replace(/^ANS:\s*/i, "").trim().toUpperCase();
            const map = { A: 0, B: 1, C: 2, D: 3 };
            qObj.correctIndex = map[val] !== undefined ? map[val] : (parseInt(val, 10) || 0);
          } else if (/^SUB:/i.test(line)) {
            const s = line.replace(/^SUB:\s*/i, "").trim().toLowerCase();
            if (EXAM_CONFIG.subjects[s]) qObj.subject = s;
          } else if (/^TOPIC:/i.test(line)) {
            qObj.topic = line.replace(/^TOPIC:\s*/i, "").trim() || defaultTopic;
          } else if (/^EXP:/i.test(line)) {
            qObj.explanation = line.replace(/^EXP:\s*/i, "").trim();
          }
        }
        if (qObj.question && qObj.options.length === 4) results.push(qObj);
      }
      return results;
    },

    toast(message, type = "info") {
      const container = document.getElementById("toast-container");
      if (!container) return;
      const el = document.createElement("div");
      el.className = `toast ${type}`;
      el.textContent = message;
      container.appendChild(el);
      setTimeout(() => el.remove(), 3400);
    },

    openModal(title, htmlContent, onMount) {
      const root = document.getElementById("modal-root");
      const titleEl = document.getElementById("modal-title");
      const bodyEl = document.getElementById("modal-body");
      if (!root || !titleEl || !bodyEl) return;
      titleEl.textContent = title;
      bodyEl.innerHTML = htmlContent;
      root.classList.remove("hidden");
      if (typeof onMount === "function") onMount(bodyEl);
    },

    closeModal() {
      const root = document.getElementById("modal-root");
      if (root) root.classList.add("hidden");
    }
  };

  /* ========================================================================
     2. WEB AUDIO FX & CANVAS CONFETTI
     ======================================================================== */
  const AudioFX = (function () {
    let ctx = null;
    function getCtx() {
      if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      }
      return ctx;
    }

    function tone(freq, duration, delay = 0, gainVal = 0.06, type = "sine") {
      const state = Storage.getState();
      if (!state.settings.soundEnabled || prefersReducedMotion()) return;
      try {
        const ac = getCtx();
        if (!ac) return;
        if (ac.state === "suspended") ac.resume();
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ac.currentTime + delay);
        gain.gain.setValueAtTime(0.0001, ac.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(gainVal, ac.currentTime + delay + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + delay + duration);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(ac.currentTime + delay);
        osc.stop(ac.currentTime + delay + duration + 0.02);
      } catch (_) {}
    }

    return {
      playTick() { tone(520, 0.07, 0, 0.04, "triangle"); },
      playSuccess() {
        tone(523.25, 0.14, 0, 0.06, "triangle");
        tone(659.25, 0.14, 0.08, 0.06, "triangle");
        tone(783.99, 0.24, 0.16, 0.07, "triangle");
      },
      playError() { tone(220, 0.18, 0, 0.05, "sawtooth"); }
    };
  })();

  const Confetti = (function () {
    let animId = null;
    function burst() {
      if (prefersReducedMotion()) return;
      const canvas = document.getElementById("confetti-canvas");
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      const colors = ["#2563EB", "#D97706", "#15803D", "#6D4C7D", "#F59E0B"];
      const particles = Array.from({ length: 58 }, () => ({
        x: canvas.width * (0.3 + Math.random() * 0.4),
        y: canvas.height * 0.35,
        vx: (Math.random() - 0.5) * 11,
        vy: -Math.random() * 10 - 3,
        size: 5 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1
      }));

      if (animId) cancelAnimationFrame(animId);
      function step() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let alive = false;
        for (const p of particles) {
          p.vy += 0.34;
          p.x += p.vx;
          p.y += p.vy;
          p.rot += p.vRot;
          p.life -= 0.015;
          if (p.life > 0 && p.y < canvas.height + 20) {
            alive = true;
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.life);
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
            ctx.restore();
          }
        }
        if (alive) animId = requestAnimationFrame(step);
        else ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      animId = requestAnimationFrame(step);
    }
    return { burst };
  })();

  /* ========================================================================
     3. STORAGE & GAMIFICATION ENGINE
     ======================================================================== */
  const Storage = (function () {
    function buildSeedMCQs() {
      const nodeQuestions = [];
      NODES.forEach((n) => {
        (n.quiz || []).forEach((q, idx) => {
          nodeQuestions.push({
            id: `q-${n.id}-${idx}`,
            subject: n.subject,
            topic: n.title,
            question: q.question,
            options: q.options.slice(),
            correctIndex: q.correctIndex,
            explanation: q.explanation
          });
        });
      });
      return [...DATA.SEED_MCQS.map((q) => ({ ...q })), ...nodeQuestions];
    }

    function buildInitialNodeProgress() {
      const map = {};
      NODES.forEach((n, idx) => {
        map[n.id] = {
          status: idx === 0 ? "up_next" : "locked", // First node ready to start
          unlockedManually: false,
          confidence: 3,
          videoUrl: "",
          lastReviewedAt: null,
          checkPassed: false
        };
      });
      return map;
    }

    function buildInitialState() {
      const today = Utils.getTodayStr();
      const yesterday = Utils.getTodayStr(-1);
      return {
        version: 2,
        settings: {
          theme: "light",
          soundEnabled: true,
          dailyGoalHours: 4,
          dailyXpGoal: 50,
          pomodoroMode: "25/5"
        },
        gamification: {
          xp: 0,
          dailyXp: { [today]: 0 },
          streakCount: 1,
          streakFreezes: 1,
          lastActiveDate: today,
          claimedChests: {}
        },
        nodeProgress: buildInitialNodeProgress(),
        tasks: DATA.getSeedTasks(today),
        notes: DATA.SEED_NOTES.map((n) => ({ ...n })),
        mcqs: buildSeedMCQs(),
        mockHistory: [],
        topicStats: {},
        scratchpad: "",
        dailyLogs: {
          [yesterday]: { studyMinutes: 90, problemsSolved: 18 },
          [today]: { studyMinutes: 0, problemsSolved: 0 }
        }
      };
    }

    let state = loadState();

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          const fresh = buildInitialState();
          localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
          return fresh;
        }
        const parsed = JSON.parse(raw);
        const base = buildInitialState();
        const mergedProgress = { ...base.nodeProgress };
        if (parsed.nodeProgress) {
          Object.keys(mergedProgress).forEach((k) => {
            if (parsed.nodeProgress[k]) mergedProgress[k] = { ...mergedProgress[k], ...parsed.nodeProgress[k] };
          });
        }
        return {
          ...base,
          ...parsed,
          settings: { ...base.settings, ...(parsed.settings || {}) },
          gamification: { ...base.gamification, ...(parsed.gamification || {}) },
          nodeProgress: mergedProgress,
          tasks: Array.isArray(parsed.tasks) ? parsed.tasks : base.tasks,
          notes: Array.isArray(parsed.notes) ? parsed.notes : base.notes,
          mcqs: Array.isArray(parsed.mcqs) && parsed.mcqs.length ? parsed.mcqs : base.mcqs,
          mockHistory: Array.isArray(parsed.mockHistory) ? parsed.mockHistory : [],
          topicStats: parsed.topicStats || {},
          dailyLogs: parsed.dailyLogs || base.dailyLogs
        };
      } catch (err) {
        console.error("State load failed:", err);
        return buildInitialState();
      }
    }

    function save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (_) {
        Utils.toast("Could not save to localStorage.", "error");
      }
    }

    function checkDailyStreak(awardActivity = false) {
      const today = Utils.getTodayStr();
      const g = state.gamification;
      const gap = Utils.daysBetween(g.lastActiveDate, today);

      if (gap === 0) return;
      if (!awardActivity) return;

      if (gap === 1) {
        g.streakCount += 1;
      } else if (gap === 2 && g.streakFreezes > 0) {
        g.streakFreezes -= 1;
        g.streakCount += 1;
        Utils.toast("Streak Freeze used! Your study streak stayed alive.", "info");
      } else if (gap > 1) {
        g.streakCount = 1;
      }
      g.lastActiveDate = today;
      save();
    }

    function ensureTodayLog() {
      const today = Utils.getTodayStr();
      if (!state.dailyLogs[today]) state.dailyLogs[today] = { studyMinutes: 0, problemsSolved: 0 };
      return state.dailyLogs[today];
    }

    function awardXP(amount) {
      const pts = Math.max(0, Number(amount) || 0);
      if (!pts) return;
      const today = Utils.getTodayStr();
      const prevXp = state.gamification.xp;
      state.gamification.xp += pts;
      state.gamification.dailyXp[today] = (state.gamification.dailyXp[today] || 0) + pts;
      checkDailyStreak(true);

      // Earn a streak freeze every 150 XP (max 3)
      if (Math.floor((prevXp + pts) / 150) > Math.floor(prevXp / 150) && state.gamification.streakFreezes < 3) {
        state.gamification.streakFreezes += 1;
        Utils.toast("Earned +1 Streak Freeze for hitting a 150 XP milestone!", "success");
      }
      save();
      renderHUD();
    }

    function getEffectiveNodeState(nodeId) {
      const idx = NODES.findIndex((n) => n.id === nodeId);
      const prog = state.nodeProgress[nodeId];
      if (!prog) return "locked";

      const today = Utils.getTodayStr();
      if (prog.status === "completed") {
        const staleDays = prog.lastReviewedAt ? Utils.daysBetween(prog.lastReviewedAt, today) : 0;
        if (prog.confidence <= 2 || staleDays >= 7) return "needs_review";
        return "completed";
      }
      if (prog.status === "in_progress") return "in_progress";
      if (prog.unlockedManually || idx === 0) return "up_next";
      const prevNode = NODES[idx - 1];
      const prevProg = state.nodeProgress[prevNode.id];
      if (prevProg && prevProg.status === "completed") return "up_next";
      return "locked";
    }

    function getReviewQueue() {
      const items = [];
      NODES.forEach((n) => {
        const eff = getEffectiveNodeState(n.id);
        const prog = state.nodeProgress[n.id];
        if (eff === "needs_review" || (prog && prog.confidence <= 2)) {
          items.push({
            type: "topic",
            nodeId: n.id,
            subject: n.subject,
            title: n.title,
            reason: prog.confidence <= 2 ? `${prog.confidence}★ low confidence` : "7+ days since last review"
          });
        }
      });
      state.notes
        .filter((note) => note.tag === "Mistake Log")
        .slice(0, 4)
        .forEach((note) => {
          items.push({
            type: "mistake",
            noteId: note.id,
            subject: note.subject,
            title: note.title,
            reason: "Mistake Log"
          });
        });
      return items;
    }

    return {
      getState: () => state,
      save,
      awardXP,
      getEffectiveNodeState,
      getReviewQueue,

      completeNode(nodeId) {
        const node = NODES.find((n) => n.id === nodeId);
        const prog = state.nodeProgress[nodeId];
        if (!node || !prog) return;
        const wasCompleted = prog.status === "completed";
        prog.status = "completed";
        prog.lastReviewedAt = Utils.getTodayStr();
        const xpGain = wasCompleted ? 15 : node.xp;
        awardXP(xpGain);
        this.logStudyMinutes(wasCompleted ? 10 : 20);
        save();
        return xpGain;
      },

      unlockNodeManually(nodeId) {
        if (state.nodeProgress[nodeId]) {
          state.nodeProgress[nodeId].unlockedManually = true;
          state.nodeProgress[nodeId].status = "in_progress";
          save();
        }
      },

      logStudyMinutes(minutes) {
        const mins = Math.max(0, Number(minutes) || 0);
        if (!mins) return;
        ensureTodayLog().studyMinutes += mins;
        checkDailyStreak(true);
        save();
      },

      logProblemsSolved(count) {
        const c = Math.max(0, Number(count) || 0);
        if (!c) return;
        ensureTodayLog().problemsSolved += c;
        checkDailyStreak(true);
        save();
      },

      recordTopicAttempt(topic, isCorrect) {
        if (!topic) return;
        if (!state.topicStats[topic]) state.topicStats[topic] = { attempted: 0, correct: 0 };
        state.topicStats[topic].attempted += 1;
        if (isCorrect) state.topicStats[topic].correct += 1;
        save();
      },

      addMistakeNote({ subject, topic, question, chosenOption, correctOption, explanation }) {
        const subjName = EXAM_CONFIG.subjects[subject]?.short || subject;
        const note = {
          id: Utils.uid("note"),
          subject: subject || "math",
          topic: topic || "General",
          title: `Mistake: ${topic || subjName}`,
          tag: "Mistake Log",
          pinned: false,
          content: [
            `### Question\n${question}`,
            `- **Your Answer:** ${chosenOption || "Unattempted"}`,
            `- **Correct Answer:** ${correctOption}`,
            explanation ? `\n### Explanation\n${explanation}` : ""
          ].filter(Boolean).join("\n"),
          updatedAt: new Date().toISOString()
        };
        state.notes.unshift(note);
        save();
        return note;
      },

      exportBackup() {
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `nimcet-2027-backup-${Utils.getTodayStr()}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      },

      importBackup(jsonText) {
        const parsed = JSON.parse(jsonText);
        if (!parsed || typeof parsed !== "object" || !parsed.nodeProgress) {
          throw new Error("Invalid NIMCET 2027 backup JSON.");
        }
        const base = buildInitialState();
        state = {
          ...base,
          ...parsed,
          settings: { ...base.settings, ...(parsed.settings || {}) },
          gamification: { ...base.gamification, ...(parsed.gamification || {}) },
          nodeProgress: { ...base.nodeProgress, ...(parsed.nodeProgress || {}) }
        };
        save();
        return state;
      },

      resetToDefaults() {
        state = buildInitialState();
        save();
        return state;
      }
    };
  })();

  /* ========================================================================
     4. HUD, THEME, SOUND & COUNTDOWN
     ======================================================================== */
  let countdownId = null;
  let activeTab = "roadmap";
  let activeDrawerNodeId = null;

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const btn = document.getElementById("btn-theme-toggle");
    if (btn) {
      btn.innerHTML = theme === "dark"
        ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`
        : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
      btn.title = theme === "dark" ? "Switch to Warm Paper Light" : "Switch to Soft Charcoal Dark";
    }
  }

  function renderSoundToggle() {
    const state = Storage.getState();
    const btn = document.getElementById("btn-sound-toggle");
    if (!btn) return;
    const on = state.settings.soundEnabled;
    btn.innerHTML = on
      ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`
      : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;
    btn.title = on ? "Mute sound effects" : "Enable sound effects";
  }

  function renderHUD() {
    const state = Storage.getState();
    const g = state.gamification;
    const today = Utils.getTodayStr();
    const todayXp = g.dailyXp[today] || 0;
    const goalXp = state.settings.dailyXpGoal || 50;
    const pct = Math.min(100, Math.round((todayXp / goalXp) * 100));
    const r = 7;
    const circ = 2 * Math.PI * r;
    const dash = circ - (pct / 100) * circ;

    const streakEl = document.getElementById("hud-streak");
    const xpEl = document.getElementById("hud-xp");
    const goalEl = document.getElementById("hud-goal-ring");

    if (streakEl) {
      streakEl.innerHTML = `<span style="color: var(--reasoning);">&#9679;</span> ${g.streakCount}d <span style="opacity:.6;">(${g.streakFreezes}&#10052;)</span>`;
    }
    if (xpEl) {
      xpEl.innerHTML = `<span style="color: var(--gold);">&#9733;</span> ${g.xp} XP`;
    }
    if (goalEl) {
      goalEl.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 18 18" style="transform: rotate(-90deg);">
          <circle cx="9" cy="9" r="${r}" fill="none" stroke="var(--border-strong)" stroke-width="2.5"></circle>
          <circle cx="9" cy="9" r="${r}" fill="none" stroke="var(--computer)" stroke-width="2.5"
            stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dash.toFixed(1)}" stroke-linecap="round"></circle>
        </svg>
        <span>${todayXp}/${goalXp} XP</span>
      `;
    }
  }

  function getCountdownParts() {
    const target = new Date(EXAM_CONFIG.targetDateISO).getTime();
    const diff = Math.max(0, target - Date.now());
    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      mins: Math.floor((diff / (1000 * 60)) % 60),
      secs: Math.floor((diff / 1000) % 60)
    };
  }

  function updateCountdownDOM() {
    const c = getCountdownParts();
    const map = {
      "cd-days": c.days,
      "cd-hours": String(c.hours).padStart(2, "0"),
      "cd-mins": String(c.mins).padStart(2, "0"),
      "cd-secs": String(c.secs).padStart(2, "0")
    };
    Object.entries(map).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    });
  }

  function computeSyllabusStats() {
    const state = Storage.getState();
    const bySubj = {};
    Object.keys(EXAM_CONFIG.subjects).forEach((k) => {
      bySubj[k] = { total: 0, completed: 0 };
    });
    let totalCompleted = 0;
    NODES.forEach((n) => {
      const prog = state.nodeProgress[n.id];
      bySubj[n.subject].total += 1;
      if (prog?.status === "completed") {
        bySubj[n.subject].completed += 1;
        totalCompleted += 1;
      }
    });
    return {
      total: NODES.length,
      completed: totalCompleted,
      overallPct: Math.round((totalCompleted / NODES.length) * 100),
      bySubj
    };
  }

  /* ========================================================================
     5. SLIDE-OVER LESSON DRAWER
     ======================================================================== */
  const LessonDrawer = (function () {
    let checkState = { qIdx: 0, selected: null, revealed: false, correctCount: 0 };

    function open(nodeId) {
      const node = NODES.find((n) => n.id === nodeId);
      if (!node) return;
      activeDrawerNodeId = nodeId;
      checkState = { qIdx: 0, selected: null, revealed: false, correctCount: 0 };
      renderDrawer();
      const bd = document.getElementById("lesson-drawer-backdrop");
      if (bd) {
        bd.classList.remove("hidden");
        bd.setAttribute("aria-hidden", "false");
      }
    }

    function close() {
      activeDrawerNodeId = null;
      const bd = document.getElementById("lesson-drawer-backdrop");
      if (bd) {
        bd.classList.add("hidden");
        bd.setAttribute("aria-hidden", "true");
      }
    }

    function renderDrawer() {
      if (!activeDrawerNodeId) return;
      const state = Storage.getState();
      const node = NODES.find((n) => n.id === activeDrawerNodeId);
      const unit = UNITS.find((u) => u.id === node.unitId);
      const subj = EXAM_CONFIG.subjects[node.subject];
      const prog = state.nodeProgress[node.id];
      const effState = Storage.getEffectiveNodeState(node.id);
      const embedUrl = Utils.getYouTubeEmbedUrl(prog.videoUrl);

      document.getElementById("drawer-badges").innerHTML = `
        <span class="badge badge-neutral">Unit ${unit.number}</span>
        <span class="badge ${subj.badgeClass}">${subj.short}</span>
        <span class="badge badge-gold">+${node.xp} XP</span>
      `;
      document.getElementById("drawer-title").textContent = node.title;

      const body = document.getElementById("drawer-body");
      const q = node.quiz[checkState.qIdx];
      const labels = ["A", "B", "C", "D"];

      body.innerHTML = `
        <!-- Status & Confidence Bar -->
        <div class="card-subtle flex-between flex-wrap">
          <div>
            <div class="form-label">Status: <strong style="text-transform: capitalize;">${effState.replace("_", " ")}</strong></div>
            ${effState === "locked" ? `
              <button class="btn btn-secondary btn-sm mt-4" id="btn-unlock-node">Jump Here &amp; Unlock</button>
            ` : ""}
          </div>
          <div>
            <div class="form-label">Confidence (1-5 stars)</div>
            <div class="flex-center">
              ${[1, 2, 3, 4, 5].map((s) => `
                <button class="star-btn ${s <= prog.confidence ? "filled" : ""}" data-drawer-star="${s}">&#9733;</button>
              `).join("")}
            </div>
          </div>
        </div>

        <!-- Mini-Lesson -->
        <div>
          <h3 class="card-title mb-8">1. Core Concept</h3>
          <p style="color: var(--ink-secondary);">${Utils.escapeHtml(node.lesson.summary)}</p>
        </div>

        <div class="lesson-box trap">
          <div class="font-semibold mb-8" style="color: var(--reasoning);">Common NIMCET Traps</div>
          <ul style="margin: 0; padding-left: 18px; color: var(--ink-primary);">
            ${node.lesson.traps.map((t) => `<li style="margin-bottom: 4px;">${Utils.escapeHtml(t)}</li>`).join("")}
          </ul>
        </div>

        <div class="lesson-box">
          <div class="font-semibold mb-8">Solved Example</div>
          <pre style="margin: 0; white-space: pre-wrap; font-family: var(--font-sans); font-size: 13px;">${Utils.escapeHtml(node.lesson.example)}</pre>
        </div>

        <div>
          <h3 class="card-title mb-8">2. Essential Formulas &amp; Rules</h3>
          ${node.lesson.formulas.map((f) => `<div class="formula-chip">${Utils.escapeHtml(f)}</div>`).join("")}
        </div>

        <!-- Curated Resources & Custom Video Embed -->
        <div class="lesson-box">
          <h3 class="card-title mb-8">3. Video &amp; Curated Study Links</h3>
          <div class="flex flex-wrap gap-xs mb-12">
            ${node.resources.map((r) => `
              <a class="btn btn-secondary btn-sm" href="${Utils.escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">
                ${Utils.escapeHtml(r.label)} &#8599;
              </a>
            `).join("")}
          </div>

          <form id="form-drawer-video" class="flex gap-xs">
            <input type="url" id="drawer-video-input" class="input" placeholder="Paste your own YouTube video or playlist URL..."
              value="${Utils.escapeHtml(prog.videoUrl)}" />
            <button type="submit" class="btn btn-secondary btn-sm">Embed</button>
          </form>

          ${embedUrl ? `
            <div class="video-embed-wrap mt-12">
              <iframe src="${Utils.escapeHtml(embedUrl)}" title="${Utils.escapeHtml(node.title)}"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
            </div>
          ` : ""}
        </div>

        <!-- Quick Practice Check -->
        <div class="lesson-box">
          <div class="flex-between mb-8">
            <h3 class="card-title">4. Quick Check (${checkState.qIdx + 1}/${node.quiz.length})</h3>
            <span class="badge badge-neutral mono-text">Keys 1-4</span>
          </div>
          <p class="font-semibold mb-12">${Utils.escapeHtml(q.question)}</p>
          <div class="grid gap-xs">
            ${q.options.map((opt, idx) => {
              let cls = "mcq-option";
              if (checkState.revealed) {
                if (idx === q.correctIndex) cls += " correct";
                else if (idx === checkState.selected) cls += " wrong";
              } else if (idx === checkState.selected) {
                cls += " selected";
              }
              return `
                <button class="${cls}" data-check-opt="${idx}" ${checkState.revealed ? "disabled" : ""}>
                  <strong class="mono-text">${labels[idx]}.</strong>
                  <span>${Utils.escapeHtml(opt)}</span>
                </button>
              `;
            }).join("")}
          </div>

          ${checkState.revealed ? `
            <div class="mt-12" style="font-size: 12.5px;">
              <strong style="color: ${checkState.selected === q.correctIndex ? "var(--success)" : "var(--danger)"};">
                ${checkState.selected === q.correctIndex ? "Correct!" : `Incorrect — Answer is ${labels[q.correctIndex]}.`}
              </strong>
              <p class="card-subtitle mt-4">${Utils.escapeHtml(q.explanation)}</p>
            </div>
          ` : ""}

          <div class="flex-between mt-12">
            <span class="card-subtitle mono-text">Score: ${checkState.correctCount}/${node.quiz.length}</span>
            ${!checkState.revealed
              ? `<button class="btn btn-secondary btn-sm" id="btn-drawer-check" ${checkState.selected === null ? "disabled" : ""}>Check</button>`
              : (checkState.qIdx + 1 < node.quiz.length
                ? `<button class="btn btn-secondary btn-sm" id="btn-drawer-next-q">Next Check &rarr;</button>`
                : `<span class="badge badge-gold">Check Done</span>`)}
          </div>
        </div>

        <!-- Complete Node CTA -->
        <div class="flex-between flex-wrap gap-sm mt-8">
          <button class="btn btn-ghost btn-sm" id="btn-add-node-note">+ Save to Notes</button>
          <button class="btn btn-success btn-lg" id="btn-complete-node">
            ${prog.status === "completed" ? "Log Review (+15 XP)" : `Mark Complete (+${node.xp} XP)`}
          </button>
        </div>
      `;

      body.querySelector("#btn-unlock-node")?.addEventListener("click", () => {
        Storage.unlockNodeManually(node.id);
        AudioFX.playTick();
        renderDrawer();
        RoadmapView.render();
      });

      body.querySelectorAll("[data-drawer-star]").forEach((btn) => {
        btn.addEventListener("click", () => {
          prog.confidence = Number(btn.dataset.drawerStar);
          Storage.save();
          AudioFX.playTick();
          renderDrawer();
          RoadmapView.render();
        });
      });

      body.querySelector("#form-drawer-video")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const val = body.querySelector("#drawer-video-input").value.trim();
        if (val && !Utils.getYouTubeEmbedUrl(val)) {
          Utils.toast("Enter a valid YouTube video or playlist URL.", "error");
          return;
        }
        prog.videoUrl = val;
        Storage.save();
        Utils.toast(val ? "Video embedded!" : "Video link cleared.", "success");
        renderDrawer();
      });

      body.querySelectorAll("[data-check-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          checkState.selected = Number(btn.dataset.checkOpt);
          AudioFX.playTick();
          renderDrawer();
        });
      });

      body.querySelector("#btn-drawer-check")?.addEventListener("click", () => {
        checkState.revealed = true;
        const ok = checkState.selected === q.correctIndex;
        if (ok) {
          checkState.correctCount += 1;
          AudioFX.playSuccess();
        } else {
          AudioFX.playError();
        }
        Storage.recordTopicAttempt(node.title, ok);
        Storage.logProblemsSolved(1);
        renderDrawer();
      });

      body.querySelector("#btn-drawer-next-q")?.addEventListener("click", () => {
        checkState.qIdx += 1;
        checkState.selected = null;
        checkState.revealed = false;
        renderDrawer();
      });

      body.querySelector("#btn-add-node-note")?.addEventListener("click", () => {
        state.notes.unshift({
          id: Utils.uid("note"),
          subject: node.subject,
          topic: node.title,
          title: `${node.title} — Key Formulas`,
          tag: "Formula",
          pinned: true,
          content: `### ${node.title}\n${node.lesson.formulas.map((f) => `- \`${f}\``).join("\n")}\n\n> ${node.lesson.traps[0] || ""}`,
          updatedAt: new Date().toISOString()
        });
        Storage.save();
        Utils.toast("Formulas pinned to Library & Scratchpad!", "success");
        Scratchpad.render();
      });

      body.querySelector("#btn-complete-node")?.addEventListener("click", () => {
        const earned = Storage.completeNode(node.id);
        AudioFX.playSuccess();
        Confetti.burst();
        Utils.toast(`${node.title} completed! +${earned} XP`, "success");
        close();
        renderActiveTab();
      });
    }

    function handleNumberKey(numIdx) {
      if (!activeDrawerNodeId) return false;
      const node = NODES.find((n) => n.id === activeDrawerNodeId);
      if (!node || checkState.revealed) return false;
      const q = node.quiz[checkState.qIdx];
      if (!q || numIdx >= q.options.length) return false;
      checkState.selected = numIdx;
      AudioFX.playTick();
      renderDrawer();
      return true;
    }

    return { open, close, handleNumberKey };
  })();

  /* ========================================================================
     6. ROADMAP VIEW (DUOLINGO SKILL PATH CENTERPIECE)
     ======================================================================== */
  const RoadmapView = (function () {
    const OFFSETS = [0, 56, 84, 56, 0, -56, -84, -56];
    let pathObserver = null;

    function getOffsetPx(idx) {
      const mobileScale = window.innerWidth < 520 ? 0.58 : 1;
      return Math.round(OFFSETS[idx % OFFSETS.length] * mobileScale);
    }

    function getRelativeCenterY(el, ancestor) {
      let y = el.offsetHeight / 2;
      let cur = el;
      while (cur && cur !== ancestor) {
        y += cur.offsetTop;
        cur = cur.offsetParent;
      }
      return y;
    }

    function drawUnitConnectors() {
      document.querySelectorAll(".skill-path-canvas").forEach((canvas) => {
        const svg = canvas.querySelector(".skill-path-svg");
        const trackPath = canvas.querySelector(".path-track-line");
        const progPath = canvas.querySelector(".path-progress-line");
        const flowPath = canvas.querySelector(".path-flow-line");
        const measurer = canvas.querySelector(".path-measurer");
        const items = Array.from(canvas.querySelectorAll(".skill-node-wrap"));
        if (!svg || !trackPath || !progPath || items.length < 2) return;

        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (!w || !h) return;

        svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
        svg.setAttribute("width", String(w));
        svg.setAttribute("height", String(h));

        const points = items.map((el, idx) => {
          const offsetPx = getOffsetPx(idx);
          el.style.setProperty("--offset-x", `${offsetPx}px`);
          const btn = el.querySelector(".skill-node-btn, .chest-btn");
          return {
            x: w / 2 + offsetPx,
            y: getRelativeCenterY(btn, canvas),
            done: el.dataset.done === "true"
          };
        });

        let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
        let dDone = d;
        let contiguous = true;
        for (let i = 1; i < points.length; i++) {
          const p0 = points[i - 1];
          const p1 = points[i];
          const midY = (p0.y + p1.y) / 2;
          const seg = ` C ${p0.x.toFixed(1)} ${midY.toFixed(1)}, ${p1.x.toFixed(1)} ${midY.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
          d += seg;
          if (contiguous && p0.done) dDone += seg;
          else contiguous = false;
        }

        trackPath.setAttribute("d", d);
        progPath.setAttribute("d", d);
        if (flowPath) {
          flowPath.setAttribute("d", dDone !== `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}` ? dDone : "");
        }

        let totalLen = 0;
        let doneLen = 0;
        try {
          totalLen = trackPath.getTotalLength();
          if (measurer && dDone !== `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`) {
            measurer.setAttribute("d", dDone);
            doneLen = measurer.getTotalLength();
          }
        } catch (_) {
          totalLen = 0;
          doneLen = 0;
        }
        progPath.style.strokeDasharray = `${totalLen}`;
        progPath.style.strokeDashoffset = `${Math.max(0, totalLen - doneLen)}`;
      });
    }

    function render() {
      const container = document.getElementById("tab-roadmap");
      if (!container) return;

      const state = Storage.getState();
      const stats = computeSyllabusStats();
      const reviewQueue = Storage.getReviewQueue();
      const todayXp = state.gamification.dailyXp[Utils.getTodayStr()] || 0;
      const goalXp = state.settings.dailyXpGoal || 50;
      const xpPct = Math.min(100, Math.round((todayXp / goalXp) * 100));
      const c = getCountdownParts();

      container.innerHTML = `
        <div class="roadmap-layout">
          <!-- Winding 6-Unit Skill Path -->
          <div>
            ${UNITS.map((unit, uIdx) => {
              const unitNodes = NODES.filter((n) => n.unitId === unit.id);
              const doneCount = unitNodes.filter((n) => state.nodeProgress[n.id]?.status === "completed").length;
              const unitReady = doneCount === unitNodes.length;
              const chestClaimed = Boolean(state.gamification.claimedChests[unit.id]);

              return `
                <section class="unit-card" style="--unit-color: ${unit.color}; animation-delay: ${uIdx * 45}ms;">
                  <div class="unit-banner">
                    <div>
                      <div class="unit-tag">Unit ${unit.number} of 6</div>
                      <h2 class="card-title-lg">${Utils.escapeHtml(unit.title)}</h2>
                      <p class="card-subtitle mt-4">${Utils.escapeHtml(unit.subtitle)}</p>
                    </div>
                    <div class="badge badge-neutral mono-text">${doneCount}/${unitNodes.length}</div>
                  </div>

                  <div class="skill-path-canvas">
                    <svg class="skill-path-svg" aria-hidden="true">
                      <path class="path-track-line" d=""></path>
                      <path class="path-progress-line" d=""></path>
                      <path class="path-flow-line" d=""></path>
                      <path class="path-measurer" d="" fill="none" stroke="none" visibility="hidden"></path>
                    </svg>

                    <div class="skill-nodes-layer">
                      ${unitNodes.map((node, nIdx) => {
                        const eff = Storage.getEffectiveNodeState(node.id);
                        const prog = state.nodeProgress[node.id];
                        const subj = EXAM_CONFIG.subjects[node.subject];
                        const stateClass = `state-${eff.replace("_", "-")}`;
                        const isDone = eff === "completed" || eff === "needs_review";
                        const offsetPx = getOffsetPx(nIdx);

                        let iconHtml = `<span class="mono-text" style="font-size: 16px;">${subj.short[0]}</span>`;
                        if (eff === "locked") {
                          iconHtml = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
                        } else if (eff === "completed") {
                          iconHtml = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>`;
                        } else if (eff === "needs_review") {
                          iconHtml = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>`;
                        }

                        return `
                          <div class="skill-node-wrap" data-done="${isDone}" style="--offset-x: ${offsetPx}px;">
                            ${eff === "up_next" ? `<div class="node-callout">START</div>` : ""}
                            ${eff === "needs_review" ? `<div class="node-callout" style="color: var(--danger); border-color: var(--danger);">REVIEW</div>` : ""}
                            <button class="skill-node-btn subj-${node.subject} ${stateClass}" data-open-node="${node.id}"
                              aria-label="${Utils.escapeHtml(node.title)} (${eff})">
                              ${iconHtml}
                              ${eff === "completed" ? `<span class="node-status-badge">&#10003;</span>` : ""}
                              ${eff === "needs_review" ? `<span class="node-status-badge review">!</span>` : ""}
                            </button>
                            <div class="node-label">${Utils.escapeHtml(node.title)}</div>
                            <div class="node-meta">${subj.short} &bull; ${prog.confidence}&#9733; &bull; +${node.xp} XP</div>
                          </div>
                        `;
                      }).join("")}

                      <!-- Milestone Chest -->
                      <div class="skill-node-wrap" data-done="${chestClaimed}" style="--offset-x: ${getOffsetPx(unitNodes.length)}px;">
                        <button class="chest-btn ${chestClaimed ? "claimed" : unitReady ? "ready" : ""}"
                          data-claim-chest="${unit.id}" title="Unit ${unit.number} Milestone Chest (+${unit.chestXp} XP)">
                          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="8" width="18" height="12" rx="2"/><path d="M3 12h18"/><path d="M12 8v12"/></svg>
                        </button>
                        <div class="node-label">${chestClaimed ? "Chest Claimed" : `Unit ${unit.number} Chest (+${unit.chestXp} XP)`}</div>
                      </div>
                    </div>
                  </div>
                </section>
              `;
            }).join("")}
          </div>

          <!-- Sticky Right Rail: Daily Goal, Exam Countdown & Spaced Repetition -->
          <aside class="roadmap-sidebar">
            <div class="card">
              <div class="flex-between">
                <div>
                  <div class="card-subtitle">Daily XP Goal</div>
                  <div class="card-title-lg mono-text mt-4">${todayXp} / ${goalXp} XP</div>
                </div>
                <span class="badge badge-gold">${xpPct}%</span>
              </div>
              <div class="progress-track lg mt-12">
                <div class="progress-fill" style="width: ${xpPct}%; background: var(--computer);"></div>
              </div>
              <div class="flex-between mt-12 card-subtitle">
                <span>Streak: <strong class="mono-text">${state.gamification.streakCount}d</strong></span>
                <span>Freezes: <strong class="mono-text">${state.gamification.streakFreezes}</strong></span>
              </div>
            </div>

            <div class="card">
              <div class="card-subtitle">NIMCET 2027 (June 6, 2027)</div>
              <div class="card-title-lg mono-text mt-4">${c.days} days left</div>
              <div class="progress-track mt-12">
                <div class="progress-fill" style="width: ${stats.overallPct}%; background: var(--math);"></div>
              </div>
              <div class="flex-between mt-8 card-subtitle">
                <span>Roadmap Mastery</span>
                <strong class="mono-text">${stats.completed}/${stats.total} (${stats.overallPct}%)</strong>
              </div>
            </div>

            <div class="card">
              <div class="card-header">
                <div>
                  <h3 class="card-title">Review Today</h3>
                  <p class="card-subtitle mt-4">Spaced-repetition &amp; Mistake Log queue</p>
                </div>
                <span class="badge ${reviewQueue.length ? "badge-danger" : "badge-neutral"} mono-text">${reviewQueue.length}</span>
              </div>
              ${reviewQueue.length === 0
                ? `<p class="card-subtitle">All caught up! No urgent reviews right now.</p>`
                : `<div class="grid gap-xs">
                    ${reviewQueue.slice(0, 6).map((item) => `
                      <button class="note-list-item" data-review-item="${item.type}:${item.nodeId || item.noteId}">
                        <div class="flex-between">
                          <span class="badge ${EXAM_CONFIG.subjects[item.subject]?.badgeClass || "badge-neutral"}">${EXAM_CONFIG.subjects[item.subject]?.short}</span>
                          <span class="card-subtitle">${Utils.escapeHtml(item.reason)}</span>
                        </div>
                        <div class="font-semibold mt-4" style="font-size: 13px;">${Utils.escapeHtml(item.title)}</div>
                      </button>
                    `).join("")}
                  </div>`}
            </div>
          </aside>
        </div>
      `;

      drawUnitConnectors();
      if (window.ResizeObserver) {
        if (pathObserver) pathObserver.disconnect();
        let roRaf = null;
        pathObserver = new ResizeObserver(() => {
          if (activeTab !== "roadmap") return;
          if (roRaf) cancelAnimationFrame(roRaf);
          roRaf = requestAnimationFrame(drawUnitConnectors);
        });
        pathObserver.observe(container);
      }
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          if (activeTab === "roadmap") requestAnimationFrame(drawUnitConnectors);
        });
      }

      container.querySelectorAll("[data-open-node]").forEach((btn) => {
        btn.addEventListener("click", () => LessonDrawer.open(btn.dataset.openNode));
      });

      container.querySelectorAll("[data-claim-chest]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const uId = btn.dataset.claimChest;
          const unit = UNITS.find((u) => u.id === uId);
          const unitNodes = NODES.filter((n) => n.unitId === uId);
          const allDone = unitNodes.every((n) => state.nodeProgress[n.id]?.status === "completed");
          if (state.gamification.claimedChests[uId]) {
            Utils.toast("Unit chest already claimed!", "info");
            return;
          }
          if (!allDone) {
            Utils.toast(`Complete all ${unitNodes.length} nodes in Unit ${unit.number} to unlock this chest.`, "info");
            return;
          }
          state.gamification.claimedChests[uId] = true;
          Storage.awardXP(unit.chestXp);
          AudioFX.playSuccess();
          Confetti.burst();
          Utils.toast(`Unit ${unit.number} Chest opened! +${unit.chestXp} Bonus XP!`, "success");
          render();
        });
      });

      container.querySelectorAll("[data-review-item]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const [type, id] = btn.dataset.reviewItem.split(":");
          if (type === "topic") LessonDrawer.open(id);
          else switchTab("library");
        });
      });
    }

    window.addEventListener("resize", () => {
      if (activeTab === "roadmap") requestAnimationFrame(drawUnitConnectors);
    });

    return { render, drawUnitConnectors };
  })();

  /* ========================================================================
     7. TODAY VIEW (DASHBOARD, POMODORO 40/60 SPLIT & CHECKLIST)
     ======================================================================== */
  const TodayView = (function () {
    let pomo = {
      mode: "25/5",
      phase: "focus",
      splitType: "Practice",
      secondsLeft: 25 * 60,
      running: false,
      intervalId: null
    };

    function getFocusSecs(m) { return m === "50/10" ? 50 * 60 : 25 * 60; }
    function getBreakSecs(m) { return m === "50/10" ? 10 * 60 : 5 * 60; }

    function togglePomo() {
      if (pomo.running) {
        clearInterval(pomo.intervalId);
        pomo.intervalId = null;
        pomo.running = false;
      } else {
        pomo.running = true;
        pomo.intervalId = setInterval(() => {
          pomo.secondsLeft -= 1;
          if (pomo.secondsLeft <= 0) {
            clearInterval(pomo.intervalId);
            pomo.intervalId = null;
            pomo.running = false;
            if (pomo.phase === "focus") {
              const mins = pomo.mode === "50/10" ? 50 : 25;
              Storage.logStudyMinutes(mins);
              Storage.awardXP(20);
              AudioFX.playSuccess();
              Confetti.burst();
              Utils.toast(`Focus block done! +${mins} mins & +20 XP logged.`, "success");
              pomo.phase = "break";
              pomo.secondsLeft = getBreakSecs(pomo.mode);
            } else {
              AudioFX.playTick();
              Utils.toast("Break complete! Ready for the next block.", "info");
              pomo.phase = "focus";
              pomo.secondsLeft = getFocusSecs(pomo.mode);
            }
            if (activeTab === "today") render();
            return;
          }
          const disp = document.getElementById("pomo-display");
          if (disp) disp.textContent = Utils.formatMMSS(pomo.secondsLeft);
        }, 1000);
      }
      if (activeTab === "today") render();
      else Utils.toast(pomo.running ? "Pomodoro started" : "Pomodoro paused", "info");
    }

    function resetPomo() {
      clearInterval(pomo.intervalId);
      pomo.intervalId = null;
      pomo.running = false;
      pomo.phase = "focus";
      pomo.secondsLeft = getFocusSecs(pomo.mode);
      render();
    }

    function render() {
      const container = document.getElementById("tab-today");
      if (!container) return;

      const state = Storage.getState();
      const todayStr = Utils.getTodayStr();
      const todayLog = state.dailyLogs[todayStr] || { studyMinutes: 0, problemsSolved: 0 };
      const goalHours = state.settings.dailyGoalHours || 4;
      const goalMins = goalHours * 60;
      const studyPct = Math.min(100, Math.round((todayLog.studyMinutes / goalMins) * 100));
      const learningMins = Math.round(goalMins * 0.4);
      const practiceMins = Math.round(goalMins * 0.6);

      const stats = computeSyllabusStats();
      const todayTasks = state.tasks.filter((t) => t.date === todayStr);

      container.innerHTML = `
        <div class="grid grid-split mb-16">
          <div class="card">
            <div class="flex-between flex-wrap">
              <div>
                <span class="badge badge-math">Exam Target: June 6, 2027</span>
                <h2 class="card-title-lg mt-8">Live Countdown</h2>
                <p class="card-subtitle mt-4">120 Qs &bull; 1,000 Marks &bull; 3 Strictly Timed Parts</p>
              </div>
              <div class="countdown-digits">
                <div class="countdown-unit"><div class="countdown-val" id="cd-days">--</div><div class="countdown-lbl">Days</div></div>
                <div class="countdown-unit"><div class="countdown-val" id="cd-hours">--</div><div class="countdown-lbl">Hours</div></div>
                <div class="countdown-unit"><div class="countdown-val" id="cd-mins">--</div><div class="countdown-lbl">Mins</div></div>
                <div class="countdown-unit"><div class="countdown-val" id="cd-secs">--</div><div class="countdown-lbl">Secs</div></div>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="flex-between">
              <div>
                <div class="card-subtitle">Streak &amp; Freezes</div>
                <div class="card-title-lg mono-text mt-4">${state.gamification.streakCount} days <span class="card-subtitle">(${state.gamification.streakFreezes} freezes)</span></div>
              </div>
              <div>
                <div class="card-subtitle">Daily Hours Goal</div>
                <div class="flex-center mt-4">
                  <input type="number" id="input-daily-goal" class="input input-compact" min="1" max="16" step="0.5" value="${goalHours}" />
                  <span class="card-subtitle">hrs</span>
                </div>
              </div>
            </div>
            <div class="mt-12">
              <div class="flex-between mb-8">
                <span class="card-subtitle">Studied Today: <strong class="mono-text">${(todayLog.studyMinutes / 60).toFixed(1)}h</strong> / ${goalHours}h</span>
                <span class="card-subtitle mono-text">${studyPct}%</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width: ${studyPct}%; background: var(--computer);"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="grid grid-split mb-16">
          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">40% Learning / 60% Practice Focus Timer</h3>
                <p class="card-subtitle mt-4">
                  Split: <strong class="mono-text">${Math.floor(learningMins / 60)}h ${learningMins % 60}m</strong> Learn &bull;
                  <strong class="mono-text">${Math.floor(practiceMins / 60)}h ${practiceMins % 60}m</strong> Practice &bull; Space to pause
                </p>
              </div>
              <div class="pill-group">
                <button class="pill-btn ${pomo.mode === "25/5" ? "active" : ""}" data-pomo-mode="25/5">25/5</button>
                <button class="pill-btn ${pomo.mode === "50/10" ? "active" : ""}" data-pomo-mode="50/10">50/10</button>
              </div>
            </div>

            <div class="card-subtle">
              <div class="flex-between flex-wrap">
                <div class="pill-group">
                  <button class="pill-btn ${pomo.splitType === "Learning" ? "active" : ""}" data-split-type="Learning">40% Learning</button>
                  <button class="pill-btn ${pomo.splitType === "Practice" ? "active" : ""}" data-split-type="Practice">60% Practice</button>
                </div>
                <span class="badge ${pomo.phase === "focus" ? "badge-math" : "badge-computer"}">
                  ${pomo.phase === "focus" ? "Focus" : "Break"}
                </span>
              </div>
              <div class="timer-display" id="pomo-display">${Utils.formatMMSS(pomo.secondsLeft)}</div>
              <div class="flex-center" style="justify-content: center;">
                <button class="btn btn-primary" id="btn-pomo-toggle">${pomo.running ? "Pause" : "Start Focus"}</button>
                <button class="btn btn-secondary" id="btn-pomo-reset">Reset</button>
                <button class="btn btn-ghost btn-sm" id="btn-log-15m">+15m Quick Log</button>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">Subject Weight &amp; Mastery</h3>
                <p class="card-subtitle mt-4">Mathematics makes up 60% of the total 1,000 marks</p>
              </div>
              <span class="card-title-lg mono-text" style="color: var(--math);">${stats.overallPct}%</span>
            </div>

            <div class="grid gap-sm">
              ${Object.values(EXAM_CONFIG.subjects).map((subj) => {
                const s = stats.bySubj[subj.id];
                const pct = s.total ? Math.round((s.completed / s.total) * 100) : 0;
                return `
                  <div>
                    <div class="flex-between mb-8" style="margin-bottom: 4px;">
                      <div class="flex-center">
                        <span class="badge ${subj.badgeClass}">${subj.short}</span>
                        <span class="card-subtitle">${subj.maxMarks} marks (${subj.weightPct}%)</span>
                      </div>
                      <span class="card-subtitle mono-text">${s.completed}/${s.total} (${pct}%)</span>
                    </div>
                    <div class="progress-track ${subj.id === "math" ? "lg" : ""}">
                      <div class="progress-fill" style="width: ${pct}%; background: ${subj.colorVar};"></div>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Today's Checklist</h3>
              <p class="card-subtitle mt-4">${todayTasks.filter((t) => t.done).length}/${todayTasks.length} done</p>
            </div>
          </div>
          <form id="form-add-task" class="flex flex-wrap gap-xs mb-12">
            <select id="task-type" class="select" style="width: 120px;">
              <option value="Lesson">Lesson</option>
              <option value="Revision">Revision</option>
              <option value="Practice">Practice</option>
            </select>
            <input type="text" id="task-input" class="input" style="flex: 1; min-width: 200px;" placeholder="Add lecture, note revision, or problem target..." required />
            <button type="submit" class="btn btn-primary">Add</button>
          </form>
          <div class="grid gap-xs">
            ${todayTasks.length === 0
              ? `<p class="card-subtitle">No tasks added for today.</p>`
              : todayTasks.map((t) => `
                <div class="task-item ${t.done ? "done" : ""}">
                  <label class="flex-center" style="flex: 1; cursor: pointer;">
                    <input type="checkbox" class="task-check" data-task-toggle="${t.id}" ${t.done ? "checked" : ""} />
                    <span class="badge badge-neutral">${Utils.escapeHtml(t.type)}</span>
                    <span class="task-text">${Utils.escapeHtml(t.text)}</span>
                  </label>
                  <button class="btn btn-ghost btn-sm" data-task-delete="${t.id}">&times;</button>
                </div>
              `).join("")}
          </div>
        </div>
      `;

      updateCountdownDOM();

      container.querySelector("#input-daily-goal")?.addEventListener("change", (e) => {
        const val = Math.min(16, Math.max(1, parseFloat(e.target.value) || 4));
        state.settings.dailyGoalHours = val;
        Storage.save();
        render();
        Utils.toast(`Daily hours goal set to ${val}h.`, "success");
      });

      container.querySelectorAll("[data-pomo-mode]").forEach((btn) => {
        btn.addEventListener("click", () => {
          pomo.mode = btn.dataset.pomoMode;
          state.settings.pomodoroMode = pomo.mode;
          Storage.save();
          resetPomo();
        });
      });

      container.querySelectorAll("[data-split-type]").forEach((btn) => {
        btn.addEventListener("click", () => {
          pomo.splitType = btn.dataset.splitType;
          render();
        });
      });

      container.querySelector("#btn-pomo-toggle")?.addEventListener("click", togglePomo);
      container.querySelector("#btn-pomo-reset")?.addEventListener("click", resetPomo);
      container.querySelector("#btn-log-15m")?.addEventListener("click", () => {
        Storage.logStudyMinutes(15);
        AudioFX.playTick();
        Utils.toast("+15m logged to today's study time.", "success");
        render();
      });

      container.querySelector("#form-add-task")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const text = container.querySelector("#task-input").value.trim();
        const type = container.querySelector("#task-type").value;
        if (!text) return;
        state.tasks.unshift({ id: Utils.uid("task"), date: todayStr, type, text, done: false });
        Storage.save();
        render();
      });

      container.querySelectorAll("[data-task-toggle]").forEach((cb) => {
        cb.addEventListener("change", () => {
          const task = state.tasks.find((t) => t.id === cb.dataset.taskToggle);
          if (task) {
            task.done = cb.checked;
            if (task.done) { Storage.awardXP(5); AudioFX.playTick(); }
            Storage.save();
            render();
          }
        });
      });

      container.querySelectorAll("[data-task-delete]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.tasks = state.tasks.filter((t) => t.id !== btn.dataset.taskDelete);
          Storage.save();
          render();
        });
      });
    }

    return { render, togglePomo };
  })();

  /* ========================================================================
     8. PRACTICE VIEW (QUICK QUIZ & STRICT 3-PART NIMCET MOCK SIMULATOR)
     ======================================================================== */
  const PracticeView = (function () {
    let mode = "hub"; // "hub" | "quiz" | "mock" | "mock-result"
    let quizFilterSubj = "all";
    let quizState = null;
    let mockState = null;
    let mockIntervalId = null;

    function clearMockTimer() {
      if (mockIntervalId) { clearInterval(mockIntervalId); mockIntervalId = null; }
    }

    function openAddMCQModal() {
      const state = Storage.getState();
      const topics = NODES.map((n) => n.title);
      Utils.openModal("Add Custom MCQ", `
        <form id="form-add-mcq">
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label">Subject</label>
              <select id="mcq-subj" class="select">
                ${Object.values(EXAM_CONFIG.subjects).map((s) => `<option value="${s.id}">${s.name}</option>`).join("")}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Topic</label>
              <select id="mcq-topic" class="select">
                ${topics.map((t) => `<option value="${Utils.escapeHtml(t)}">${Utils.escapeHtml(t)}</option>`).join("")}
              </select>
            </div>
          </div>
          <div class="form-group"><label class="form-label">Question</label><textarea id="mcq-q" class="textarea" rows="3" required></textarea></div>
          <div class="grid grid-2">
            <div class="form-group"><label class="form-label">Option A</label><input id="mcq-a" class="input" required /></div>
            <div class="form-group"><label class="form-label">Option B</label><input id="mcq-b" class="input" required /></div>
            <div class="form-group"><label class="form-label">Option C</label><input id="mcq-c" class="input" required /></div>
            <div class="form-group"><label class="form-label">Option D</label><input id="mcq-d" class="input" required /></div>
          </div>
          <div class="form-group">
            <label class="form-label">Correct Option</label>
            <select id="mcq-ans" class="select">
              <option value="0">Option A</option><option value="1">Option B</option>
              <option value="2">Option C</option><option value="3">Option D</option>
            </select>
          </div>
          <div class="form-group"><label class="form-label">Explanation</label><textarea id="mcq-exp" class="textarea" rows="2"></textarea></div>
          <div class="flex-between mt-16">
            <button type="button" class="btn btn-ghost" id="btn-cancel-mcq">Cancel</button>
            <button type="submit" class="btn btn-primary">Save MCQ</button>
          </div>
        </form>
      `, (body) => {
        body.querySelector("#btn-cancel-mcq").addEventListener("click", Utils.closeModal);
        body.querySelector("#form-add-mcq").addEventListener("submit", (e) => {
          e.preventDefault();
          state.mcqs.unshift({
            id: Utils.uid("q"),
            subject: body.querySelector("#mcq-subj").value,
            topic: body.querySelector("#mcq-topic").value,
            question: body.querySelector("#mcq-q").value.trim(),
            options: [
              body.querySelector("#mcq-a").value.trim(),
              body.querySelector("#mcq-b").value.trim(),
              body.querySelector("#mcq-c").value.trim(),
              body.querySelector("#mcq-d").value.trim()
            ],
            correctIndex: Number(body.querySelector("#mcq-ans").value),
            explanation: body.querySelector("#mcq-exp").value.trim()
          });
          Storage.save();
          Utils.closeModal();
          Utils.toast("MCQ added to Practice Bank.", "success");
          render();
        });
      });
    }

    function openBatchImportModal() {
      const sample = `Q: If log_2(x) = 5, what is x?\nA: 10\nB: 25\nC: 32\nD: 64\nANS: C\nSUB: math\nTOPIC: Quadratic Equations\nEXP: 2^5 = 32.`;
      Utils.openModal("Batch Import MCQs (JSON or Text)", `
        <div class="form-group">
          <div class="flex-between">
            <label class="form-label">Paste JSON array or Q:/A:/B:/C:/D:/ANS: blocks</label>
            <button type="button" class="btn btn-ghost btn-sm" id="btn-fill-sample">Insert Example</button>
          </div>
          <textarea id="batch-raw" class="textarea" rows="8" placeholder="Paste questions..."></textarea>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label">Default Subject</label>
            <select id="batch-subj" class="select">
              ${Object.values(EXAM_CONFIG.subjects).map((s) => `<option value="${s.id}">${s.name}</option>`).join("")}
            </select>
          </div>
          <div class="form-group"><label class="form-label">Default Topic</label><input id="batch-topic" class="input" value="General" /></div>
        </div>
        <div class="flex-between mt-16">
          <button type="button" class="btn btn-ghost" id="btn-cancel-batch">Cancel</button>
          <button type="button" class="btn btn-primary" id="btn-run-batch">Import Questions</button>
        </div>
      `, (body) => {
        body.querySelector("#btn-fill-sample").addEventListener("click", () => {
          body.querySelector("#batch-raw").value = sample;
        });
        body.querySelector("#btn-cancel-batch").addEventListener("click", Utils.closeModal);
        body.querySelector("#btn-run-batch").addEventListener("click", () => {
          try {
            const imported = Utils.parseBatchMCQs(
              body.querySelector("#batch-raw").value,
              body.querySelector("#batch-subj").value,
              body.querySelector("#batch-topic").value.trim() || "General"
            );
            if (!imported.length) { Utils.toast("No valid questions found.", "error"); return; }
            const state = Storage.getState();
            state.mcqs = [...imported, ...state.mcqs];
            Storage.save();
            Utils.closeModal();
            Utils.toast(`Imported ${imported.length} question(s).`, "success");
            render();
          } catch (err) {
            Utils.toast("Import failed: " + err.message, "error");
          }
        });
      });
    }

    function startQuickQuiz(subj) {
      const state = Storage.getState();
      const pool = state.mcqs.filter((q) => subj === "all" || q.subject === subj);
      if (!pool.length) { Utils.toast("No MCQs match this subject.", "error"); return; }
      quizState = { questions: pool, index: 0, selected: null, revealed: false, score: 0, attempted: 0 };
      mode = "quiz";
      render();
    }

    function startMockTest() {
      const state = Storage.getState();
      const parts = EXAM_CONFIG.parts.map((p) => ({
        ...p,
        questionsList: state.mcqs.filter((q) => p.subjects.includes(q.subject)),
        secondsLeft: p.durationMins * 60
      }));
      const firstIdx = parts.findIndex((p) => p.questionsList.length > 0);
      if (firstIdx === -1) { Utils.toast("Add MCQs before starting a mock test.", "error"); return; }

      mockState = {
        parts,
        partIdx: firstIdx,
        qIdx: 0,
        answers: {},
        marked: {},
        result: null
      };
      mode = "mock";
      startPartTimer();
      render();
    }

    function startPartTimer() {
      clearMockTimer();
      mockIntervalId = setInterval(() => {
        if (!mockState || mode !== "mock") { clearMockTimer(); return; }
        const part = mockState.parts[mockState.partIdx];
        part.secondsLeft -= 1;
        const el = document.getElementById("mock-timer-display");
        if (el) el.textContent = Utils.formatMMSS(part.secondsLeft);
        if (part.secondsLeft <= 0) advanceOrFinishMock(true);
      }, 1000);
    }

    function confirmLockPart() {
      let nextIdx = mockState.partIdx + 1;
      while (nextIdx < mockState.parts.length && mockState.parts[nextIdx].questionsList.length === 0) nextIdx++;
      const isFinal = nextIdx >= mockState.parts.length;
      Utils.openModal(
        isFinal ? "Submit Mock Test?" : "Lock Current Part?",
        `<p class="card-subtitle">${isFinal
          ? "Finish the mock test and calculate your score out of 1,000?"
          : `Proceed to ${mockState.parts[nextIdx].name}? The current section locks permanently.`}</p>
         <div class="flex-between mt-16">
           <button class="btn btn-ghost" id="btn-stay-part">Stay</button>
           <button class="btn btn-danger" id="btn-confirm-lock">${isFinal ? "Submit" : "Lock & Continue"}</button>
         </div>`,
        (body) => {
          body.querySelector("#btn-stay-part").addEventListener("click", Utils.closeModal);
          body.querySelector("#btn-confirm-lock").addEventListener("click", () => {
            Utils.closeModal();
            advanceOrFinishMock(false);
          });
        }
      );
    }

    function advanceOrFinishMock(autoExpired) {
      clearMockTimer();
      let nextIdx = mockState.partIdx + 1;
      while (nextIdx < mockState.parts.length && mockState.parts[nextIdx].questionsList.length === 0) nextIdx++;
      if (nextIdx < mockState.parts.length) {
        mockState.partIdx = nextIdx;
        mockState.qIdx = 0;
        Utils.toast(autoExpired ? `Time up! Moved to ${mockState.parts[nextIdx].name}.` : `Locked previous part. Now in ${mockState.parts[nextIdx].name}.`, "info");
        startPartTimer();
        render();
      } else {
        finishMockTest();
      }
    }

    function finishMockTest() {
      clearMockTimer();
      const state = Storage.getState();
      const sectionBreakdown = {};
      Object.values(EXAM_CONFIG.subjects).forEach((s) => {
        sectionBreakdown[s.id] = { name: s.short, correct: 0, wrong: 0, unattempted: 0, marks: 0, negLost: 0, maxBank: 0 };
      });
      let totalMarks = 0, totalCorrect = 0, totalWrong = 0, totalUnattempted = 0, totalNegLost = 0;
      const wrongQuestions = [];

      mockState.parts.forEach((part) => {
        part.questionsList.forEach((q) => {
          const rules = EXAM_CONFIG.subjects[q.subject];
          const sec = sectionBreakdown[q.subject];
          sec.maxBank += rules.correctMarks;
          const chosen = mockState.answers[q.id];
          if (chosen === undefined || chosen === null) {
            sec.unattempted += 1; totalUnattempted += 1;
          } else if (chosen === q.correctIndex) {
            sec.correct += 1; sec.marks += rules.correctMarks;
            totalCorrect += 1; totalMarks += rules.correctMarks;
            Storage.recordTopicAttempt(q.topic, true);
          } else {
            sec.wrong += 1; sec.marks += rules.wrongMarks; sec.negLost += Math.abs(rules.wrongMarks);
            totalWrong += 1; totalMarks += rules.wrongMarks; totalNegLost += Math.abs(rules.wrongMarks);
            Storage.recordTopicAttempt(q.topic, false);
            wrongQuestions.push({ ...q, chosenOption: q.options[chosen] });
          }
        });
      });

      const attempted = totalCorrect + totalWrong;
      const accuracy = attempted ? Math.round((totalCorrect / attempted) * 100) : 0;
      if (attempted > 0) Storage.logProblemsSolved(attempted);
      Storage.awardXP(30);
      AudioFX.playSuccess();
      Confetti.burst();

      const record = {
        id: Utils.uid("mock"),
        date: Utils.getTodayStr(),
        score: Number(totalMarks.toFixed(1)),
        accuracy,
        attempted,
        unattempted: totalUnattempted,
        negLost: Number(totalNegLost.toFixed(1)),
        sectionBreakdown,
        wrongQuestions
      };
      state.mockHistory.push(record);
      Storage.save();
      mockState.result = record;
      mode = "mock-result";
      render();
    }

    function render() {
      const container = document.getElementById("tab-practice");
      if (!container) return;
      const state = Storage.getState();

      if (mode === "quiz" && quizState) { renderQuiz(container); return; }
      if (mode === "mock" && mockState) { renderMock(container); return; }
      if (mode === "mock-result" && mockState?.result) { renderMockResult(container); return; }

      const counts = {
        math: state.mcqs.filter((q) => q.subject === "math").length,
        reasoning: state.mcqs.filter((q) => q.subject === "reasoning").length,
        computer: state.mcqs.filter((q) => q.subject === "computer").length,
        english: state.mcqs.filter((q) => q.subject === "english").length
      };

      container.innerHTML = `
        <div class="card mb-16">
          <div class="flex-between flex-wrap">
            <div>
              <h2 class="card-title-lg">Practice Arena &amp; NIMCET Mock Engine</h2>
              <p class="card-subtitle mt-4">Question Bank: <strong class="mono-text">${state.mcqs.length}</strong> MCQs (Keys 1-4 supported during tests)</p>
            </div>
            <div class="flex-center">
              <button class="btn btn-secondary btn-sm" id="btn-batch-import">Batch Import</button>
              <button class="btn btn-primary btn-sm" id="btn-add-mcq">+ Add MCQ</button>
            </div>
          </div>
        </div>

        <div class="grid grid-2 mb-16">
          <div class="card">
            <h3 class="card-title">Quick Quiz Mode</h3>
            <p class="card-subtitle mt-4 mb-12">Instant feedback, explanations, and 1-click Mistake Log capture.</p>
            <div class="pill-group mb-16">
              <button class="pill-btn ${quizFilterSubj === "all" ? "active" : ""}" data-qsubj="all">All (${state.mcqs.length})</button>
              <button class="pill-btn ${quizFilterSubj === "math" ? "active" : ""}" data-qsubj="math">Math (${counts.math})</button>
              <button class="pill-btn ${quizFilterSubj === "reasoning" ? "active" : ""}" data-qsubj="reasoning">Reasoning (${counts.reasoning})</button>
              <button class="pill-btn ${quizFilterSubj === "computer" ? "active" : ""}" data-qsubj="computer">CS (${counts.computer})</button>
              <button class="pill-btn ${quizFilterSubj === "english" ? "active" : ""}" data-qsubj="english">English (${counts.english})</button>
            </div>
            <button class="btn btn-primary btn-lg w-full" id="btn-start-quiz">Start Quick Quiz</button>
          </div>

          <div class="card" style="border-left: 4px solid var(--math);">
            <div class="flex-between">
              <h3 class="card-title">NIMCET Strict 3-Part Mock</h3>
              <span class="badge badge-math">120 Mins</span>
            </div>
            <p class="card-subtitle mt-4 mb-12">Forward-only locked sections &amp; exact 25% negative marking.</p>
            <div class="grid gap-xs mb-16 card-subtitle">
              <div>&bull; <strong>Part I (70m):</strong> Math (+12 / -3) &mdash; ${counts.math} Qs</div>
              <div>&bull; <strong>Part II (30m):</strong> Reasoning (+6 / -1.5) &mdash; ${counts.reasoning} Qs</div>
              <div>&bull; <strong>Part III (20m):</strong> CS (+6/-1.5) &amp; English (+4/-1) &mdash; ${counts.computer + counts.english} Qs</div>
            </div>
            <button class="btn btn-success btn-lg w-full" id="btn-start-mock">Launch Timed Mock</button>
          </div>
        </div>

        <div class="card">
          <h3 class="card-title mb-12">Mock Test History</h3>
          ${state.mockHistory.length === 0
            ? `<p class="card-subtitle">No mock tests completed yet.</p>`
            : `<div class="grid gap-xs">
                ${state.mockHistory.slice().reverse().slice(0, 6).map((m) => `
                  <div class="task-item">
                    <div>
                      <strong class="mono-text">${m.date}</strong> &bull;
                      <strong class="mono-text" style="color: var(--math);">${m.score}</strong> marks
                      <span class="card-subtitle">(${m.accuracy}% accuracy, -${m.negLost} neg)</span>
                    </div>
                    <span class="badge badge-neutral mono-text">${m.attempted} attempted</span>
                  </div>
                `).join("")}
              </div>`}
        </div>
      `;

      container.querySelector("#btn-add-mcq")?.addEventListener("click", openAddMCQModal);
      container.querySelector("#btn-batch-import")?.addEventListener("click", openBatchImportModal);
      container.querySelectorAll("[data-qsubj]").forEach((b) => {
        b.addEventListener("click", () => { quizFilterSubj = b.dataset.qsubj; render(); });
      });
      container.querySelector("#btn-start-quiz")?.addEventListener("click", () => startQuickQuiz(quizFilterSubj));
      container.querySelector("#btn-start-mock")?.addEventListener("click", startMockTest);
    }

    function renderQuiz(container) {
      const q = quizState.questions[quizState.index];
      const subj = EXAM_CONFIG.subjects[q.subject];
      const labels = ["A", "B", "C", "D"];
      container.innerHTML = `
        <div class="card">
          <div class="card-header">
            <div class="flex-center">
              <span class="badge ${subj.badgeClass}">${subj.short}</span>
              <span class="card-subtitle">${Utils.escapeHtml(q.topic)}</span>
            </div>
            <div class="flex-center">
              <span class="card-subtitle mono-text">${quizState.index + 1}/${quizState.questions.length}</span>
              <button class="btn btn-ghost btn-sm" id="btn-exit-quiz">Exit</button>
            </div>
          </div>
          <h3 class="mcq-question">${Utils.escapeHtml(q.question)}</h3>
          <div class="grid gap-xs">
            ${q.options.map((opt, i) => {
              let cls = "mcq-option";
              if (quizState.revealed) {
                if (i === q.correctIndex) cls += " correct";
                else if (i === quizState.selected) cls += " wrong";
              } else if (i === quizState.selected) cls += " selected";
              return `<button class="${cls}" data-opt="${i}" ${quizState.revealed ? "disabled" : ""}><strong class="mono-text">${labels[i]}.</strong><span>${Utils.escapeHtml(opt)}</span></button>`;
            }).join("")}
          </div>
          ${quizState.revealed ? `
            <div class="card-subtle mt-16">
              <div class="flex-between">
                <strong style="color: ${quizState.selected === q.correctIndex ? "var(--success)" : "var(--danger)"};">
                  ${quizState.selected === q.correctIndex ? "Correct!" : `Incorrect (Answer: ${labels[q.correctIndex]})`}
                </strong>
                ${quizState.selected !== q.correctIndex ? `<button class="btn btn-danger btn-sm" id="btn-send-mistake">Send to Mistake Log</button>` : ""}
              </div>
              ${q.explanation ? `<p class="card-subtitle mt-8">${Utils.escapeHtml(q.explanation)}</p>` : ""}
            </div>
          ` : ""}
          <div class="flex-between mt-16">
            <span class="card-subtitle mono-text">Score: ${quizState.score}/${quizState.attempted}</span>
            ${!quizState.revealed
              ? `<button class="btn btn-primary" id="btn-check-ans" ${quizState.selected === null ? "disabled" : ""}>Check Answer</button>`
              : `<button class="btn btn-primary" id="btn-next-q">${quizState.index + 1 < quizState.questions.length ? "Next &rarr;" : "Finish"}</button>`}
          </div>
        </div>
      `;

      container.querySelector("#btn-exit-quiz")?.addEventListener("click", () => { mode = "hub"; render(); });
      container.querySelectorAll("[data-opt]").forEach((b) => {
        b.addEventListener("click", () => { quizState.selected = Number(b.dataset.opt); AudioFX.playTick(); render(); });
      });
      container.querySelector("#btn-check-ans")?.addEventListener("click", () => {
        quizState.revealed = true;
        quizState.attempted += 1;
        const ok = quizState.selected === q.correctIndex;
        if (ok) { quizState.score += 1; Storage.awardXP(5); AudioFX.playSuccess(); }
        else AudioFX.playError();
        Storage.recordTopicAttempt(q.topic, ok);
        Storage.logProblemsSolved(1);
        render();
      });
      container.querySelector("#btn-send-mistake")?.addEventListener("click", () => {
        Storage.addMistakeNote({
          subject: q.subject, topic: q.topic, question: q.question,
          chosenOption: q.options[quizState.selected], correctOption: q.options[q.correctIndex], explanation: q.explanation
        });
        Utils.toast("Added to Mistake Log.", "success");
      });
      container.querySelector("#btn-next-q")?.addEventListener("click", () => {
        if (quizState.index + 1 < quizState.questions.length) {
          quizState.index += 1; quizState.selected = null; quizState.revealed = false; render();
        } else {
          Utils.toast(`Quiz finished! Score: ${quizState.score}/${quizState.attempted}`, "success");
          mode = "hub"; render();
        }
      });
    }

    function renderMock(container) {
      const part = mockState.parts[mockState.partIdx];
      const q = part.questionsList[mockState.qIdx];
      const subj = EXAM_CONFIG.subjects[q.subject];
      const labels = ["A", "B", "C", "D"];
      const ans = mockState.answers[q.id];

      container.innerHTML = `
        <div class="card mb-16" style="border-left: 4px solid var(--danger);">
          <div class="flex-between flex-wrap">
            <div>
              <span class="badge badge-danger">STRICT SECTION LOCK</span>
              <h2 class="card-title mt-8">${Utils.escapeHtml(part.name)}</h2>
            </div>
            <div class="flex-center">
              <div class="countdown-unit">
                <div class="countdown-val" id="mock-timer-display">${Utils.formatMMSS(part.secondsLeft)}</div>
                <div class="countdown-lbl">Time Left</div>
              </div>
              <button class="btn btn-danger btn-sm" id="btn-submit-part">
                ${mockState.partIdx < mockState.parts.length - 1 ? "Lock & Next Part &rarr;" : "Submit Mock"}
              </button>
            </div>
          </div>
        </div>

        <div class="grid grid-split">
          <div class="card">
            <div class="card-header">
              <div class="flex-center">
                <span class="badge ${subj.badgeClass}">${subj.short} (+${subj.correctMarks}/${subj.wrongMarks})</span>
                <span class="card-subtitle">${Utils.escapeHtml(q.topic)}</span>
              </div>
              <span class="card-subtitle mono-text">Q ${mockState.qIdx + 1}/${part.questionsList.length}</span>
            </div>
            <h3 class="mcq-question">${Utils.escapeHtml(q.question)}</h3>
            <div class="grid gap-xs">
              ${q.options.map((opt, i) => `
                <button class="mcq-option ${ans === i ? "selected" : ""}" data-mock-opt="${i}">
                  <strong class="mono-text">${labels[i]}.</strong><span>${Utils.escapeHtml(opt)}</span>
                </button>
              `).join("")}
            </div>
            <div class="flex-between flex-wrap mt-16">
              <div class="flex-center">
                <button class="btn btn-ghost btn-sm" id="btn-clear-resp">Clear</button>
                <button class="btn btn-secondary btn-sm" id="btn-mark-rev">${mockState.marked[q.id] ? "Unmark" : "Mark for Review"}</button>
              </div>
              <div class="flex-center">
                <button class="btn btn-secondary btn-sm" id="btn-prev-mq" ${mockState.qIdx === 0 ? "disabled" : ""}>&larr; Prev</button>
                <button class="btn btn-primary btn-sm" id="btn-next-mq" ${mockState.qIdx >= part.questionsList.length - 1 ? "disabled" : ""}>Next &rarr;</button>
              </div>
            </div>
          </div>

          <div class="card">
            <h3 class="card-title mb-8">CBT Question Palette</h3>
            <div class="flex-center flex-wrap mb-12 card-subtitle" style="font-size: 11px;">
              <span class="flex-center"><span class="legend-dot answered"></span> Answered</span>
              <span class="flex-center"><span class="legend-dot marked"></span> Marked</span>
              <span class="flex-center"><span class="legend-dot"></span> Not Answered</span>
            </div>
            <div class="palette-grid">
              ${part.questionsList.map((pq, i) => {
                let cls = "palette-btn";
                if (i === mockState.qIdx) cls += " current";
                if (mockState.marked[pq.id]) cls += " marked";
                else if (mockState.answers[pq.id] !== undefined) cls += " answered";
                return `<button class="${cls}" data-jump-q="${i}">${i + 1}</button>`;
              }).join("")}
            </div>
          </div>
        </div>
      `;

      container.querySelectorAll("[data-mock-opt]").forEach((b) => {
        b.addEventListener("click", () => { mockState.answers[q.id] = Number(b.dataset.mockOpt); AudioFX.playTick(); render(); });
      });
      container.querySelector("#btn-clear-resp")?.addEventListener("click", () => { delete mockState.answers[q.id]; render(); });
      container.querySelector("#btn-mark-rev")?.addEventListener("click", () => { mockState.marked[q.id] = !mockState.marked[q.id]; render(); });
      container.querySelector("#btn-prev-mq")?.addEventListener("click", () => { if (mockState.qIdx > 0) { mockState.qIdx -= 1; render(); } });
      container.querySelector("#btn-next-mq")?.addEventListener("click", () => { if (mockState.qIdx < part.questionsList.length - 1) { mockState.qIdx += 1; render(); } });
      container.querySelectorAll("[data-jump-q]").forEach((b) => {
        b.addEventListener("click", () => { mockState.qIdx = Number(b.dataset.jumpQ); render(); });
      });
      container.querySelector("#btn-submit-part")?.addEventListener("click", confirmLockPart);
    }

    function renderMockResult(container) {
      const r = mockState.result;
      container.innerHTML = `
        <div class="card mb-16">
          <div class="flex-between flex-wrap">
            <div>
              <span class="badge badge-gold">Mock Completed (+30 XP)</span>
              <h2 class="card-title-lg mt-8">Score Breakdown</h2>
            </div>
            <button class="btn btn-primary" id="btn-back-practice">Back to Practice</button>
          </div>
          <div class="grid grid-4 mt-16">
            <div class="card-subtle"><div class="card-subtitle">Score</div><div class="card-title-lg mono-text" style="color: var(--math);">${r.score}</div></div>
            <div class="card-subtle"><div class="card-subtitle">Accuracy</div><div class="card-title-lg mono-text" style="color: var(--success);">${r.accuracy}%</div></div>
            <div class="card-subtle"><div class="card-subtitle">Attempted / Skipped</div><div class="card-title-lg mono-text">${r.attempted} / ${r.unattempted}</div></div>
            <div class="card-subtle"><div class="card-subtitle">Negative Marks Lost</div><div class="card-title-lg mono-text" style="color: var(--danger);">-${r.negLost}</div></div>
          </div>
        </div>
        <div class="card mb-16">
          <h3 class="card-title mb-12">Section-wise Breakdown</h3>
          <div class="grid grid-4">
            ${Object.values(r.sectionBreakdown).map((sec) => `
              <div class="card-subtle">
                <div class="font-semibold">${sec.name}</div>
                <div class="card-title-lg mono-text mt-4">${sec.marks} <span class="card-subtitle">/ ${sec.maxBank}</span></div>
                <div class="card-subtitle mt-4">Right: ${sec.correct} &bull; Wrong: ${sec.wrong}</div>
              </div>
            `).join("")}
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Wrong Answers (${r.wrongQuestions.length})</h3>
            ${r.wrongQuestions.length ? `<button class="btn btn-danger btn-sm" id="btn-send-all-mistakes">Send All to Mistake Log</button>` : ""}
          </div>
          ${r.wrongQuestions.length === 0
            ? `<p class="card-subtitle">Perfect accuracy—zero mistakes!</p>`
            : `<div class="grid gap-xs">
                ${r.wrongQuestions.map((wq) => `
                  <div class="card-subtle">
                    <div class="font-semibold">${Utils.escapeHtml(wq.question)}</div>
                    <div class="card-subtitle mt-4">
                      Yours: <span style="color: var(--danger);">${Utils.escapeHtml(wq.chosenOption)}</span> &bull;
                      Correct: <span style="color: var(--success);">${Utils.escapeHtml(wq.options[wq.correctIndex])}</span>
                    </div>
                  </div>
                `).join("")}
              </div>`}
        </div>
      `;
      container.querySelector("#btn-back-practice")?.addEventListener("click", () => { mode = "hub"; render(); });
      container.querySelector("#btn-send-all-mistakes")?.addEventListener("click", () => {
        r.wrongQuestions.forEach((wq) => {
          Storage.addMistakeNote({
            subject: wq.subject, topic: wq.topic, question: wq.question,
            chosenOption: wq.chosenOption, correctOption: wq.options[wq.correctIndex], explanation: wq.explanation
          });
        });
        Utils.toast(`Saved ${r.wrongQuestions.length} mistake(s) to Library.`, "success");
      });
    }

    function handleNumberKey(numIdx) {
      if (activeTab !== "practice") return false;
      if (mode === "quiz" && quizState && !quizState.revealed) {
        const q = quizState.questions[quizState.index];
        if (q && numIdx < q.options.length) {
          quizState.selected = numIdx; AudioFX.playTick(); render(); return true;
        }
      } else if (mode === "mock" && mockState) {
        const part = mockState.parts[mockState.partIdx];
        const q = part?.questionsList[mockState.qIdx];
        if (q && numIdx < q.options.length) {
          mockState.answers[q.id] = numIdx; AudioFX.playTick(); render(); return true;
        }
      }
      return false;
    }

    return { render, handleNumberKey };
  })();

  /* ========================================================================
     9. LIBRARY VIEW (CURATED RESOURCES + MARKDOWN NOTES & FORMULA HUB)
     ======================================================================== */
  const LibraryView = (function () {
    let subView = "notes"; // "notes" | "resources"
    let subjFilter = "all";
    let tagFilter = "all";
    let searchQuery = "";
    let selectedNoteId = null;

    function openNoteEditor(existing = null) {
      const state = Storage.getState();
      const isEdit = Boolean(existing);
      const note = existing || { subject: "math", topic: NODES[0].title, title: "", tag: "Formula", pinned: true, content: "" };
      Utils.openModal(isEdit ? "Edit Note" : "New Note", `
        <form id="form-note-editor">
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label">Subject</label>
              <select id="note-subj" class="select">
                ${Object.values(EXAM_CONFIG.subjects).map((s) => `<option value="${s.id}" ${note.subject === s.id ? "selected" : ""}>${s.name}</option>`).join("")}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Tag</label>
              <select id="note-tag" class="select">
                <option value="Formula" ${note.tag === "Formula" ? "selected" : ""}>Formula</option>
                <option value="Shortcut" ${note.tag === "Shortcut" ? "selected" : ""}>Shortcut</option>
                <option value="Mistake Log" ${note.tag === "Mistake Log" ? "selected" : ""}>Mistake Log</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Topic</label>
            <input id="note-topic" class="input" value="${Utils.escapeHtml(note.topic)}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Title</label>
            <input id="note-title" class="input" value="${Utils.escapeHtml(note.title)}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Markdown Content</label>
            <textarea id="note-content" class="textarea" rows="7" required>${Utils.escapeHtml(note.content)}</textarea>
          </div>
          <label class="flex-center mb-12" style="cursor: pointer;">
            <input type="checkbox" id="note-pinned" ${note.pinned ? "checked" : ""} />
            <span class="card-subtitle">Pin to Quick Formula Scratchpad</span>
          </label>
          <div class="flex-between">
            <button type="button" class="btn btn-ghost" id="btn-cancel-note">Cancel</button>
            <button type="submit" class="btn btn-primary">${isEdit ? "Save" : "Create"}</button>
          </div>
        </form>
      `, (body) => {
        body.querySelector("#btn-cancel-note").addEventListener("click", Utils.closeModal);
        body.querySelector("#form-note-editor").addEventListener("submit", (e) => {
          e.preventDefault();
          const data = {
            subject: body.querySelector("#note-subj").value,
            tag: body.querySelector("#note-tag").value,
            topic: body.querySelector("#note-topic").value.trim(),
            title: body.querySelector("#note-title").value.trim(),
            content: body.querySelector("#note-content").value.trim(),
            pinned: body.querySelector("#note-pinned").checked,
            updatedAt: new Date().toISOString()
          };
          if (isEdit) { Object.assign(existing, data); selectedNoteId = existing.id; }
          else {
            const created = { id: Utils.uid("note"), ...data };
            state.notes.unshift(created);
            selectedNoteId = created.id;
          }
          Storage.save();
          Utils.closeModal();
          Scratchpad.render();
          render();
        });
      });
    }

    function renderWorkspace(ws) {
      const state = Storage.getState();
      if (subView === "resources") {
        const res = CURATED_LIBRARY.filter((r) => subjFilter === "all" || r.subject === subjFilter);
        const topicLinks = NODES.filter((n) => subjFilter === "all" || n.subject === subjFilter)
          .filter((n) => !searchQuery || n.title.toLowerCase().includes(searchQuery.toLowerCase()));

        ws.innerHTML = `
          <div class="grid grid-3 mb-16">
            ${res.map((r) => {
              const s = EXAM_CONFIG.subjects[r.subject];
              return `
                <div class="card">
                  <span class="badge ${s.badgeClass}">${s.short}</span>
                  <h3 class="card-title mt-8">${Utils.escapeHtml(r.title)}</h3>
                  <p class="card-subtitle mt-4 mb-12">${Utils.escapeHtml(r.desc)}</p>
                  <a class="btn btn-secondary btn-sm" href="${Utils.escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">Open Portal &#8599;</a>
                </div>
              `;
            }).join("")}
          </div>
          <div class="card">
            <h3 class="card-title mb-12">Topic-Specific YouTube Search &amp; Mini-Lesson Index</h3>
            <div class="grid grid-2 gap-xs">
              ${topicLinks.map((n) => `
                <div class="task-item">
                  <div class="flex-center">
                    <span class="badge ${EXAM_CONFIG.subjects[n.subject].badgeClass}">${EXAM_CONFIG.subjects[n.subject].short}</span>
                    <span class="font-semibold">${Utils.escapeHtml(n.title)}</span>
                  </div>
                  <div class="flex-center">
                    <button class="btn btn-ghost btn-sm" data-lib-lesson="${n.id}">Lesson</button>
                    <a class="btn btn-secondary btn-sm" href="${Utils.escapeHtml(n.resources[0].url)}" target="_blank" rel="noopener noreferrer">YouTube &#8599;</a>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
        `;
        ws.querySelectorAll("[data-lib-lesson]").forEach((b) => {
          b.addEventListener("click", () => LessonDrawer.open(b.dataset.libLesson));
        });
        return;
      }

      const filtered = state.notes.filter((n) => {
        if (subjFilter !== "all" && n.subject !== subjFilter) return false;
        if (tagFilter === "FormulaSheet" && n.tag !== "Formula" && n.tag !== "Shortcut") return false;
        else if (tagFilter !== "all" && tagFilter !== "FormulaSheet" && n.tag !== tagFilter) return false;
        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          if (!n.title.toLowerCase().includes(q) && !n.topic.toLowerCase().includes(q) && !n.content.toLowerCase().includes(q)) return false;
        }
        return true;
      });
      if (!selectedNoteId || !filtered.some((n) => n.id === selectedNoteId)) selectedNoteId = filtered[0]?.id || null;
      const active = filtered.find((n) => n.id === selectedNoteId) || null;

      ws.innerHTML = `
        <div class="grid grid-split">
          <div class="card notes-list">
            <h3 class="card-title mb-12">Notes (${filtered.length})</h3>
            <div class="grid gap-xs">
              ${filtered.length === 0
                ? `<p class="card-subtitle">No notes match your filters.</p>`
                : filtered.map((n) => `
                  <button class="note-list-item ${n.id === selectedNoteId ? "active" : ""}" data-select-note="${n.id}">
                    <div class="flex-between">
                      <span class="badge ${EXAM_CONFIG.subjects[n.subject]?.badgeClass}">${EXAM_CONFIG.subjects[n.subject]?.short}</span>
                      <span class="badge ${n.tag === "Mistake Log" ? "badge-danger" : "badge-neutral"}">${Utils.escapeHtml(n.tag)}</span>
                    </div>
                    <div class="font-semibold mt-4">${Utils.escapeHtml(n.title)}</div>
                    <div class="card-subtitle mt-4">${Utils.escapeHtml(n.topic)}</div>
                  </button>
                `).join("")}
            </div>
          </div>

          <div class="card">
            ${active ? `
              <div class="card-header">
                <div>
                  <div class="flex-center mb-8">
                    <span class="badge ${EXAM_CONFIG.subjects[active.subject]?.badgeClass}">${EXAM_CONFIG.subjects[active.subject]?.name}</span>
                    <span class="badge ${active.tag === "Mistake Log" ? "badge-danger" : "badge-neutral"}">${Utils.escapeHtml(active.tag)}</span>
                  </div>
                  <h3 class="card-title-lg">${Utils.escapeHtml(active.title)}</h3>
                  <p class="card-subtitle mt-4">${Utils.escapeHtml(active.topic)}</p>
                </div>
                <div class="flex-center">
                  <button class="btn btn-secondary btn-sm" id="btn-pin-note">${active.pinned ? "Unpin" : "Pin"}</button>
                  <button class="btn btn-secondary btn-sm" id="btn-edit-note">Edit</button>
                  <button class="btn btn-danger btn-sm" id="btn-delete-note">Delete</button>
                </div>
              </div>
              <div class="md-body card-subtle">${Utils.renderMarkdown(active.content)}</div>
            ` : `<p class="card-subtitle">Select a note or create a new one.</p>`}
          </div>
        </div>
      `;

      ws.querySelectorAll("[data-select-note]").forEach((b) => {
        b.addEventListener("click", () => { selectedNoteId = b.dataset.selectNote; renderWorkspace(ws); });
      });
      ws.querySelector("#btn-pin-note")?.addEventListener("click", () => {
        if (!active) return;
        active.pinned = !active.pinned;
        Storage.save();
        Scratchpad.render();
        renderWorkspace(ws);
      });
      ws.querySelector("#btn-edit-note")?.addEventListener("click", () => { if (active) openNoteEditor(active); });
      ws.querySelector("#btn-delete-note")?.addEventListener("click", () => {
        if (!active) return;
        state.notes = state.notes.filter((n) => n.id !== active.id);
        selectedNoteId = null;
        Storage.save();
        Scratchpad.render();
        renderWorkspace(ws);
      });
    }

    function render() {
      const container = document.getElementById("tab-library");
      if (!container) return;

      container.innerHTML = `
        <div class="card mb-16">
          <div class="flex-between flex-wrap">
            <div>
              <h2 class="card-title-lg">Resource Library &amp; Notes Hub</h2>
              <p class="card-subtitle mt-4">Offline Markdown formulas, Mistake Log, and curated external portals.</p>
            </div>
            <div class="flex-center">
              <div class="pill-group">
                <button class="pill-btn ${subView === "notes" ? "active" : ""}" data-lib-view="notes">Notes &amp; Formulas</button>
                <button class="pill-btn ${subView === "resources" ? "active" : ""}" data-lib-view="resources">Curated Portals</button>
              </div>
              <button class="btn btn-primary btn-sm" id="btn-new-note">+ New Note</button>
            </div>
          </div>

          <div class="flex-between flex-wrap mt-12 gap-sm">
            <div class="pill-group">
              <button class="pill-btn ${subjFilter === "all" ? "active" : ""}" data-lib-subj="all">All</button>
              ${Object.values(EXAM_CONFIG.subjects).map((s) => `
                <button class="pill-btn ${subjFilter === s.id ? "active" : ""}" data-lib-subj="${s.id}">${s.short}</button>
              `).join("")}
            </div>
            ${subView === "notes" ? `
              <div class="pill-group">
                <button class="pill-btn ${tagFilter === "FormulaSheet" ? "active" : ""}" data-lib-tag="FormulaSheet">Formula Sheet</button>
                ${["all", "Formula", "Shortcut", "Mistake Log"].map((tg) => `
                  <button class="pill-btn ${tagFilter === tg ? "active" : ""}" data-lib-tag="${tg}">${tg === "all" ? "All Tags" : tg}</button>
                `).join("")}
              </div>
            ` : ""}
            <input type="search" id="lib-search" class="input input-search" placeholder="Search..." value="${Utils.escapeHtml(searchQuery)}" />
          </div>
        </div>
        <div id="library-workspace"></div>
      `;

      const ws = container.querySelector("#library-workspace");
      renderWorkspace(ws);

      container.querySelector("#btn-new-note")?.addEventListener("click", () => openNoteEditor(null));
      container.querySelectorAll("[data-lib-view]").forEach((b) => {
        b.addEventListener("click", () => { subView = b.dataset.libView; render(); });
      });
      container.querySelectorAll("[data-lib-subj]").forEach((b) => {
        b.addEventListener("click", () => { subjFilter = b.dataset.libSubj; render(); });
      });
      container.querySelectorAll("[data-lib-tag]").forEach((b) => {
        b.addEventListener("click", () => { tagFilter = b.dataset.libTag; render(); });
      });
      container.querySelector("#lib-search")?.addEventListener("input", (e) => {
        searchQuery = e.target.value;
        renderWorkspace(ws);
      });
    }

    return { render };
  })();

  /* ========================================================================
     10. PROGRESS VIEW, CHARTS & SHAREABLE PNG SUMMARY CARD
     ======================================================================== */
  const ProgressView = (function () {
    function renderBarChart(labels, values, color, unit = "") {
      const maxVal = Math.max(1, ...values);
      const w = 500, h = 185, padL = 32, padB = 26, padT = 18;
      const chartW = w - padL - 12, chartH = h - padT - padB;
      const barW = Math.max(14, Math.floor(chartW / labels.length) - 10);

      const bars = values.map((val, i) => {
        const x = padL + i * (chartW / labels.length) + 5;
        const bh = Math.round((val / maxVal) * chartH);
        const y = padT + chartH - bh;
        return `
          <g>
            <rect x="${x}" y="${y}" width="${barW}" height="${bh}" rx="3" fill="${color}" opacity="0.88"></rect>
            ${val > 0 ? `<text x="${x + barW / 2}" y="${y - 5}" text-anchor="middle" fill="var(--ink-secondary)" font-size="10">${val}${unit}</text>` : ""}
            <text x="${x + barW / 2}" y="${h - 8}" text-anchor="middle" fill="var(--ink-muted)" font-size="9">${labels[i].slice(5)}</text>
          </g>
        `;
      }).join("");

      return `
        <svg class="chart-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">
          <line x1="${padL}" y1="${padT + chartH}" x2="${w - 8}" y2="${padT + chartH}" stroke="var(--border-strong)" />
          ${bars}
        </svg>
      `;
    }

    function renderLineChart(points, color) {
      if (!points.length) return `<p class="card-subtitle" style="padding: 36px 0; text-align: center;">Complete a timed mock test to view trends.</p>`;
      const w = 500, h = 185, padL = 36, padB = 26, padT = 20;
      const chartW = w - padL - 16, chartH = h - padT - padB;
      const maxVal = Math.max(100, ...points.map((p) => p.score));
      const minVal = Math.min(0, ...points.map((p) => p.score));
      const range = Math.max(1, maxVal - minVal);
      const coords = points.map((p, i) => ({
        x: points.length === 1 ? padL + chartW / 2 : padL + (i / (points.length - 1)) * chartW,
        y: padT + chartH - ((p.score - minVal) / range) * chartH,
        ...p
      }));
      const poly = coords.map((c) => `${c.x},${c.y}`).join(" ");
      return `
        <svg class="chart-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">
          <line x1="${padL}" y1="${padT + chartH}" x2="${w - 8}" y2="${padT + chartH}" stroke="var(--border-strong)" />
          ${points.length > 1 ? `<polyline fill="none" stroke="${color}" stroke-width="2.5" points="${poly}" />` : ""}
          ${coords.map((c, i) => `
            <circle cx="${c.x}" cy="${c.y}" r="4.5" fill="${color}" stroke="var(--bg-surface)" stroke-width="2"></circle>
            <text x="${c.x}" y="${c.y - 9}" text-anchor="middle" fill="var(--ink-primary)" font-size="10">${c.score}</text>
            <text x="${c.x}" y="${h - 8}" text-anchor="middle" fill="var(--ink-muted)" font-size="9">#${i + 1}</text>
          `).join("")}
        </svg>
      `;
    }

    function downloadShareCardPNG() {
      const state = Storage.getState();
      const stats = computeSyllabusStats();
      const c = getCountdownParts();
      const canvas = document.createElement("canvas");
      canvas.width = 820;
      canvas.height = 420;
      const ctx = canvas.getContext("2d");

      // Warm editorial card background
      ctx.fillStyle = "#FAF8F5";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "#E5E0D8";
      ctx.lineWidth = 4;
      ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);

      ctx.fillStyle = "#18181B";
      ctx.font = "bold 28px sans-serif";
      ctx.fillText("NIMCET 2027 Command Center", 48, 72);

      ctx.fillStyle = "#52525B";
      ctx.font = "16px sans-serif";
      ctx.fillText(`Snapshot • ${Utils.getTodayStr()} • ${c.days} days until exam`, 48, 102);

      const metrics = [
        { label: "STUDY STREAK", val: `${state.gamification.streakCount} Days`, color: "#C25E00" },
        { label: "TOTAL XP", val: `${state.gamification.xp} XP`, color: "#D97706" },
        { label: "ROADMAP MASTERY", val: `${stats.overallPct}%`, color: "#2563EB" }
      ];
      metrics.forEach((m, i) => {
        const x = 48 + i * 246;
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(x, 134, 226, 100);
        ctx.strokeStyle = "#E5E0D8";
        ctx.lineWidth = 2;
        ctx.strokeRect(x, 134, 226, 100);
        ctx.fillStyle = "#71717A";
        ctx.font = "bold 12px monospace";
        ctx.fillText(m.label, x + 18, 165);
        ctx.fillStyle = m.color;
        ctx.font = "bold 30px monospace";
        ctx.fillText(m.val, x + 18, 208);
      });

      ctx.fillStyle = "#18181B";
      ctx.font = "bold 15px sans-serif";
      ctx.fillText("Subject Mastery Breakdown", 48, 278);
      Object.values(EXAM_CONFIG.subjects).forEach((s, i) => {
        const bx = 48 + i * 184;
        const b = stats.bySubj[s.id];
        const pct = b.total ? Math.round((b.completed / b.total) * 100) : 0;
        ctx.fillStyle = "#52525B";
        ctx.font = "13px sans-serif";
        ctx.fillText(`${s.short}: ${pct}%`, bx, 310);
        ctx.fillStyle = "#E5E0D8";
        ctx.fillRect(bx, 322, 160, 10);
        ctx.fillStyle = s.id === "math" ? "#2563EB" : s.id === "reasoning" ? "#C25E00" : s.id === "computer" ? "#15803D" : "#6D4C7D";
        ctx.fillRect(bx, 322, Math.round(160 * (pct / 100)), 10);
      });

      ctx.fillStyle = "#71717A";
      ctx.font = "12px monospace";
      ctx.fillText("All study data stored privately in local browser storage.", 48, 378);

      const a = document.createElement("a");
      a.download = `nimcet-2027-progress-${Utils.getTodayStr()}.png`;
      a.href = canvas.toDataURL("image/png");
      document.body.appendChild(a);
      a.click();
      a.remove();
      Utils.toast("Progress PNG card downloaded!", "success");
    }

    function render() {
      const container = document.getElementById("tab-progress");
      if (!container) return;

      const state = Storage.getState();
      const days = Utils.getPastDays(10);
      const studyHours = days.map((d) => Number(((state.dailyLogs[d]?.studyMinutes || 0) / 60).toFixed(1)));
      const problems = days.map((d) => state.dailyLogs[d]?.problemsSolved || 0);
      const stats = computeSyllabusStats();

      const weakest = NODES.map((n) => {
        const prog = state.nodeProgress[n.id];
        const ts = state.topicStats[n.title] || { attempted: 0, correct: 0 };
        const acc = ts.attempted ? Math.round((ts.correct / ts.attempted) * 100) : null;
        const score = (6 - prog.confidence) * 20 + (100 - (acc ?? 60)) * 0.5;
        return { node: n, prog, acc, score };
      }).sort((a, b) => b.score - a.score).slice(0, 5);

      container.innerHTML = `
        <div class="card mb-16">
          <div class="flex-between flex-wrap">
            <div>
              <h2 class="card-title-lg">Analytics &amp; Shareable Progress</h2>
              <p class="card-subtitle mt-4">Track study consistency, mock trends, and export your accountability card.</p>
            </div>
            <div class="flex-center flex-wrap">
              <button class="btn btn-secondary btn-sm" id="btn-copy-summary">Copy Summary</button>
              <button class="btn btn-primary btn-sm" id="btn-download-png">Download PNG Card</button>
            </div>
          </div>
          <form id="form-quick-log" class="flex-center flex-wrap mt-12">
            <input type="number" id="log-mins" class="input input-compact" min="5" max="600" placeholder="+Mins" />
            <input type="number" id="log-probs" class="input input-compact" min="1" max="300" placeholder="+Qs" />
            <button type="submit" class="btn btn-secondary btn-sm">Log Today</button>
          </form>
        </div>

        <div class="grid grid-2 mb-16">
          <div class="card"><h3 class="card-title mb-12">Daily Study Hours (10d)</h3>${renderBarChart(days, studyHours, "var(--math)", "h")}</div>
          <div class="card"><h3 class="card-title mb-12">Problems Solved / Day (10d)</h3>${renderBarChart(days, problems, "var(--computer)", "")}</div>
        </div>

        <div class="grid grid-2">
          <div class="card"><h3 class="card-title mb-12">Mock Test Score Trend</h3>${renderLineChart(state.mockHistory.slice(-10), "var(--reasoning)")}</div>
          <div class="card">
            <h3 class="card-title mb-12">Top 5 Weakest Topics (Study Next)</h3>
            <div class="grid gap-xs">
              ${weakest.map((w, i) => `
                <button class="note-list-item" data-weak-open="${w.node.id}">
                  <div class="flex-between">
                    <div class="flex-center">
                      <strong class="mono-text" style="color: var(--danger);">#${i + 1}</strong>
                      <span class="badge ${EXAM_CONFIG.subjects[w.node.subject].badgeClass}">${EXAM_CONFIG.subjects[w.node.subject].short}</span>
                      <span class="font-semibold">${Utils.escapeHtml(w.node.title)}</span>
                    </div>
                    <span class="card-subtitle mono-text">${w.prog.confidence}&#9733; &bull; ${w.acc === null ? "No Qs" : `${w.acc}%`}</span>
                  </div>
                </button>
              `).join("")}
            </div>
          </div>
        </div>
      `;

      container.querySelector("#btn-download-png")?.addEventListener("click", downloadShareCardPNG);
      container.querySelector("#btn-copy-summary")?.addEventListener("click", async () => {
        const txt = `NIMCET 2027 Update (${Utils.getTodayStr()}): ${state.gamification.streakCount}-day streak | ${state.gamification.xp} XP | ${stats.overallPct}% Roadmap Mastery (${stats.completed}/${stats.total} topics).`;
        try {
          await navigator.clipboard.writeText(txt);
          Utils.toast("Progress summary copied to clipboard!", "success");
        } catch (_) {
          Utils.toast(txt, "info");
        }
      });

      container.querySelector("#form-quick-log")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const m = Number(container.querySelector("#log-mins").value) || 0;
        const p = Number(container.querySelector("#log-probs").value) || 0;
        if (m > 0) Storage.logStudyMinutes(m);
        if (p > 0) Storage.logProblemsSolved(p);
        if (m > 0 || p > 0) { AudioFX.playTick(); Utils.toast("Logged!", "success"); render(); }
      });

      container.querySelectorAll("[data-weak-open]").forEach((b) => {
        b.addEventListener("click", () => LessonDrawer.open(b.dataset.weakOpen));
      });
    }

    return { render };
  })();

  /* ========================================================================
     11. FLOATING FORMULA SCRATCHPAD
     ======================================================================== */
  const Scratchpad = (function () {
    function render() {
      const state = Storage.getState();
      const ta = document.getElementById("scratchpad-text");
      const list = document.getElementById("scratchpad-formulas");
      if (ta && ta.value !== state.scratchpad) ta.value = state.scratchpad || "";
      if (list) {
        const pinned = state.notes.filter((n) => n.pinned || n.tag === "Formula" || n.tag === "Shortcut").slice(0, 6);
        list.innerHTML = pinned.map((n) => `
          <div class="card-subtle" style="padding: 9px 11px;">
            <div class="font-semibold" style="font-size: 12px;">${Utils.escapeHtml(n.title)}</div>
            <div class="md-body" style="font-size: 11.5px; margin-top: 4px;">${Utils.renderMarkdown(n.content)}</div>
          </div>
        `).join("");
      }
    }

    function init() {
      const fab = document.getElementById("scratchpad-fab");
      const panel = document.getElementById("scratchpad-panel");
      const closeBtn = document.getElementById("scratchpad-close");
      const ta = document.getElementById("scratchpad-text");

      fab?.addEventListener("click", () => {
        panel?.classList.toggle("hidden");
        render();
      });
      closeBtn?.addEventListener("click", () => panel?.classList.add("hidden"));
      ta?.addEventListener("input", () => {
        Storage.getState().scratchpad = ta.value;
        Storage.save();
      });
      render();
    }

    return { init, render };
  })();

  /* ========================================================================
     12. ROUTER, SETTINGS BACKUP & KEYBOARD SHORTCUTS
     ======================================================================== */
  function renderActiveTab() {
    renderHUD();
    switch (activeTab) {
      case "roadmap": RoadmapView.render(); break;
      case "today": TodayView.render(); break;
      case "practice": PracticeView.render(); break;
      case "library": LibraryView.render(); break;
      case "progress": ProgressView.render(); break;
    }
  }

  function switchTab(name) {
    activeTab = name;
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("active", p.id === `tab-${name}`));
    renderActiveTab();
  }

  function openGoalModal() {
    const state = Storage.getState();
    Utils.openModal("Daily XP Goal", `
      <form id="form-xp-goal">
        <div class="form-group">
          <label class="form-label">Target XP per day (default 50 XP)</label>
          <input type="number" id="input-xp-goal" class="input" min="10" max="500" step="10" value="${state.settings.dailyXpGoal || 50}" />
        </div>
        <div class="flex-between mt-16">
          <button type="button" class="btn btn-ghost" id="btn-cancel-xp">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Goal</button>
        </div>
      </form>
    `, (body) => {
      body.querySelector("#btn-cancel-xp").addEventListener("click", Utils.closeModal);
      body.querySelector("#form-xp-goal").addEventListener("submit", (e) => {
        e.preventDefault();
        state.settings.dailyXpGoal = Math.max(10, Math.min(500, Number(body.querySelector("#input-xp-goal").value) || 50));
        Storage.save();
        Utils.closeModal();
        renderActiveTab();
      });
    });
  }

  function openSettingsModal() {
    Utils.openModal("Data Backup & Exam Rules", `
      <div class="grid gap-md">
        <div class="card-subtle">
          <h3 class="card-title">JSON Backup &amp; Portability</h3>
          <p class="card-subtitle mt-4">All progress stays privately in your browser's localStorage.</p>
          <div class="flex-center flex-wrap mt-12">
            <button class="btn btn-primary btn-sm" id="btn-export-json">Export JSON Backup</button>
            <label class="btn btn-secondary btn-sm" style="cursor: pointer;">
              Import JSON
              <input type="file" id="input-import-json" accept=".json,application/json" style="display: none;" />
            </label>
          </div>
        </div>

        <div class="card-subtle">
          <h3 class="card-title">NIMCET 2027 Marking Rules</h3>
          <p class="card-subtitle mt-4">&bull; <strong>Part I (70m):</strong> 50 Math Qs (+12 / -3 = 600 marks)</p>
          <p class="card-subtitle mt-4">&bull; <strong>Part II (30m):</strong> 40 Reasoning Qs (+6 / -1.5 = 240 marks)</p>
          <p class="card-subtitle mt-4">&bull; <strong>Part III (20m):</strong> 20 CS (+6/-1.5 = 120) + 10 English (+4/-1 = 40)</p>
        </div>

        <div class="card-subtle">
          <h3 class="card-title" style="color: var(--danger);">Reset Demo Data</h3>
          <p class="card-subtitle mt-4">Restore initial 6-unit roadmap, notes, and sample MCQs.</p>
          <button class="btn btn-danger btn-sm mt-12" id="btn-reset-all">Reset Demo Data</button>
        </div>
      </div>
    `, (body) => {
      body.querySelector("#btn-export-json").addEventListener("click", () => {
        Storage.exportBackup();
        Utils.toast("Backup JSON downloaded.", "success");
      });
      body.querySelector("#input-import-json").addEventListener("change", (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            Storage.importBackup(reader.result);
            Utils.closeModal();
            Scratchpad.render();
            renderActiveTab();
            Utils.toast("Backup restored!", "success");
          } catch (err) {
            Utils.toast(err.message, "error");
          }
        };
        reader.readAsText(file);
      });

      const resetBtn = body.querySelector("#btn-reset-all");
      let armed = false;
      resetBtn.addEventListener("click", () => {
        if (!armed) {
          armed = true;
          resetBtn.textContent = "Click again to confirm reset";
          setTimeout(() => { armed = false; if (resetBtn.isConnected) resetBtn.textContent = "Reset Demo Data"; }, 3500);
          return;
        }
        Storage.resetToDefaults();
        Utils.closeModal();
        Scratchpad.render();
        renderActiveTab();
        Utils.toast("Reset to fresh demo state.", "info");
      });
    });
  }

  function init() {
    const state = Storage.getState();
    applyTheme(state.settings.theme || "light");
    renderSoundToggle();
    Scratchpad.init();

    document.querySelectorAll(".nav-btn").forEach((b) => {
      b.addEventListener("click", () => switchTab(b.dataset.tab));
    });

    document.getElementById("btn-theme-toggle")?.addEventListener("click", () => {
      state.settings.theme = state.settings.theme === "dark" ? "light" : "dark";
      Storage.save();
      applyTheme(state.settings.theme);
    });

    document.getElementById("btn-sound-toggle")?.addEventListener("click", () => {
      state.settings.soundEnabled = !state.settings.soundEnabled;
      Storage.save();
      renderSoundToggle();
      if (state.settings.soundEnabled) AudioFX.playTick();
    });

    document.getElementById("hud-goal-ring")?.addEventListener("click", openGoalModal);
    document.getElementById("btn-settings")?.addEventListener("click", openSettingsModal);

    // Drawer & Modal close handlers
    document.getElementById("drawer-close")?.addEventListener("click", LessonDrawer.close);
    document.getElementById("lesson-drawer-backdrop")?.addEventListener("click", (e) => {
      if (e.target.id === "lesson-drawer-backdrop") LessonDrawer.close();
    });
    document.getElementById("modal-close")?.addEventListener("click", Utils.closeModal);
    document.getElementById("modal-root")?.addEventListener("click", (e) => {
      if (e.target.id === "modal-root") Utils.closeModal();
    });

    // Global Keyboard Shortcuts: Esc, Space (Pomodoro), 1-4 (MCQs)
    document.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      if (e.key === "Escape") {
        LessonDrawer.close();
        Utils.closeModal();
        document.getElementById("scratchpad-panel")?.classList.add("hidden");
        return;
      }
      if (typing) return;

      if (e.code === "Space" && tag !== "BUTTON") {
        e.preventDefault();
        TodayView.togglePomo();
        return;
      }
      if (["1", "2", "3", "4"].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (LessonDrawer.handleNumberKey(idx)) return;
        PracticeView.handleNumberKey(idx);
      }
    });

    if (!countdownId) countdownId = setInterval(updateCountdownDOM, 1000);
    let scrollRaf = null;
    window.addEventListener("scroll", () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = null;
        const bar = document.getElementById("scroll-progress");
        if (!bar) return;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
        bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      });
    }, { passive: true });
    switchTab("roadmap");
  }

  document.addEventListener("DOMContentLoaded", init);
})();

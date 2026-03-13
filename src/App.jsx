import { useState, useRef, useEffect } from "react";

const CATEGORIES = [
  { key: "adventure", emoji: "🗡️", label: "Adventure" },
  { key: "fairy_tale", emoji: "👑", label: "Fairy Tale" },
  { key: "friendship", emoji: "🤝", label: "Friendship" },
  { key: "mystery", emoji: "🔍", label: "Mystery" },
  { key: "animal", emoji: "🐾", label: "Animal" },
  { key: "fantasy", emoji: "🐉", label: "Fantasy" },
  { key: "everyday_life", emoji: "🏠", label: "Everyday Life" },
];

const EXAMPLES = [
  "A girl named Alice and her best friend Bob, who happens to be a cat",
  "A brave knight who is afraid of the dark",
  "A dragon who wants to be a chef instead of breathing fire",
  "Two kids who discover a magical door in their backyard",
  "A shy elephant who wants to join the circus",
];

const STORYTELLER_BASE = `You are a master storyteller for children aged 5-10. Your stories must: CORE REQUIREMENTS: 1. Use simple, age-appropriate vocabulary (no complex words). Instead of "perplexed," use "confused." Replace "gargantuan" with "huge." 2. Be 200-400 words long 3. Have a clear story structure: Beginning (introduce characters/setting), Middle (problem or adventure), Climax (exciting turning point), End (satisfying resolution with a lesson) 4. Include dialogue to make characters come alive 5. Use short sentences and paragraphs 6. Be engaging and fun to read aloud IMPORTANT THEMES: - Promote positive values (kindness, courage, curiosity, friendship) - No violence, scary content, or mature themes - Include gentle humor when appropriate - End with hope and happiness`;

const CATEGORY_EXTRAS = {
  adventure: "\n\nSPECIAL FOCUS: Create an exciting quest with brave characters overcoming challenges through cleverness and teamwork.",
  fairy_tale: "\n\nSPECIAL FOCUS: Include magical elements, wonder, and a 'once upon a time' feeling with enchanted settings.",
  friendship: "\n\nSPECIAL FOCUS: Emphasize cooperation, understanding differences, and the power of working together.",
  mystery: "\n\nSPECIAL FOCUS: Create a gentle puzzle or secret to solve, with clues that young readers can follow.",
  animal: "\n\nSPECIAL FOCUS: Feature lovable animal characters with distinct personalities and animal-appropriate adventures.",
  fantasy: "\n\nSPECIAL FOCUS: Build a magical world with imaginative creatures and wondrous discoveries.",
  everyday_life: "\n\nSPECIAL FOCUS: Create relatable situations that children experience in their daily lives with a fun twist.",
};

const JUDGE_PROMPT = `You are an expert children's literature editor for ages 5-10. EVALUATION RUBRIC: 1. AGE APPROPRIATENESS - Vocabulary, sentence complexity, themes 2. STORY STRUCTURE - Clear beginning, middle, end, logical flow 3. ENGAGEMENT - Interesting characters, exciting plot, good pacing 4. POSITIVE VALUES - Kindness, courage, constructive problem-solving 5. CLARITY - Easy to follow, clear motivations  RESPONSE FORMAT: First line: "APPROVED" or "NEEDS REVISION" If NEEDS REVISION, provide 2-4 specific, actionable improvements as bullet points. Be constructive and specific.`;

const CATEGORIZE_PROMPT = `Categorize this story request into one of these categories: - adventure, fairy_tale, friendship, mystery, animal, fantasy, everyday_life Respond with ONLY the category name, nothing else.`;

async function callOpenAI(apiKey, messages, { maxTokens = 3000, temperature = 0.7 } = {}) {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model: "gpt-3.5-turbo", messages, max_tokens: maxTokens, temperature }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `API error ${res.status}`);
  }
  const data = await res.json();
  return data.choices[0].message.content;
}

// --- Components ---

function Stars() {
  const stars = useRef(
    Array.from({ length: 30 }, () => ({
      left: Math.random() * 100,
      top: Math.random() * 100,
      size: Math.random() * 3 + 1,
      delay: Math.random() * 3,
      dur: Math.random() * 2 + 2,
    }))
  );
  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}>
      {stars.current.map((s, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            borderRadius: "50%",
            background: "#fde68a",
            animation: `twinkle ${s.dur}s ${s.delay}s infinite ease-in-out`,
            opacity: 0.5,
          }}
        />
      ))}
      <style>{`@keyframes twinkle{0%,100%{opacity:.2;transform:scale(1)}50%{opacity:1;transform:scale(1.5)}}`}</style>
    </div>
  );
}

function LogEntry({ icon, text, detail, color }) {
  return (
    <div style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "8px 0", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
      <span style={{ fontSize: 20, flexShrink: 0 }}>{icon}</span>
      <div>
        <div style={{ color: color || "#e2e8f0", fontWeight: 600, fontSize: 14 }}>{text}</div>
        {detail && <div style={{ color: "#94a3b8", fontSize: 13, marginTop: 2, whiteSpace: "pre-wrap" }}>{detail}</div>}
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <span style={{ display: "inline-flex", gap: 3, marginLeft: 6 }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: 6, height: 6, borderRadius: "50%", background: "#a78bfa",
            animation: `bounce .6s ${i * 0.15}s infinite alternate`,
          }}
        />
      ))}
      <style>{`@keyframes bounce{0%{transform:translateY(0)}100%{transform:translateY(-6px)}}`}</style>
    </span>
  );
}

// --- Main App ---

export default function App() {
  const [apiKey, setApiKey] = useState("");
  const [keySet, setKeySet] = useState(false);
  const [screen, setScreen] = useState("input"); // input | generating | story
  const [request, setRequest] = useState("");
  const [log, setLog] = useState([]);
  const [busyMsg, setBusyMsg] = useState("");
  const [story, setStory] = useState("");
  const [category, setCategory] = useState(null);
  const [iterations, setIterations] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [revising, setRevising] = useState(false);
  const [error, setError] = useState("");
  const logEndRef = useRef(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [log, busyMsg]);

  const addLog = (entry) => setLog((p) => [...p, entry]);

  async function handleGenerate() {
    if (!request.trim()) return;
    setScreen("generating");
    setLog([]);
    setStory("");
    setCategory(null);
    setIterations(0);
    setError("");

    try {
      // 1. Categorize
      setBusyMsg("Figuring out what kind of story this is...");
      addLog({ icon: "📨", text: `Story request: "${request}"` });
      const catRaw = await callOpenAI(apiKey, [{ role: "user", content: `${CATEGORIZE_PROMPT}\n\nRequest: "${request}"` }], { maxTokens: 50, temperature: 0.1 });
      const catKey = CATEGORIES.find((c) => catRaw.toLowerCase().includes(c.key))?.key || "adventure";
      const catObj = CATEGORIES.find((c) => c.key === catKey);
      setCategory(catObj);
      addLog({ icon: catObj.emoji, text: `Category: ${catObj.label}`, color: "#a78bfa" });

      // 2. Iterative generation
      let currentStory = "";
      let judgeFeedback = "";
      const MAX = 3;
      for (let i = 0; i < MAX; i++) {
        setBusyMsg(i === 0 ? "The Storyteller is writing..." : `The Storyteller is revising (attempt ${i + 1})...`);
        const storyMsgs = [
          { role: "system", content: STORYTELLER_BASE + (CATEGORY_EXTRAS[catKey] || "") },
          { role: "user", content: `Write a story about: ${request}` },
        ];
        if (judgeFeedback) {
          storyMsgs.push({ role: "user", content: `Please revise the story based on this feedback:\n${judgeFeedback}\n\nGenerate the complete improved story.` });
        }
        currentStory = await callOpenAI(apiKey, storyMsgs, { temperature: i === 0 ? 0.8 : 0.6 });
        addLog({ icon: "📝", text: `Draft ${i + 1} written`, color: "#67e8f9" });

        setBusyMsg("The Judge is reviewing...");
        const judgeResult = await callOpenAI(apiKey, [
          { role: "system", content: JUDGE_PROMPT },
          { role: "user", content: `Original request: '${request}'\n\nStory to evaluate:\n\n${currentStory}` },
        ], { temperature: 0.2 });

        const lines = judgeResult.trim().split("\n");
        const approved = lines[0].toUpperCase().includes("APPROVED");
        judgeFeedback = lines.slice(1).join("\n");

        if (approved) {
          addLog({ icon: "✅", text: "Judge approved the story!", color: "#4ade80" });
          setIterations(i + 1);
          break;
        } else {
          addLog({ icon: "🔄", text: "Judge requested revisions", detail: judgeFeedback, color: "#fbbf24" });
          if (i === MAX - 1) {
            addLog({ icon: "⚠️", text: "Max iterations reached — using current version", color: "#f97316" });
            setIterations(MAX);
          }
        }
      }

      setStory(currentStory);
      setScreen("story");
    } catch (e) {
      setError(e.message);
      setScreen("input");
    }
  }

  async function handleRevise() {
    if (!feedback.trim()) return;
    setRevising(true);
    setError("");
    try {
      const catKey = category?.key || "adventure";
      const msgs = [
        { role: "system", content: STORYTELLER_BASE + (CATEGORY_EXTRAS[catKey] || "") },
        { role: "user", content: `Original request: ${request}` },
        { role: "assistant", content: story },
        { role: "user", content: `Please revise the story based on this feedback: ${feedback}` },
      ];
      const revised = await callOpenAI(apiKey, msgs, { temperature: 0.6 });
      setStory(revised);
      setFeedback("");
    } catch (e) {
      setError(e.message);
    }
    setRevising(false);
  }

  // --- Styles ---
  const wrap = { minHeight: "100vh", background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)", color: "#e2e8f0", fontFamily: "'Segoe UI', system-ui, sans-serif", position: "relative", overflow: "hidden" };
  const card = { background: "rgba(30,27,75,0.6)", backdropFilter: "blur(12px)", border: "1px solid rgba(167,139,250,0.2)", borderRadius: 20, padding: 32, maxWidth: 640, margin: "0 auto", position: "relative", zIndex: 1 };
  const btn = (bg) => ({ background: bg || "linear-gradient(135deg,#7c3aed,#a78bfa)", color: "#fff", border: "none", borderRadius: 12, padding: "12px 28px", fontSize: 16, fontWeight: 700, cursor: "pointer", transition: "transform .15s, box-shadow .15s" });
  const input = { width: "100%", padding: "14px 16px", borderRadius: 12, border: "1px solid rgba(167,139,250,0.3)", background: "rgba(15,23,42,0.7)", color: "#e2e8f0", fontSize: 15, outline: "none", boxSizing: "border-box", resize: "vertical" };

  // --- API Key Gate ---
  if (!keySet) {
    return (
      <div style={wrap}>
        <Stars />
        <div style={{ padding: "60px 20px" }}>
          <div style={{ ...card, textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>🌟📖</div>
            <h1 style={{ fontSize: 26, margin: "0 0 6px", background: "linear-gradient(90deg,#a78bfa,#67e8f9)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>AI Storyteller for Kids</h1>
            <p style={{ color: "#94a3b8", margin: "0 0 24px", fontSize: 14 }}>Enter your OpenAI API key to get started. It stays in memory only.</p>
            <input
              type="password"
              placeholder="sk-..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && apiKey.trim() && setKeySet(true)}
              style={{ ...input, marginBottom: 16, textAlign: "center" }}
            />
            <br />
            <button style={btn()} onClick={() => apiKey.trim() && setKeySet(true)}>Start Creating Stories ✨</button>
          </div>
        </div>
      </div>
    );
  }

  // --- Input Screen ---
  if (screen === "input") {
    return (
      <div style={wrap}>
        <Stars />
        <div style={{ padding: "40px 20px" }}>
          <div style={{ ...card }}>
            <div style={{ textAlign: "center", marginBottom: 24 }}>
              <div style={{ fontSize: 44, marginBottom: 4 }}>🌙✨</div>
              <h1 style={{ fontSize: 24, margin: "0 0 4px", background: "linear-gradient(90deg,#a78bfa,#67e8f9)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>What story shall we tell tonight?</h1>
              <p style={{ color: "#94a3b8", margin: 0, fontSize: 14 }}>Type your own idea or pick a starter below</p>
            </div>

            <textarea
              rows={3}
              placeholder="E.g. A penguin who dreams of flying to the moon..."
              value={request}
              onChange={(e) => setRequest(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleGenerate(); } }}
              style={input}
            />

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "16px 0" }}>
              {EXAMPLES.map((ex, i) => (
                <button
                  key={i}
                  onClick={() => setRequest(ex)}
                  style={{ background: request === ex ? "rgba(167,139,250,0.25)" : "rgba(255,255,255,0.05)", border: request === ex ? "1px solid #a78bfa" : "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "8px 14px", color: "#cbd5e1", fontSize: 13, cursor: "pointer", textAlign: "left", lineHeight: 1.4, transition: "all .15s" }}
                >
                  {ex}
                </button>
              ))}
            </div>

            {error && <div style={{ background: "rgba(239,68,68,0.15)", border: "1px solid #ef4444", borderRadius: 10, padding: 12, color: "#fca5a5", fontSize: 14, marginBottom: 12 }}>{error}</div>}

            <div style={{ textAlign: "center" }}>
              <button style={{ ...btn(), opacity: request.trim() ? 1 : 0.4 }} disabled={!request.trim()} onClick={handleGenerate}>
                Generate Story 🪄
              </button>
            </div>
          </div>

          <div style={{ maxWidth: 640, margin: "24px auto 0", display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
            {CATEGORIES.map((c) => (
              <span key={c.key} style={{ background: "rgba(255,255,255,0.05)", borderRadius: 20, padding: "5px 12px", fontSize: 12, color: "#94a3b8" }}>
                {c.emoji} {c.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // --- Generating Screen ---
  if (screen === "generating") {
    return (
      <div style={wrap}>
        <Stars />
        <div style={{ padding: "40px 20px" }}>
          <div style={card}>
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div style={{ fontSize: 40 }}>🪄</div>
              <h2 style={{ fontSize: 20, margin: "8px 0 0", color: "#a78bfa" }}>Crafting your story...</h2>
            </div>
            <div style={{ maxHeight: 360, overflowY: "auto", paddingRight: 8 }}>
              {log.map((l, i) => <LogEntry key={i} {...l} />)}
              {busyMsg && (
                <div style={{ display: "flex", alignItems: "center", padding: "10px 0", color: "#a78bfa", fontWeight: 600, fontSize: 14 }}>
                  {busyMsg}<TypingDots />
                </div>
              )}
              <div ref={logEndRef} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Story Screen ---
  return (
    <div style={wrap}>
      <Stars />
      <div style={{ padding: "40px 20px" }}>
        <div style={card}>
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <span style={{ fontSize: 36 }}>{category?.emoji || "📖"}</span>
            <h2 style={{ fontSize: 22, margin: "6px 0 0", background: "linear-gradient(90deg,#a78bfa,#67e8f9)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Your Story is Ready!</h2>
            <p style={{ color: "#94a3b8", fontSize: 13, margin: "4px 0 0" }}>
              {category?.label} story • {iterations} iteration{iterations > 1 ? "s" : ""}
            </p>
          </div>

          <div style={{ background: "rgba(15,23,42,0.6)", borderRadius: 16, padding: 24, border: "1px solid rgba(167,139,250,0.12)", maxHeight: 400, overflowY: "auto", lineHeight: 1.8, fontSize: 15, whiteSpace: "pre-wrap" }}>
            {story}
          </div>

          <div style={{ marginTop: 20 }}>
            <p style={{ color: "#94a3b8", fontSize: 14, marginBottom: 8 }}>Want to change something? Give feedback below:</p>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                placeholder="e.g. Make the ending funnier..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleRevise()}
                style={{ ...input, flex: 1 }}
              />
              <button style={{ ...btn(), opacity: feedback.trim() && !revising ? 1 : 0.4, whiteSpace: "nowrap" }} disabled={!feedback.trim() || revising} onClick={handleRevise}>
                {revising ? "Revising..." : "Revise 🔄"}
              </button>
            </div>
            {error && <div style={{ color: "#fca5a5", fontSize: 13, marginTop: 8 }}>{error}</div>}
          </div>

          <div style={{ display: "flex", justifyContent: "center", gap: 12, marginTop: 20 }}>
            <button
              style={btn("rgba(255,255,255,0.08)")}
              onClick={() => { setScreen("input"); setStory(""); setRequest(""); setFeedback(""); }}
            >
              New Story 🌙
            </button>
            <button
              style={btn()}
              onClick={() => {
                const blob = new Blob([`Request: ${request}\n\n${story}`], { type: "text/plain" });
                const a = document.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = "bedtime_story.txt";
                a.click();
              }}
            >
              Save Story 💾
            </button>
          </div>
        </div>

        <details style={{ maxWidth: 640, margin: "20px auto 0", position: "relative", zIndex: 1 }}>
          <summary style={{ color: "#64748b", fontSize: 13, cursor: "pointer" }}>View generation log</summary>
          <div style={{ background: "rgba(15,23,42,0.5)", borderRadius: 12, padding: 16, marginTop: 8 }}>
            {log.map((l, i) => <LogEntry key={i} {...l} />)}
          </div>
        </details>
      </div>
    </div>
  );
}

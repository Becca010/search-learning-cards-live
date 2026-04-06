import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Target,
  SearchCheck,
  Wrench,
  Bot,
  CheckCircle2,
  ArrowRight,
  RotateCcw,
} from "lucide-react";
import "./styles.css";

const cardDefs = [
  { key: "tools", title: "My Search Tools", icon: Search, theme: "theme-tools", progressClass: "progress-tools" },
  { key: "keywords", title: "Choosing Keywords", icon: Target, theme: "theme-keywords", progressClass: "progress-keywords" },
  { key: "search", title: "Making My Search", icon: SearchCheck, theme: "theme-search", progressClass: "progress-search" },
  { key: "fix", title: "Fixing My Search", icon: Wrench, theme: "theme-fix", progressClass: "progress-fix" },
  { key: "expert", title: "Being an Expert", icon: Bot, theme: "theme-expert", progressClass: "progress-expert", dark: true },
];

const contentByMode = {
  KS1: {
    tools: {
      front: ["What am I trying to find?", "What do I want to learn?"],
      back: ["I am trying to find ___", "I want to learn about ___ because ___"],
      responseLabel: "Tell me your search goal",
      placeholder: "I am trying to find out about...",
      confidence: ["I can do this", "I need a little help", "I need more help"],
    },
    keywords: {
      front: ["What words should I search?", "Can I use fewer, better words?"],
      back: ["My keywords are ___ and ___", "I chose these because ___"],
      responseLabel: "Type your keywords",
      placeholder: "e.g. penguins habitat",
      confidence: ["My words are strong", "They might need improving", "I am unsure"],
    },
    search: {
      front: ["Does this look right?", "Is this helpful?"],
      back: ["This result is about ___", "It helps me because ___"],
      responseLabel: "Explain why this result helps",
      placeholder: "This helps because...",
      confidence: ["This looks useful", "I am not fully sure", "I need to check again"],
    },
    fix: {
      front: ["Did this work?", "Should I try again?"],
      back: ["It didn’t work because ___", "I will try ___ instead"],
      responseLabel: "How will you improve your search?",
      placeholder: "I will change...",
      confidence: ["I know how to fix it", "I might need help", "I do not know yet"],
    },
    expert: {
      front: ["Can I try another way?", "Is there a better tool?"],
      back: ["I can also try ___", "This is good because ___"],
      responseLabel: "What is another good method?",
      placeholder: "I could also use...",
      confidence: ["I can improve it", "I might improve it", "I need more ideas"],
    },
  },
  KS2: {
    tools: {
      front: ["What is my search goal?", "What do I need to find out?"],
      back: ["My goal is to find ___", "This is important because ___", "I chose to search for this because ___"],
      responseLabel: "State your search goal",
      placeholder: "My goal is to find...",
      confidence: ["Confident", "Partly confident", "Not confident yet"],
    },
    keywords: {
      front: ["What are the most important keywords?", "Have I removed unnecessary words?"],
      back: ["My keywords are ___, ___, ___", "I chose ___ because it helps me find ___", "I removed ___ because it is not important"],
      responseLabel: "Enter your best keywords",
      placeholder: "climate change causes",
      confidence: ["These are precise", "These might improve", "These are too weak"],
    },
    search: {
      front: ["Does this result match my goal?", "Can I trust this result?"],
      back: ["This result matches my goal because ___", "I trust this because ___", "This result is better than ___ because ___"],
      responseLabel: "Justify your result choice",
      placeholder: "This result matches my goal because...",
      confidence: ["Strong choice", "Possible choice", "Weak choice"],
    },
    fix: {
      front: ["Why didn’t my search work?", "How can I improve it?"],
      back: ["It didn’t work because ___", "This happened because ___", "I will change ___ to improve it", "This will work better because ___"],
      responseLabel: "Explain the fix",
      placeholder: "It did not work because...",
      confidence: ["I can debug this", "I can partly debug this", "I need support"],
    },
    expert: {
      front: ["What is the best method for this search?", "Can I improve my approach?"],
      back: ["Another method is ___", "This method is better than ___ because ___", "I would choose this method when ___"],
      responseLabel: "Compare two methods",
      placeholder: "This method is better because...",
      confidence: ["I can compare methods", "I can try to compare", "I need more examples"],
    },
  },
};

const order = ["tools", "keywords", "search", "fix", "expert"];

export default function App() {
  const [mode, setMode] = useState("KS2");
  const [activeIndex, setActiveIndex] = useState(0);
  const [flipped, setFlipped] = useState({
    tools: false,
    keywords: false,
    search: false,
    fix: false,
    expert: false,
  });
  const [responses, setResponses] = useState({
    tools: "",
    keywords: "",
    search: "",
    fix: "",
    expert: "",
  });
  const [confidence, setConfidence] = useState({
    tools: "",
    keywords: "",
    search: "",
    fix: "",
    expert: "",
  });
  const [completed, setCompleted] = useState({
    tools: false,
    keywords: false,
    search: false,
    fix: false,
    expert: false,
  });

  const activeKey = order[activeIndex];
  const progress = useMemo(() => Object.values(completed).filter(Boolean).length, [completed]);

  function resetAll(nextMode) {
    if (nextMode) setMode(nextMode);
    setActiveIndex(0);
    setFlipped({ tools: false, keywords: false, search: false, fix: false, expert: false });
    setResponses({ tools: "", keywords: "", search: "", fix: "", expert: "" });
    setConfidence({ tools: "", keywords: "", search: "", fix: "", expert: "" });
    setCompleted({ tools: false, keywords: false, search: false, fix: false, expert: false });
  }

  function markComplete(card) {
    if (!responses[card].trim() || !confidence[card]) return;
    setCompleted((prev) => ({ ...prev, [card]: true }));
    setFlipped((prev) => ({ ...prev, [card]: false }));
    const index = order.indexOf(card);
    if (index < order.length - 1) setActiveIndex(index + 1);
  }

  return (
    <div className="page-grid">
      <div className="app-shell">
        <section className="hero-panel">
          <div className="hero-top">
            <div>
              <div className="eyebrow">Fully interactive web version</div>
              <h1>Search Learning Cards</h1>
              <p className="hero-copy">
                Click one card at a time, flip it, respond, choose your confidence level, then move to the next step.
              </p>
            </div>

            <div className="hero-controls">
              <div className="mode-toggle">
                {["KS1", "KS2"].map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={mode === m ? "mode-btn active" : "mode-btn"}
                    onClick={() => resetAll(m)}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <button type="button" className="reset-btn" onClick={() => resetAll()}>
                <RotateCcw size={16} />
                Reset
              </button>
            </div>
          </div>

          <div className="hero-grid">
            <div>
              <div className="progress-row">
                <span>Progress</span>
                <span>{progress} / 5 completed</span>
              </div>
              <div className="progress-track">
                <motion.div
                  className="progress-fill-global"
                  animate={{ width: `${(progress / 5) * 100}%` }}
                  transition={{ duration: 0.35 }}
                />
              </div>
            </div>

            <div className="focus-panel">
              <div className="focus-label">Current Focus</div>
              <div className="focus-title">
                Step {activeIndex + 1}: {cardDefs[activeIndex].title}
              </div>
              <p>Only one card is active at a time to reduce overload and keep attention focused.</p>
            </div>
          </div>
        </section>

        <section className="cards-row">
          {cardDefs.map((card, index) => {
            const Icon = card.icon;
            const isActive = activeKey === card.key;
            const isCompleted = completed[card.key];
            const isFlipped = flipped[card.key];
            const content = contentByMode[mode][card.key];
            const dimmed = !isActive && !isCompleted;

            return (
              <motion.article
                key={card.key}
                className={`card-shell ${isActive ? "card-active" : ""} ${dimmed ? "card-dimmed" : ""}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{
                  opacity: isCompleted ? 1 : dimmed ? 0.45 : 1,
                  y: 0,
                  scale: isActive ? 1.03 : 1,
                }}
                transition={{ duration: 0.22, delay: index * 0.06 }}
              >
                <motion.div
                  className="card-rotator"
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                  transition={{ duration: 0.55 }}
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <div className={`card-face card-front ${card.theme} ${card.dark ? "card-dark" : ""}`}>
                    <div className="card-inner">
                      <div>
                        <div className="card-header">
                          <h2>{card.title}</h2>
                          {isCompleted ? (
                            <CheckCircle2 size={30} className="check-icon" />
                          ) : (
                            <div className="icon-badge">
                              <Icon size={30} />
                            </div>
                          )}
                        </div>

                        <div className="card-prompts">
                          {content.front.map((line) => (
                            <p key={line}>{line}</p>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="small-progress-track">
                          <motion.div
                            className={`small-progress-fill ${card.progressClass}`}
                            animate={{ width: isCompleted ? "100%" : isActive ? "55%" : "18%" }}
                          />
                        </div>

                        <button
                          type="button"
                          className="primary-front-btn"
                          onClick={() => setFlipped((prev) => ({ ...prev, [card.key]: true }))}
                        >
                          Flip card
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="card-face card-back">
                    <div className="back-top">
                      <div className="back-label">Thinking scaffold</div>
                      <button
                        type="button"
                        className="mini-btn"
                        onClick={() => setFlipped((prev) => ({ ...prev, [card.key]: false }))}
                      >
                        Front
                      </button>
                    </div>

                    <h3>{card.title}</h3>

                    <div className="back-prompts">
                      {content.back.map((line) => (
                        <p key={line}>• {line}</p>
                      ))}
                    </div>

                    <label className="field-label">{content.responseLabel}</label>
                    <textarea
                      value={responses[card.key]}
                      onChange={(e) => setResponses((prev) => ({ ...prev, [card.key]: e.target.value }))}
                      placeholder={content.placeholder}
                    />

                    <div className="confidence-block">
                      <div className="field-label">Confidence check</div>
                      <div className="confidence-list">
                        {content.confidence.map((option) => (
                          <button
                            key={option}
                            type="button"
                            className={confidence[card.key] === option ? "confidence-btn selected" : "confidence-btn"}
                            onClick={() => setConfidence((prev) => ({ ...prev, [card.key]: option }))}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="back-actions">
                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={() => setFlipped((prev) => ({ ...prev, [card.key]: false }))}
                      >
                        Back to front
                      </button>
                      <button
                        type="button"
                        className="complete-btn"
                        onClick={() => markComplete(card.key)}
                        disabled={!responses[card.key].trim() || !confidence[card.key]}
                      >
                        Complete <ArrowRight size={16} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.article>
            );
          })}
        </section>

        <AnimatePresence>
          {progress === 5 && (
            <motion.section
              className="completion-panel"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 18 }}
            >
              <div className="completion-label">Completed</div>
              <h2>You are now a Search Expert</h2>
              <p>
                This learner has completed all five stages: goal setting, keyword selection, result evaluation,
                debugging, and expert method comparison.
              </p>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
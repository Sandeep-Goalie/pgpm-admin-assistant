import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, Send, BookOpen } from "lucide-react";
import { answer, type Answer } from "../assistant/retrieve";
import { useApp } from "../context";
import { directory } from "../lib/data";

function replyLink(reply: Answer) {
  if (reply.handoff) return "Raise a general query";
  if (reply.route.startsWith("/help")) return "Read the policy and FAQ";
  if (reply.route.startsWith("/attendance")) return "View your attendance";
  return (
    (
      {
        "/leave/new": "Apply for leave",
        "/query/new": "Draft an attendance query",
        "/directory": "See where things live",
        "/timetable": "Open your timetable",
        "/search": "Search the workspace",
        "/about": "Read about your data",
      } as Record<string, string>
    )[reply.route] || "Open details"
  );
}
const suggestions = [
  "Where do I apply for leave?",
  "What does provisional mean?",
  "Why are some sessions missing?",
  "Draft an attendance query",
];
export default function Assistant({ drawer = false }: { drawer?: boolean }) {
  const { state } = useApp();
  const [input, setInput] = useState("");
  const conversation = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<
    { question: string; reply: Answer }[]
  >([]);
  useEffect(() => {
    if (conversation.current)
      conversation.current.scrollTop = conversation.current.scrollHeight;
  }, [messages.length]);
  function ask(q: string) {
    if (!q.trim()) return;
    setMessages((m) => [
      ...m,
      { question: q, reply: answer(q, state.studentId) },
    ]);
    setInput("");
  }
  if (!state.helper)
    return (
      <section className="panel">
        <h1>Copilot is switched off</h1>
        <p>All information is still available through normal screens.</p>
        <Link to="/settings">Settings</Link>
      </section>
    );
  return (
    <div className={drawer ? "assistant-content" : "assistant-page"}>
      {!drawer && (
        <>
          <Link className="text-link" to="/">
            Back to My Day
          </Link>
          <div className="page-intro">
            <div>
              <span className="eyebrow">OPTIONAL, LOCAL, SOURCE-BASED</span>
              <h1>Copilot</h1>
              <p>
                Find a screen, understand a demo policy or start a query draft.
              </p>
            </div>
          </div>
        </>
      )}
      <div className="chat-box">
        <div className="chat-heading">
          <MessageCircle size={23} />
          <div>
            <strong>Copilot</strong>
            <small>Your student admin guide</small>
          </div>
        </div>
        <div
          className="conversation"
          ref={conversation}
          role="log"
          aria-label="Copilot conversation"
          aria-live="polite"
        >
          {!messages.length && (
            <div className="chat-welcome">
              <BookOpen size={31} />
              <h2>Hi, I’m Copilot. How can I help?</h2>
              <p>
                Ask me about leave, attendance or your timetable. I’ll explain
                what you need and share a link to open it. I use demo
                information.
              </p>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className="chat-turn">
              <p className="question">{m.question}</p>
              <article className={m.reply.handoff ? "reply handoff" : "reply"}>
                <strong className="reply-author">Copilot</strong>
                <p>{m.reply.text}</p>
                <p className="reply-links">
                  <Link to={m.reply.route}>{replyLink(m.reply)}</Link>
                  {m.reply.article?.id === "materials" &&
                    directory
                      .filter((entry) => entry.externalUrl)
                      .map((entry) => (
                        <a
                          key={entry.externalUrl}
                          href={entry.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Open {entry.whereItLives} (new tab)
                        </a>
                      ))}
                  {m.reply.route.startsWith("/attendance") && (
                    <Link
                      to={`/query/new?course=${m.reply.route.split("/").at(-1)}`}
                    >
                      Draft a query
                    </Link>
                  )}
                </p>
                <p className="source">Source: {m.reply.source}</p>
              </article>
            </div>
          ))}
          {!messages.length && (
            <div className="suggestions">
              {suggestions.map((q) => (
                <button key={q} onClick={() => ask(q)}>
                  {q}
                </button>
              ))}
            </div>
          )}
        </div>
        <form
          className="chat-input"
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
        >
          <label
            className="sr-only"
            htmlFor={drawer ? "drawer-question" : "helper-question"}
          >
            Ask Copilot
          </label>
          <input
            autoFocus={drawer}
            id={drawer ? "drawer-question" : "helper-question"}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Message Copilot…"
          />
          <button aria-label="Send question" className="icon-button primary">
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
}

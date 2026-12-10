import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, Send, BookOpen } from "lucide-react";
import { answer, type Answer } from "../assistant/retrieve";
import { useApp } from "../context";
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
        <h1>Chat helper is switched off</h1>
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
              <h1>Chat helper</h1>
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
            <strong>Your admin guide</strong>
            <small>Approved demo content only · No external AI</small>
          </div>
        </div>
        <div
          className="conversation"
          ref={conversation}
          role="log"
          aria-label="Helper conversation"
          aria-live="polite"
        >
          {!messages.length && (
            <div className="chat-welcome">
              <BookOpen size={31} />
              <h2>What can I help you find?</h2>
              <p>
                Ask about navigation, demo policies or attendance queries. I’ll
                find the right route and show my source.
              </p>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className="chat-turn">
              <p className="question">{m.question}</p>
              <article className={m.reply.handoff ? "reply handoff" : "reply"}>
                <strong>
                  {m.reply.handoff
                    ? "Let’s route this to a person"
                    : "From the demo library"}
                </strong>
                <p>{m.reply.text}</p>
                <p className="source">Source: {m.reply.source}</p>
                <Link className="button small" to={m.reply.route}>
                  {m.reply.handoff
                    ? "Raise a general query"
                    : m.reply.route.startsWith("/help")
                      ? "Open source article"
                      : m.reply.route === "/query/new"
                        ? "Open structured query drafter"
                        : "Open related screen"}
                </Link>
                {m.reply.route.startsWith("/attendance") && (
                  <Link
                    className="button small"
                    to={`/query/new?course=${m.reply.route.split("/").at(-1)}`}
                  >
                    Draft a query
                  </Link>
                )}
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
            Ask the helper
          </label>
          <input
            autoFocus={drawer}
            id={drawer ? "drawer-question" : "helper-question"}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask an admin question…"
          />
          <button aria-label="Send question" className="icon-button primary">
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
}

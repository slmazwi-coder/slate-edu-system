import React, { useState } from "react";
import { Sparkles, Send, BookOpen, Clock, Lightbulb, MessageSquare, ListTodo, FileText } from "lucide-react";

interface AIPanelProps {
  mode: "learner" | "teacher";
  subject?: string;
  grade?: string;
  teacherActionPlan?: (text: string) => void;
}

export default function AIPanel({ mode, subject = "General", grade = "Grade 9", teacherActionPlan }: AIPanelProps) {
  const [messages, setMessages] = useState<{ sender: "user" | "ai"; text: string; time: string }[]>([
    {
      sender: "ai",
      text: mode === "learner"
        ? `Hello! I am **SLATE AI**, your custom digital academic assistant. Select one of the study aids below, or ask me directly to explain any topic in your ${subject} syllabus step-be-step!`
        : `Welcome back, educator. I am your professional **SLATE Curriculum Generator**. Input your desired lesson outline topic or select a CAPS planner shortcut to design your lessons.`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Suggested quick prompts for student
  const studentPrompts = [
    { label: `Explain ${subject} core basics`, prompt: `Help me understand the basic fundamentals of ${subject} under the standard ${grade} curriculum.` },
    { label: "Checklist for exams", prompt: `Create a step-by-step revision checklist for my upcoming exam in ${subject} (${grade}).` },
    { label: "Give me a slate practice problem", prompt: `Give me a single fun, challenge problem in ${subject} suitable for ${grade}. Show me how to draw or solve it sequentially on my digital slate.` }
  ];

  // Suggested prompts for teachers
  const teacherPrompts = [
    { label: `Lesson: Introduction to ${subject}`, title: `Introduction to ${subject}`, dur: "45 Mins" },
    { label: `Focus: ${grade} Revision Unit`, title: `${grade} Syllabus Review`, dur: "60 Mins" },
    { label: "Core Assessment Guidelines", title: "Assessment Quiz Prep & Board Outlines", dur: "30 Mins" }
  ];

  const handlePostPrompt = async (promptText: string) => {
    if (isLoading || !promptText.trim()) return;

    // Add user message
    const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages((prev) => [...prev, { sender: "user", text: promptText, time: currentTime }]);
    setInput("");
    setIsLoading(true);

    try {
      const endpoint = mode === "learner" ? "/api/ai/chat" : "/api/ai/lesson-plan";
      const payload = mode === "learner" 
        ? { message: promptText, subject, grade }
        : { title: promptText, grade, subject, duration: "45 Minutes" };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Tutor connection timed out");
      }

      const data = await response.json();
      
      setMessages((prev) => [
        ...prev,
        { 
          sender: "ai", 
          text: data.response || "I could not generate a response. Please double check connection.", 
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
        }
      ]);

      // If teacher mode has a callback, pass plan
      if (mode === "teacher" && data.response && teacherActionPlan) {
        teacherActionPlan(data.response);
      }

    } catch (err: any) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        { 
          sender: "ai", 
          text: `Disconnected. Let's study offline! Here is some general help on ${subject}: Ensure you practice writing solutions cleanly. Recompile or supply GEMINI_API_KEY to activate dynamic answers.`, 
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Turn simple double asterisks from text into bold HTML
  const formatText = (txt: string) => {
    return txt.split("\n").map((line, lineIdx) => {
      // Look for headings
      if (line.startsWith("## ")) {
        return <h3 key={lineIdx} className="text-sm font-semibold text-amber-700 dark:text-amber-400 mt-3 mb-1.5">{line.substring(3)}</h3>;
      }
      if (line.startsWith("### ")) {
        return <h4 key={lineIdx} className="text-xs font-semibold text-stone-700 dark:text-stone-300 mt-2 mb-1">{line.substring(4)}</h4>;
      }

      let formattedLine = line;
      // Handle bold blocks
      const boldRegex = /\*\*(.*?)\*\*/g;
      const parts = [];
      let lastIndex = 0;
      let match;

      while ((match = boldRegex.exec(formattedLine)) !== null) {
        if (match.index > lastIndex) {
          parts.push(formattedLine.substring(lastIndex, match.index));
        }
        parts.push(<strong key={match.index} className="text-stone-900 dark:text-white font-bold">{match[1]}</strong>);
        lastIndex = boldRegex.lastIndex;
      }
      
      if (lastIndex < formattedLine.length) {
        parts.push(formattedLine.substring(lastIndex));
      }

      const content = parts.length > 0 ? parts : formattedLine;

      if (line.startsWith("- ") || line.startsWith("* ")) {
        return <li key={lineIdx} className="ml-4 list-disc text-stone-600 dark:text-stone-300 text-xs mb-1">{line.substring(2)}</li>;
      }

      return <p key={lineIdx} className="text-stone-600 dark:text-stone-300 text-xs mb-1 leading-relaxed">{content}</p>;
    });
  };

  return (
    <div id="ai-companion-assistant" className="flex flex-col h-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl overflow-hidden shadow-sm">
      {/* Companion Banner */}
      <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-[#1e293b] to-stone-800 text-white">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-yellow-400/10 text-yellow-400 rounded-lg">
            <Sparkles className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h3 className="text-xs md:text-sm font-semibold tracking-wide flex items-center gap-1.5">
              <span>{mode === "learner" ? "SLATE AI Classroom Tutor" : "SLATE Planner Engine"}</span>
            </h3>
            <p className="text-[10px] text-stone-400 font-medium">Powered by Gemini & CAPS Guidline</p>
          </div>
        </div>
        <div className="bg-stone-800/80 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-medium text-stone-300 capitalize">
          {subject} - {grade}
        </div>
      </div>

      {/* Suggested helper items */}
      <div className="bg-stone-50 dark:bg-stone-805 px-3 py-2 border-b border-stone-200 dark:border-stone-800 flex overflow-x-auto gap-2 scrollbar-none">
        {mode === "learner" ? (
          studentPrompts.map((p, idx) => (
            <button
              key={idx}
              id={`student-prompt-${idx}`}
              onClick={() => handlePostPrompt(p.prompt)}
              className="flex-shrink-0 text-[11px] bg-white hover:bg-amber-50 dark:bg-stone-800 hover:dark:bg-amber-950/20 text-stone-600 hover:text-amber-800 dark:text-stone-300 dark:hover:text-amber-400 border border-stone-200 dark:border-stone-700 py-1 px-2.5 rounded-full transition-all focus:outline-none"
            >
              {p.label}
            </button>
          ))
        ) : (
          teacherPrompts.map((p, idx) => (
            <button
              key={idx}
              id={`teacher-prompt-${idx}`}
              onClick={() => handlePostPrompt(p.title)}
              className="flex-shrink-0 text-[11px] bg-white hover:bg-amber-50 dark:bg-stone-800 hover:dark:bg-amber-950/20 text-stone-600 hover:text-amber-800 dark:text-stone-300 dark:hover:text-amber-400 border border-stone-200 dark:border-stone-700 py-1 px-2.5 rounded-full transition-all focus:outline-none"
            >
              Create "${p.title}" plan ({p.dur})
            </button>
          ))
        )}
      </div>

      {/* Conversation message feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[380px] min-h-[180px] bg-stone-50/50 dark:bg-stone-900/40">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs shadow-sm ${
              m.sender === "user" 
                ? "bg-slate-850 text-stone-100 bg-stone-800 dark:bg-stone-700 rounded-tr-none" 
                : "bg-white dark:bg-stone-800 border border-stone-150 dark:border-stone-850 text-stone-800 dark:text-stone-100 rounded-tl-none"
            }`}>
              <div className="space-y-1.5">
                {formatText(m.text)}
              </div>
              <div className="text-[9px] text-stone-400 dark:text-stone-500 text-right mt-1 font-mono">
                {m.time}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white dark:bg-stone-800 rounded-2xl rounded-tl-none px-4 py-3 text-xs border border-stone-100 dark:border-stone-850 shadow-sm flex items-center gap-2">
              <div className="flex space-x-1">
                <span className="w-1.5 h-1.5 bg-amber-600 dark:bg-amber-400 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-amber-600 dark:bg-amber-400 rounded-full animate-bounce delay-100"></span>
                <span className="w-1.5 h-1.5 bg-amber-600 dark:bg-amber-400 rounded-full animate-bounce delay-200"></span>
              </div>
              <span className="text-[10px] text-stone-400 dark:text-stone-500 italic font-medium">Preparing curriculum slate...</span>
            </div>
          </div>
        )}
      </div>

      {/* Chat bottom bar */}
      <div className="p-3 bg-stone-50 dark:bg-stone-950 border-t border-stone-200 dark:border-stone-800">
        <form
          id="ai-chat-input-form"
          onSubmit={(e) => {
            e.preventDefault();
            handlePostPrompt(input);
          }}
          className="flex gap-2"
        >
          <input
            id="ai-chat-message-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            placeholder={mode === "learner" ? "Ask me anything in subject syllabus..." : "Type custom lesson topic, class objective..."}
            className="flex-1 bg-white dark:bg-stone-800 border border-stone-250 dark:border-stone-700 rounded-lg px-3 py-1.5 text-xs text-stone-800 dark:text-white placeholder-stone-400 focus:outline-none focus:ring-1 focus:ring-amber-500 text-sm"
          />
          <button
            id="ai-chat-send-btn"
            type="submit"
            disabled={isLoading || !input.trim()}
            className="p-2 bg-amber-800 hover:bg-amber-700 dark:bg-amber-700 dark:hover:bg-amber-600 text-amber-200 hover:text-white rounded-lg transition disabled:opacity-40 flex items-center justify-center.5"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

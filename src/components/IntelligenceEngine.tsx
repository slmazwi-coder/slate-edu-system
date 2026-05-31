import React, { useState, useEffect } from "react";
import { Profile } from "../types";
import { 
  Award, 
  Brain, 
  Clock, 
  Compass, 
  HelpCircle, 
  RefreshCw, 
  AlertCircle, 
  ThumbsUp, 
  ChevronRight, 
  TrendingUp, 
  Sparkles, 
  BookOpen, 
  UserCheck, 
  Smile, 
  ShieldAlert,
  GraduationCap
} from "lucide-react";

interface IntelligenceEngineProps {
  currentUser: Profile;
  targetLearnerId?: string;
  targetLearnerName?: string;
}

export default function IntelligenceEngine({
  currentUser,
  targetLearnerId,
  targetLearnerName
}: IntelligenceEngineProps) {
  // Determine which learner's statistics to display
  const isLearnerRole = currentUser.role === "learner";
  const effectiveLearnerId = isLearnerRole ? currentUser.id : (targetLearnerId || "demo-learner");
  const displayLearnerName = isLearnerRole ? currentUser.full_name : (targetLearnerName || "Lerato Molefe");

  // Subject tab selector ("Mathematics" | "Natural Sciences")
  const [activeSubject, setActiveSubject] = useState<string>("Mathematics");
  
  // Data states
  const [telemetry, setTelemetry] = useState<any>(null);
  const [insights, setInsights] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

  // Insights stakeholder selector
  const [stakeholderView, setStakeholderView] = useState<"learner" | "teacher" | "parent">(
    isLearnerRole ? "learner" : currentUser.role === "parent" ? "parent" : "teacher"
  );

  // Fetch telemetry and existing insights
  const fetchEngineData = async () => {
    setIsLoading(true);
    setErrorMessage("");
    try {
      const resp = await fetch(`/api/intelligence/telemetry?learner_id=${effectiveLearnerId}&subject=${activeSubject}`);
      if (resp.ok) {
        const result = await resp.json();
        setTelemetry(result.telemetry);
      } else {
        setErrorMessage("Unable to fetch learning telemetry metrics.");
      }

      // Generate or retrieve current insights
      const insightsResp = await fetch("/api/intelligence/generate-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ learner_id: effectiveLearnerId, subject: activeSubject })
      });
      if (insightsResp.ok) {
        const insightsResult = await insightsResp.json();
        setInsights(insightsResult.insights);
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("Network connectivity lost while pooling intelligence data.");
    } finally {
      setIsLoading(false);
    }
  };

  // Re-run synthesis engine with animating spinner
  const handleRegenerateInsights = async () => {
    setIsGenerating(true);
    setSuccessMessage("");
    setErrorMessage("");
    try {
      const response = await fetch("/api/intelligence/generate-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ learner_id: effectiveLearnerId, subject: activeSubject })
      });

      const result = await response.json();
      if (response.ok) {
        setInsights(result.insights);
        setSuccessMessage(`Generative synthesis successfully completed using ${result.insights.source.toUpperCase()} Engine!`);
        setTimeout(() => setSuccessMessage(""), 4000);
      } else {
        setErrorMessage(result.error || "Generation error.");
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("Failed to initiate real-time AI modeling synthesis.");
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    if (effectiveLearnerId) {
      fetchEngineData();
    }
  }, [effectiveLearnerId, activeSubject]);

  // Aggregate stats calculations
  const totalQuestionsTracked = telemetry ? Object.keys(telemetry.questions_performance).length : 0;
  const totalTimeSpentQuestions: number = telemetry 
    ? (Object.values(telemetry.questions_performance).reduce((acc: number, q: any) => acc + (q?.time_spent_seconds || 0), 0) as number)
    : 0;
  const avgTimePerQuestion = totalQuestionsTracked > 0 ? Math.round(totalTimeSpentQuestions / totalQuestionsTracked) : 0;
  
  const totalHomeworksTracked = telemetry ? Object.keys(telemetry.homework_behaviors).length : 0;
  const tabWarningsTotal: number = telemetry 
    ? (Object.values(telemetry.homework_behaviors).reduce((acc: number, h: any) => acc + (h?.tab_switching_warnings || 0), 0) as number)
    : 0;

  return (
    <div className="space-y-6">
      
      {/* HUD HEADER PANEL */}
      <div className="bg-gradient-to-r from-stone-900 via-stone-950 to-stone-900 border border-amber-900/40 p-5 rounded-2xl shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-sans text-white">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 bg-amber-500/10 border border-amber-550/30 rounded-xl">
            <Brain className="w-6 h-6 text-amber-400 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 bg-amber-400/15 border border-amber-400/30 text-amber-300 rounded text-[9px] font-mono font-bold uppercase tracking-wider">
                COGNITIVE ENGINE V1
              </span>
              <span className="text-[10px] text-stone-500">• AI Analysis Framework</span>
            </div>
            <h3 className="text-base font-serif font-black tracking-tight text-amber-100 mt-1 uppercase">
              SLATE Learning Intelligence System
            </h3>
            <p className="text-[11px] text-stone-400 mt-1">
              Active telemetry analyzer charting question speeds, retry thresholds, proctor indexes, and tailored CAPS pathways.
            </p>
          </div>
        </div>

        {/* SUBJECT SWITCHER PILLS */}
        <div className="flex items-center gap-1.5 self-end sm:self-center">
          {["Mathematics", "Natural Sciences"].map((sub) => (
            <button
              key={sub}
              onClick={() => setActiveSubject(sub)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold border transition cursor-pointer ${
                activeSubject === sub 
                  ? "bg-amber-900 text-amber-200 border-amber-700/50 shadow-inner" 
                  : "bg-stone-950 text-stone-400 border-stone-850 hover:bg-stone-900"
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      </div>

      {/* MESSAGES */}
      {successMessage && (
        <div className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900 p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 animate-fade-in">
          <Sparkles className="w-4 h-4 text-emerald-500 animate-pulse" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900 p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 animate-fade-in">
          <AlertCircle className="w-4 h-4 text-red-500 text-sm" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* GENERAL LOADER */}
      {isLoading && !telemetry ? (
        <div className="p-12 text-center bg-white dark:bg-stone-900 border rounded-2xl flex flex-col items-center justify-center space-y-3 shadow-inner">
          <RefreshCw className="w-7 h-7 text-amber-500 animate-spin" />
          <p className="font-serif text-sm font-bold text-stone-500 italic">Sifting live student telemetry feeds...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT TELEMETRY COLUMN (COLUMNSPAN 5) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* COMPREHENSIVE PERFORMANCE COUNTERS */}
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 shadow-sm space-y-4">
              <h4 className="text-xs font-mono font-bold tracking-wider text-stone-400 block uppercase border-b pb-2">
                📊 LIVE LEARNING TELEMETRY METRICS ({displayLearnerName})
              </h4>

              {/* STATS RHYTHM GRID */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 bg-stone-50 dark:bg-stone-950 border border-stone-100 dark:border-stone-850 rounded-xl text-center">
                  <Clock className="w-4 h-4 text-amber-500 mx-auto mb-1.5" />
                  <span className="text-10px font-mono text-stone-400 block uppercase leading-none">Avg Speed per Q</span>
                  <span className="text-lg font-mono font-extrabold text-stone-900 dark:text-white mt-1 block">
                    {avgTimePerQuestion}s
                  </span>
                </div>

                <div className="p-3.5 bg-stone-50 dark:bg-stone-950 border border-stone-100 dark:border-stone-850 rounded-xl text-center">
                  <RefreshCw className="w-4 h-4 text-teal-500 mx-auto mb-1.5" />
                  <span className="text-10px font-mono text-stone-400 block uppercase leading-none">Total Retry Count</span>
                  <span className="text-lg font-mono font-extrabold text-stone-900 dark:text-white mt-1 block">
                    {telemetry?.overall_retries || 0} times
                  </span>
                </div>

                <div className="p-3.5 bg-stone-50 dark:bg-stone-950 border border-stone-100 dark:border-stone-850 rounded-xl text-center">
                  <BookOpen className="w-4 h-4 text-blue-500 mx-auto mb-1.5" />
                  <span className="text-10px font-mono text-stone-400 block uppercase leading-none">Lessons Completed</span>
                  <span className="text-lg font-mono font-extrabold text-stone-900 dark:text-white mt-1 block">
                    {totalHomeworksTracked} cards
                  </span>
                </div>

                <div className="p-3.5 bg-stone-50 dark:bg-stone-950 border border-stone-100 dark:border-stone-850 rounded-xl text-center">
                  <ShieldAlert className="w-4 h-4 text-red-500 mx-auto mb-1.5" />
                  <span className="text-10px font-mono text-stone-400 block uppercase leading-none">Proctor Warnings</span>
                  <span className={`text-lg font-mono font-extrabold mt-1 block ${tabWarningsTotal > 0 ? "text-red-500 text-lg animate-pulse" : "text-stone-900 dark:text-white"}`}>
                    {tabWarningsTotal} Alarms
                  </span>
                </div>
              </div>

              {/* TIMING PER QUESTION FEEDBACK */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono font-bold text-stone-400 block uppercase">
                  ⏳ SPEED PER EXAM QUESTION LOGS
                </span>
                
                {totalQuestionsTracked === 0 ? (
                  <p className="text-xs text-stone-400 italic py-2">No question logs. Answers answered in quizzes will populate speeds here.</p>
                ) : (
                  <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                    {Object.values(telemetry.questions_performance).map((q: any, idx: number) => (
                      <div key={q.question_id || idx} className="bg-stone-50 dark:bg-stone-950 p-2 rounded-lg border flex items-center justify-between text-xs font-sans">
                        <div className="truncate pr-2">
                          <p className="font-bold text-stone-700 dark:text-stone-300 truncate max-w-[180px]">
                            {q.question_text || `Question ID: ${q.question_id}`}
                          </p>
                          <p className="text-[9px] text-stone-400 mt-0.5">
                            {q.is_correct ? "✅ Correct" : "❌ Review Needed"} • {q.retry_count} retries
                          </p>
                        </div>
                        <span className="font-mono text-[10px] bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-300 px-2 py-1 rounded font-semibold whitespace-nowrap">
                          {q.time_spent_seconds} sec
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* HOMEWORK COMPLETIONS FEEDBACK */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono font-bold text-stone-400 block uppercase">
                  🏁 HOMEWORK COMPLETION BEHAVIOUR
                </span>
                {totalHomeworksTracked === 0 ? (
                  <p className="text-xs text-stone-400 italic py-1">No completed exercises.</p>
                ) : (
                  <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                    {Object.values(telemetry.homework_behaviors).map((h: any, idx: number) => (
                      <div key={h.homework_id || idx} className="bg-stone-50 dark:bg-stone-950 p-2 rounded-lg border text-xs">
                        <div className="flex justify-between items-center font-bold">
                          <span className="truncate text-stone-700 dark:text-stone-300">{h.homework_title}</span>
                          <span className={`${h.tab_switching_warnings > 0 ? "text-red-500" : "text-emerald-500"}`}>
                            {h.tab_switching_warnings} warnings
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-[9px] text-stone-400 mt-1">
                          <span>Elapsed: {Math.round(h.seconds_spent / 60)} minutes</span>
                          <span>{h.completed_on_time ? "On-Time" : "Late Submission"}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

            {/* MISTAKE PATTERNS */}
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 shadow-sm space-y-3">
              <h4 className="text-xs font-mono font-bold tracking-wider text-stone-400 block uppercase border-b pb-2 flex items-center justify-between">
                <span>⚠️ DETECTED MISTAKE PATTERNS</span>
                <span className="px-1.5 py-0.5 bg-red-100 text-red-700 rounded text-[9px] font-bold">CAPS ALIGNED</span>
              </h4>

              {!telemetry?.overall_mistake_patterns || telemetry.overall_mistake_patterns.length === 0 ? (
                <p className="text-xs text-stone-400 italic py-2 text-center">No structural patterns logged yet.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {telemetry.overall_mistake_patterns.map((pat: string, idx: number) => (
                    <span 
                      key={idx} 
                      className="px-2.5 py-1.5 bg-amber-500/10 border border-amber-805/30 text-amber-800 dark:text-amber-400 rounded-xl text-xs font-mono font-semibold"
                    >
                      {pat}
                    </span>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* RIGHT INTUITION COGNITIVE PANEL (COLUMNSPAN 7) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* STAKEHOLDER SELECTOR AND SYNTHESIS ACTION */}
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 shadow-sm space-y-5">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-3 border-stone-100 dark:border-stone-850">
                <div className="space-y-0.5">
                  <h4 className="text-xs font-mono font-bold tracking-wider text-stone-400 block uppercase">
                    🔮 AI GENERATIVE SYNTHESIS PANELS
                  </h4>
                  <p className="text-[10px] text-stone-400">Targeting custom interventions for each dashboard view Role.</p>
                </div>

                {/* RE-GENERATE BUTTON */}
                <button
                  onClick={handleRegenerateInsights}
                  disabled={isGenerating || isLoading}
                  className="px-4 py-2 bg-gradient-to-r from-amber-950 to-amber-900 text-amber-200 font-mono font-bold tracking-wide uppercase text-xs rounded-xl flex items-center justify-center gap-1.5 transition hover:brightness-110 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? "animate-spin" : ""}`} />
                  <span>{isGenerating ? "Synergizing..." : "Sift & Re-synthesize"}</span>
                </button>
              </div>

              {/* CORE SYNTHESIZED ARTIFACTS OR PLACEHOLDER */}
              {isGenerating ? (
                <div className="py-12 text-center flex flex-col items-center justify-center space-y-3">
                  <RefreshCw className="w-8 h-8 text-amber-500 animate-spin" />
                  <p className="font-serif text-sm font-bold text-stone-500 italic">Formatting Cognitive Prompts...</p>
                  <p className="text-[10px] text-stone-400 max-w-xs">Feeding question speeds and window-switch alert matrices into Gemini cognitive model loops.</p>
                </div>
              ) : insights ? (
                <div className="space-y-6 animate-fade-in font-sans">
                  
                  {/* SEGMENT 1: STRENGTHS & WEAKNESSES BENTO */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 bg-emerald-500/5 border border-emerald-500/15 rounded-xl space-y-2">
                      <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 font-bold tracking-wider uppercase flex items-center gap-1">
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>Core Strengths</span>
                      </span>
                      <ul className="space-y-1.5 text-xs text-stone-650">
                        {insights.strengths.map((str: string, index: number) => (
                          <li key={index} className="flex items-start gap-1">
                            <ChevronRight className="w-3.5 h-3.5 text-emerald-500 mt-0.5 flex-shrink-0" />
                            <span>{str}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-4 bg-amber-500/5 border border-amber-500/15 rounded-xl space-y-2">
                      <span className="text-[9px] font-mono text-amber-600 dark:text-amber-400 font-bold tracking-wider uppercase flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Syllabus Concept Gaps</span>
                      </span>
                      <ul className="space-y-1.5 text-xs text-stone-650">
                        {insights.weaknesses.map((weak: string, index: number) => (
                          <li key={index} className="flex items-start gap-1">
                            <ChevronRight className="w-3.5 h-3.5 text-amber-500 mt-0.5 flex-shrink-0" />
                            <span>{weak}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* RECOMMENDATIONS */}
                  <div className="space-y-2.5">
                    <h5 className="text-[10px] font-mono text-stone-400 tracking-wider uppercase font-bold block">
                      💡 Strategic Study Recommendations
                    </h5>
                    <div className="space-y-2 text-xs">
                      {insights.learning_recommendations.map((rec: string, index: number) => (
                        <div key={index} className="p-3 bg-stone-50 dark:bg-stone-950 border border-stone-150 rounded-xl flex items-start gap-2">
                          <Compass className="w-4 h-4 text-amber-550 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-stone-705 leading-normal">{rec}</p>
                            {insights.revision_recommendations?.[index] && (
                              <p className="text-[10px] text-stone-400 mt-1 italic">
                                Aligned Revision: "{insights.revision_recommendations[index]}"
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* CUSTOM SCHEDULER STUDY PLANS */}
                  <div className="p-4 bg-stone-950 border border-stone-850 rounded-xl space-y-3 font-sans text-stone-100">
                    <div className="flex justify-between items-center text-[10px] font-mono border-b border-stone-850 pb-2">
                      <span className="text-yellow-405 font-black uppercase tracking-wider flex items-center gap-1">
                        <GraduationCap className="w-4 h-4" />
                        <span>SLATE Custom Study Plan Pathways</span>
                      </span>
                      <span className="text-stone-500">Day-by-Day Interventions</span>
                    </div>

                    <div className="space-y-2">
                      {insights.study_plans.map((step: string, index: number) => (
                        <div key={index} className="text-xs leading-relaxed flex items-start gap-2.5 p-2 bg-stone-900 border border-stone-850 rounded-lg">
                          <span className="px-1.5 py-0.5 bg-yellow-950 text-yellow-300 rounded font-mono font-bold text-[9px] mt-0.5">
                            STEP {index + 1}
                          </span>
                          <span className="text-stone-300">{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* STAKEHOLDER DIRECT CORRESPONDENCE INSIGHTS */}
                  <div className="space-y-4 border-t border-dashed pt-5">
                    
                    {/* TOGGLES */}
                    <div className="flex bg-stone-100 dark:bg-stone-950 p-1 rounded-xl border max-w-sm">
                      {[
                        { id: "learner", label: "Learner Portal", icon: Smile },
                        { id: "parent", label: "Guardian Desk", icon: UserCheck },
                        { id: "teacher", label: "Educator Interventions", icon: GraduationCap }
                      ].map((view) => {
                        const Icon = view.icon;
                        return (
                          <button
                            key={view.id}
                            onClick={() => setStakeholderView(view.id as any)}
                            className={`flex flex-1 items-center justify-center gap-1.5 py-1.5 rounded-lg text-[10px] font-mono font-bold uppercase transition-all cursor-pointer ${
                              stakeholderView === view.id 
                                ? "bg-amber-900 text-amber-100 shadow-sm" 
                                : "text-stone-400 hover:text-stone-800"
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span>{view.label.split(" ")[0]}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* RENDER SELECTED PERSUASION */}
                    <div className="bg-amber-500/5 border border-amber-900/10 p-4 rounded-xl space-y-2 font-serif">
                      {stakeholderView === "learner" && (
                        <div>
                          <p className="text-[10px] font-mono font-bold text-amber-900 dark:text-amber-400 uppercase tracking-widest flex items-center gap-1 mb-2">
                            <Smile className="w-3.5 h-3.5" />
                            <span>Letter To Learner:</span>
                          </p>
                          <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed italic">
                            "{insights.learner_insights}"
                          </p>
                        </div>
                      )}

                      {stakeholderView === "teacher" && (
                        <div>
                          <p className="text-[10px] font-mono font-bold text-amber-900 dark:text-amber-400 uppercase tracking-widest flex items-center gap-1 mb-2">
                            <GraduationCap className="w-3.5 h-3.5" />
                            <span>Pedagogical Interference Guidelines:</span>
                          </p>
                          <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                            {insights.teacher_insights}
                          </p>
                        </div>
                      )}

                      {stakeholderView === "parent" && (
                        <div>
                          <p className="text-[10px] font-mono font-bold text-amber-900 dark:text-amber-400 uppercase tracking-widest flex items-center gap-1 mb-2">
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Guardian Support Recommendations:</span>
                          </p>
                          <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed font-sans">
                            {insights.parent_insights}
                          </p>
                        </div>
                      )}
                    </div>

                  </div>

                </div>
              ) : (
                <div className="p-8 text-center bg-stone-50 rounded-xl space-y-2 text-xs text-stone-400">
                  <Compass className="w-8 h-8 text-stone-300 mx-auto" />
                  <p>Initiate a new cognitive pattern mapping scan using the sifting triggers above.</p>
                </div>
              )}

            </div>

          </div>

        </div>
      )}

      {/* METRIC INFORMATION PILLFOOT */}
      <div className="bg-stone-100 p-3.5 rounded-xl text-[10px] text-stone-450 italic font-mono text-center flex items-center justify-center gap-1.5 leading-normal">
        <Sparkles className="w-3.5 h-3.5 text-amber-600 animate-pulse flex-shrink-0" />
        <span>
          Pedagogical Guidelines: AI analysis and guidance strictly focus on learning behavior, conceptual errors, and retry frequency. The SLATE Study System will NOT directly compile completed answers or write assignments.
        </span>
      </div>

    </div>
  );
}

import React, { useState } from "react";
import { Profile, Assignment, Submission } from "../types";
import SlateCanvas from "./SlateCanvas";
import AIPanel from "./AIPanel";
import StudyDesk from "./StudyDesk";
import LearningPassport from "./LearningPassport";
import Scholar from "./Scholar";
import IntelligenceEngine from "./IntelligenceEngine";
import DeviceMgmt from "./DeviceMgmt";
import { 
  Award, 
  BookOpen, 
  Calendar, 
  CheckCircle, 
  Clock, 
  LogOut, 
  Sparkles, 
  Flame, 
  Layers, 
  PenTool,
  Bookmark,
  Share2,
  MessageSquare,
  Tablet
} from "lucide-react";

interface LearnerDashProps {
  user: Profile;
  onLogout: () => void;
  assignments: Assignment[];
  submissions: Submission[];
  setSubmissions: React.Dispatch<React.SetStateAction<Submission[]>>;
}

export default function LearnerDash({ 
  user, 
  onLogout, 
  assignments, 
  submissions, 
  setSubmissions 
}: LearnerDashProps) {
  const [selectedSubject, setSelectedSubject] = useState<"Mathematics" | "Natural Sciences" | "Languages">("Mathematics");
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(
    assignments.find((a) => a.classroom_name?.includes("Math")) || assignments[0] || null
  );

  const [workspaceMode, setWorkspaceMode] = useState<"studydesk" | "slate" | "passport" | "scholar" | "intelligence" | "device">("studydesk");
  const [currentCanvasData, setCurrentCanvasData] = useState<string>("");
  const [showStatusText, setShowStatusText] = useState("");

  // Keep track of submission outcomes
  const getSubmissionStatus = (assignId: string) => {
    return submissions.find((s) => s.assignment_id === assignId && s.learner_id === user.id);
  };

  const handleSlateDrawingSave = (base64: string) => {
    setCurrentCanvasData(base64);
  };

  const handleSubmitAssignmentToTeacher = () => {
    if (!selectedAssignment) return;

    // Check if progress exists
    const subStatus = getSubmissionStatus(selectedAssignment.id);
    if (subStatus) {
      setShowStatusText("You have already submitted this slate file!");
      setTimeout(() => setShowStatusText(""), 3000);
      return;
    }

    // Add new submission
    const newSub: Submission = {
      id: `sub-${Math.random().toString(36).substr(2, 9)}`,
      assignment_id: selectedAssignment.id,
      assignment_title: selectedAssignment.title,
      learner_id: user.id,
      learner_name: user.full_name,
      content: "Submitted via SLATE Interactive Writable Board",
      drawing_base64: currentCanvasData || "data:image/png;base64,...", // Grab current state
      status: "pending",
      submitted_at: new Date().toISOString()
    };

    setSubmissions((prev) => [...prev, newSub]);
    setShowStatusText("Successfully submitted slate sketch to educator!");
    setTimeout(() => setShowStatusText(""), 4000);
  };

  return (
    <div id="learner-dashboard" className="w-full min-h-screen bg-stone-50 dark:bg-stone-950 flex flex-col transition-colors">
      
      {/* Top Professional HUD Border banner */}
      <nav className="bg-[#1e293b] border-b-[6px] border-amber-900 text-stone-100 py-3.5 px-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-amber-900 hover:bg-amber-800 text-amber-200 p-2 rounded-xl border border-amber-800 transition">
            <Award className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <h1 className="text-base font-serif font-black tracking-wide flex items-center gap-1.5 text-white">
              <span>SLATE LEARNING SPACE</span>
            </h1>
            <p className="text-[10px] text-stone-400 font-medium uppercase tracking-widest leading-none mt-1">
              {user.school_id || "Gauteng School of Higher Excellence"}
            </p>
          </div>
        </div>

        {/* Sync Profile Badges */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700/50">
            <Flame className="w-4 h-4 text-orange-400 animate-pulse" />
            <div className="text-left leading-none">
              <div className="text-[10px] font-mono font-semibold text-orange-400">5 DAY STREAK</div>
              <div className="text-[9px] text-stone-400 font-medium tracking-wide">3 Golden Stars</div>
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs font-serif font-bold text-stone-100 block">{user.full_name}</span>
            <span className="text-[9px] text-amber-300 font-mono tracking-widest block uppercase">
              {user.student_number || "PUPIL CARD"} • {user.role}
            </span>
          </div>

          <button
            id="learner-logout-btn"
            onClick={onLogout}
            className="p-2 bg-stone-800 hover:bg-red-950/40 hover:text-red-400 text-stone-300 rounded-lg transition"
            title="Log Out Profile"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </nav>

      {/* Workspace modes switcher bar */}
      <div className="bg-stone-100 dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 py-2.5 px-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-sans font-bold text-stone-500 uppercase tracking-widest block">CHOOSE ENVIRONMENT:</span>
          <div className="bg-stone-200 dark:bg-stone-950 p-1 rounded-lg border border-stone-300 dark:border-stone-800 flex gap-1 text-xs">
            <button
              onClick={() => setWorkspaceMode("studydesk")}
              className={`px-3 py-1.5 rounded-md font-bold transition flex items-center gap-1.5 cursor-pointer ${
                workspaceMode === "studydesk" 
                  ? "bg-amber-900 text-amber-100 shadow-sm" 
                  : "text-stone-400 hover:text-stone-750 hover:bg-stone-300/30"
              }`}
            >
              <Layers className="w-3.5 h-3.5 animate-pulse" />
              <span>Study Desk Workspace</span>
            </button>
            <button
              onClick={() => setWorkspaceMode("slate")}
              className={`px-3 py-1.5 rounded-md font-bold transition flex items-center gap-1.5 cursor-pointer ${
                workspaceMode === "slate" 
                  ? "bg-amber-900 text-amber-100 shadow-sm" 
                  : "text-stone-400 hover:text-stone-750 hover:bg-stone-300/30"
              }`}
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>Interactive Draft Slate</span>
            </button>
            <button
              id="student-passport-tab-btn"
              onClick={() => setWorkspaceMode("passport")}
              className={`px-3 py-1.5 rounded-md font-bold transition flex items-center gap-1.5 cursor-pointer ${
                workspaceMode === "passport" 
                  ? "bg-amber-900 text-amber-100 shadow-sm" 
                  : "text-stone-400 hover:text-stone-750 hover:bg-stone-300/30"
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>Learning Passport</span>
            </button>
            <button
              id="student-scholar-tab-btn"
              onClick={() => setWorkspaceMode("scholar")}
              className={`px-3 py-1.5 rounded-md font-bold transition flex items-center gap-1.5 cursor-pointer ${
                workspaceMode === "scholar" 
                  ? "bg-amber-900 text-amber-100 shadow-sm" 
                  : "text-stone-400 hover:text-stone-750 hover:bg-stone-300/30"
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Scholar School Loop</span>
            </button>
            <button
              id="student-intelligence-tab-btn"
              onClick={() => setWorkspaceMode("intelligence")}
              className={`px-3 py-1.5 rounded-md font-bold transition flex items-center gap-1.5 cursor-pointer ${
                workspaceMode === "intelligence" 
                  ? "bg-amber-900 text-amber-100 shadow-sm" 
                  : "text-stone-400 hover:text-stone-750 hover:bg-stone-300/30"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Learning AI Engine</span>
            </button>
            <button
              id="student-device-tab-btn"
              onClick={() => setWorkspaceMode("device")}
              className={`px-3 py-1.5 rounded-md font-bold transition flex items-center gap-1.5 cursor-pointer ${
                workspaceMode === "device" 
                  ? "bg-amber-900 text-amber-100 shadow-sm" 
                  : "text-stone-400 hover:text-stone-750 hover:bg-stone-300/30"
              }`}
            >
              <Tablet className="w-3.5 h-3.5 animate-pulse" />
              <span>My Tablet Status</span>
            </button>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-2 text-xs font-mono text-stone-405 text-stone-400">
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
          <span>CAPS High-School Tracker Module Active</span>
        </div>
      </div>

      {/* Main Dashboard Workspace Grid */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Course subjects Selection Sidebar Left */}
        <aside className="lg:col-span-3 space-y-4">
          
          {/* Welcome Banner */}
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 shadow-sm text-stone-700 dark:text-stone-300">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-700" />
              <span className="text-xs font-bold uppercase tracking-wider font-serif">Topic Syllabus</span>
            </div>
            
            <div className="mt-3 space-y-1.5">
              {[
                { name: "Mathematics", icon: "📐", class: "Math" },
                { name: "Natural Sciences", icon: "🧬", class: "Sci" },
                { name: "Languages", icon: "🗣️", class: "English" }
              ].map((subj) => (
                <button
                  key={subj.name}
                  id={`subject-tab-${subj.name.toLowerCase()}`}
                  onClick={() => {
                    setSelectedSubject(subj.name as any);
                    // Update matching active assignment
                    const matching = assignments.find((a) => a.classroom_name?.includes(subj.class));
                    if (matching) setSelectedAssignment(matching);
                  }}
                  className={`w-full flex items-center justify-between p-2.5 rounded-lg text-xs font-semibold border text-left transition ${
                    selectedSubject === subj.name 
                      ? "bg-amber-900 text-amber-100 border-amber-950" 
                      : "bg-white dark:bg-stone-800 hover:bg-stone-50 dark:hover:bg-stone-850 border-stone-200 dark:border-stone-700 hover:border-amber-600/30"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span>{subj.icon}</span>
                    <span>{subj.name}</span>
                  </span>
                  <ChevronRightIcon className="w-3.5 h-3.5 opacity-60" />
                </button>
              ))}
            </div>
          </div>

          {/* CAPS Academic Milestones / Homework tasks list */}
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider font-serif border-b border-stone-150 dark:border-stone-850 pb-2 flex items-center gap-1.5 text-stone-900 dark:text-white">
              <Bookmark className="w-4 h-4 text-amber-800" />
              <span>Homework Logbook</span>
            </h3>

            <div className="mt-3 space-y-2.5">
              {assignments
                .filter((a) => a.classroom_name?.toLowerCase().includes(selectedSubject === "Languages" ? "english" : selectedSubject.slice(0, 4).toLowerCase()))
                .map((assign) => {
                  const sub = getSubmissionStatus(assign.id);
                  return (
                    <div
                      key={assign.id}
                      id={`assignment-item-${assign.id}`}
                      onClick={() => setSelectedAssignment(assign)}
                      className={`p-3 rounded-lg border text-left transition cursor-pointer select-none ${
                        selectedAssignment?.id === assign.id 
                          ? "bg-stone-100 dark:bg-stone-850 border-amber-600/50 text-stone-950 dark:text-stone-100" 
                          : "bg-white dark:bg-stone-800 border-stone-150 dark:border-stone-750 hover:bg-stone-50 text-stone-600 dark:text-stone-300"
                      }`}
                    >
                      <div className="flex justify-between items-start gap-1">
                        <h4 className="text-xs font-serif font-bold line-clamp-1">{assign.title}</h4>
                        {sub ? (
                          <span className="text-[8px] bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 uppercase py-0.5 px-1.5 rounded-full font-mono flex items-center gap-0.5">
                            <CheckCircle className="w-2.5 h-2.5" />
                            <span>Graded={sub.status === "graded" ? `${sub.score}/${assign.max_score}` : "Pending"}</span>
                          </span>
                        ) : (
                          <span className="text-[8px] bg-orange-500/15 text-orange-600 dark:text-orange-400 uppercase py-0.5 px-1.5 rounded-full font-mono">
                            Issued
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-stone-400 mt-1 line-clamp-2">{assign.description}</p>
                      <div className="flex items-center gap-1 text-[9px] text-stone-400 font-mono mt-2">
                        <Calendar className="w-3 h-3" />
                        <span>Due: {new Date(assign.due_date).toLocaleDateString()}</span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </aside>

        {/* Conditional Workspace Switcher */}
        {workspaceMode === "device" ? (
          <div className="lg:col-span-12">
            <DeviceMgmt user={user} userRole="learner" />
          </div>
        ) : workspaceMode === "scholar" ? (
          <div className="lg:col-span-12">
            <Scholar currentUser={user} />
          </div>
        ) : workspaceMode === "intelligence" ? (
          <div className="lg:col-span-12 bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-6 rounded-2xl shadow-sm">
            <IntelligenceEngine currentUser={user} />
          </div>
        ) : workspaceMode === "passport" ? (
          <div className="lg:col-span-12">
            <LearningPassport learnerId={user.id} currentUser={user} />
          </div>
        ) : workspaceMode === "studydesk" ? (
          <div className="lg:col-span-9">
            <StudyDesk 
              user={user} 
              assignments={assignments} 
              submissions={submissions} 
              setSubmissions={setSubmissions} 
            />
          </div>
        ) : (
          <>
            {/* Writable Chalkboard Learning Slate (Center Column) */}
            <main className="lg:col-span-6 flex flex-col space-y-4">
              {selectedAssignment ? (
                <div className="flex-1 flex flex-col space-y-3 p-4 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-150 dark:border-stone-850 pb-3">
                    <div>
                      <span className="text-[9px] font-mono bg-amber-500/10 text-amber-800 dark:text-amber-400 py-0.5 px-2 rounded-full uppercase">
                        ACTIVE HOMEWORK: {selectedAssignment.classroom_name}
                      </span>
                      <h2 className="text-base font-serif font-bold text-stone-900 dark:text-white mt-1">
                        {selectedAssignment.title}
                      </h2>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-stone-400 font-mono block">Max Score Score:</span>
                      <span className="text-xs font-bold text-stone-700 dark:text-stone-300 block">{selectedAssignment.max_score} Marks</span>
                    </div>
                  </div>

                  {/* Work task description cards */}
                  <div className="bg-amber-50/50 dark:bg-[#1c1610] border border-amber-900/15 p-3 rounded-lg text-xs leading-relaxed text-stone-700 dark:text-stone-300">
                    <p className="font-semibold text-amber-900 dark:text-amber-400 flex items-center gap-1 mb-1">
                      <PenTool className="w-3.5 h-3.5" />
                      <span>Interactive Classroom Instructions:</span>
                    </p>
                    <p>{selectedAssignment.description}</p>
                  </div>

                  {/* Real Writable Chalkboard Layer */}
                  <div className="flex-1 min-h-[340px]">
                    <SlateCanvas 
                      title={`${selectedSubject} Drawing Slate`} 
                      onSave={handleSlateDrawingSave}
                    />
                  </div>

                  {/* Chalkboard Slate Submit Actions panel */}
                  <div className="flex items-center justify-between gap-4 pt-2.5 bg-stone-50 dark:bg-stone-950 p-3 rounded-xl border border-stone-150 dark:border-stone-850">
                    <span className="text-[10px] text-stone-500 font-mono tracking-wide">
                      {showStatusText || "Review or capture your chalk note sketches to finalize submission."}
                    </span>
                    
                    <button
                      id="student-submit-homework-btn"
                      onClick={handleSubmitAssignmentToTeacher}
                      className="flex-shrink-0 flex items-center gap-1.5 py-2 px-4 bg-gradient-to-r from-amber-800 to-amber-700 hover:from-amber-700 hover:to-amber-600 text-stone-100 font-bold rounded-lg text-xs tracking-wider uppercase transition shadow-md cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Submit to Teacher</span>
                    </button>
                  </div>

                  {/* Submitted Marks Feedback Block */}
                  {getSubmissionStatus(selectedAssignment.id) && (
                    <div className="bg-stone-50 dark:bg-stone-950 p-4 rounded-lg border border-stone-150 dark:border-stone-850 space-y-2">
                      <h4 className="text-xs font-serif font-bold text-stone-800 dark:text-stone-200">
                        Grading & Classroom Assessment Outcomes
                      </h4>
                      {getSubmissionStatus(selectedAssignment.id)?.status === "graded" ? (
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-2 text-xs">
                          <div className="bg-emerald-500/10 p-2.5 rounded text-center">
                            <span className="text-[10px] text-stone-500 font-mono block">MARKS:</span>
                            <span className="text-base font-black text-emerald-600 dark:text-emerald-400">
                              {getSubmissionStatus(selectedAssignment.id)?.score} / {selectedAssignment.max_score}
                            </span>
                          </div>
                          <div className="md:col-span-3 bg-white dark:bg-stone-900 border border-stone-200/80 p-2.5 rounded">
                            <span className="text-[10px] text-stone-500 font-mono block">TEACHER COMMENTS:</span>
                            <p className="text-stone-600 dark:text-stone-300 font-serif italic mt-1">
                              "{getSubmissionStatus(selectedAssignment.id)?.feedback || "Excellent work on your digital slate. Clean layout."}"
                            </p>
                          </div>
                        </div>
                      ) : (
                        <p className="text-[11px] text-stone-500 italic block">
                          ⌛ Submitted and waiting evaluation. Your classroom educator will grade this assignment in the digital logs.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex-1 flex flex-col justify-center items-center text-center p-8 bg-white dark:bg-stone-900 border rounded-xl">
                  <span className="text-sm text-stone-400 font-serif">No active assignments under the chosen course path.</span>
                </div>
              )}
            </main>

            {/* Dynamic AI Study Tutor (Right Column) */}
            <aside className="lg:col-span-3">
              <div className="sticky top-4 h-full flex flex-col">
                <AIPanel mode="learner" subject={selectedSubject} grade={user.school_id ? "Grade 9" : "Grade 10"} />
              </div>
            </aside>
          </>
        )}

      </div>
    </div>
  );
}

// Quick inner SVG chevron icon wrapper to preserve pristine lucide icons imports
function ChevronRightIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
    </svg>
  );
}

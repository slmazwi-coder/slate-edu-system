import React, { useState, useEffect } from "react";
import { Profile, Classroom, Assignment, Submission } from "../types";
import SlateCanvas from "./SlateCanvas";
import AIPanel from "./AIPanel";
import LearningPassport from "./LearningPassport";
import Scholar from "./Scholar";
import IntelligenceEngine from "./IntelligenceEngine";
import { 
  LogOut, 
  Plus, 
  Menu, 
  BookOpen, 
  Calendar, 
  CheckCircle,
  FileText,
  UserCheck,
  UserX,
  FilePlus2,
  Trash2,
  BookmarkPlus,
  Users,
  BarChart3,
  Clock,
  Lock,
  AlertTriangle,
  Video,
  CheckSquare,
  HelpCircle,
  ShieldCheck,
  Percent,
  ListRestart
} from "lucide-react";

interface TeacherDashProps {
  user: Profile;
  onLogout: () => void;
  classrooms: Classroom[];
  setClassrooms: React.Dispatch<React.SetStateAction<Classroom[]>>;
  assignments: Assignment[];
  setAssignments: React.Dispatch<React.SetStateAction<Assignment[]>>;
  submissions: Submission[];
  setSubmissions: React.Dispatch<React.SetStateAction<Submission[]>>;
}

export default function TeacherDash({
  user,
  onLogout,
  classrooms,
  setClassrooms,
  assignments,
  setAssignments,
  submissions,
  setSubmissions
}: TeacherDashProps) {
  const [activeClassroom, setActiveClassroom] = useState<Classroom | null>(classrooms[0] || null);
  const [activeSubTab, setActiveSubTab] = useState<"homework" | "assignments" | "assessments" | "marking" | "learners" | "analytics" | "scholar" | "intelligence">("homework");
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [selectedPassportPupilId, setSelectedPassportPupilId] = useState<string | null>(null);
  const [intelligenceSelectedPupilId, setIntelligenceSelectedPupilId] = useState<string>("");

  // Message Toast
  const [msgCode, setMsgCode] = useState("");

  // Backend Synchronized States
  const [learnersList, setLearnersList] = useState<any[]>([]);
  const [assignedHomeworks, setAssignedHomeworks] = useState<any[]>([]);
  const [assessmentsList, setAssessmentsList] = useState<any[]>([]);
  const [questionsList, setQuestionsList] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [isClassDataLoading, setIsClassDataLoading] = useState(false);

  // New classroom form state
  const [createClassName, setCreateClassName] = useState("");
  const [createClassGrade, setCreateClassGrade] = useState("Grade 9");

  // New drawing assignment form state
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newMax, setNewMax] = useState("100");
  const [newDue, setNewDue] = useState("2026-06-15");

  // Grade student form state
  const [gradeScore, setGradeScore] = useState("85");
  const [gradeFeedback, setGradeFeedback] = useState("");

  // Homework scheduler form states
  const [hwTitle, setHwTitle] = useState("");
  const [hwDesc, setHwDesc] = useState("");
  const [hwDuration, setHwDuration] = useState("30");
  const [hwDueDate, setHwDueDate] = useState("2026-06-15");
  const [hwMaxScore, setHwMaxScore] = useState("50");
  const [hwOpenTime, setHwOpenTime] = useState("18:00");
  const [hwCloseTime, setHwCloseTime] = useState("22:00");
  const [hwTabSwitchLock, setHwTabSwitchLock] = useState(true);
  const [hwCameraLock, setHwCameraLock] = useState(false);
  const [hwAutoReminder, setHwAutoReminder] = useState(true);

  // Quiz assessments form state
  const [assTitle, setAssTitle] = useState("");
  const [assInstructions, setAssInstructions] = useState("");
  const [assIsMockExam, setAssIsMockExam] = useState(false);
  const [assTimer, setAssTimer] = useState("15");
  const [assOpenTime, setAssOpenTime] = useState("08:00");
  const [assCloseTime, setAssCloseTime] = useState("22:00");
  const [assTabLock, setAssTabLock] = useState(true);
  const [assCameraLock, setAssCameraLock] = useState(false);

  // Question Drafting Bucket
  const [draftQuestions, setDraftQuestions] = useState<any[]>([]);
  const [qType, setQType] = useState<"multiple_choice" | "short_answer" | "essay">("multiple_choice");
  const [qText, setQText] = useState("");
  const [qOptionsText, setQOptionsText] = useState(""); // Comma split options
  const [qCorrectAnswer, setQCorrectAnswer] = useState("");
  const [qMaxMarks, setQMaxMarks] = useState("5");

  // Dynamic fetcher from backend REST API
  const fetchClassData = async () => {
    if (!activeClassroom) return;
    setIsClassDataLoading(true);
    try {
      const [resLearners, resHw, resAss, resQs, resSub, resAnalytics] = await Promise.all([
        fetch(`/api/classrooms/${activeClassroom.id}/learners`),
        fetch("/api/homework"),
        fetch("/api/assessments"),
        fetch("/api/questions"),
        fetch("/api/submissions"),
        fetch(`/api/reports/analytics?classId=${activeClassroom.id}`)
      ]);

      if (resLearners.ok) setLearnersList(await resLearners.json());
      if (resHw.ok) setAssignedHomeworks(await resHw.json());
      if (resAss.ok) setAssessmentsList(await resAss.json());
      if (resQs.ok) setQuestionsList(await resQs.json());
      if (resSub.ok) {
        const subs = await resSub.json();
        setSubmissions(subs);
      }
      if (resAnalytics.ok) setAnalytics(await resAnalytics.json());
    } catch (err) {
      console.error("Failed fetching class stats from database:", err);
    } finally {
      setIsClassDataLoading(false);
    }
  };

  useEffect(() => {
    fetchClassData();
  }, [activeClassroom]);

  // Sidebar creation
  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createClassName) return;

    try {
      const response = await fetch("/api/classrooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: createClassName,
          grade: createClassGrade,
          teacher_id: user.id
        })
      });

      if (response.ok) {
        const newClass = await response.json();
        setClassrooms((prev) => [...prev, newClass]);
        setActiveClassroom(newClass);
        setCreateClassName("");
        setMsgCode("Classroom created and persisted successfully in South African register!");
        setTimeout(() => setMsgCode(""), 4000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Issue standard drawing assignment
  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClassroom || !newTitle || !newDesc) return;

    try {
      const response = await fetch("/api/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classroom_id: activeClassroom.id,
          title: newTitle,
          description: newDesc,
          due_date: newDue,
          max_score: Number(newMax)
        })
      });

      if (response.ok) {
        const added = await response.json();
        setAssignments((prev) => [...prev, added]);
        setNewTitle("");
        setNewDesc("");
        setMsgCode("Drawing Interactive Assignment published on Student Slate boards!");
        setTimeout(() => setMsgCode(""), 4050);
        fetchClassData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Schedule a timed homework session
  const handleScheduleHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClassroom || !hwTitle || !hwDesc) return;

    try {
      const response = await fetch("/api/homework", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classroom_id: activeClassroom.id,
          title: hwTitle,
          description: hwDesc,
          timer_minutes: Number(hwDuration),
          due_date: hwDueDate,
          max_score: Number(hwMaxScore),
          auto_reminder_enabled: hwAutoReminder,
          open_time: hwOpenTime,
          close_time: hwCloseTime,
          browser_tab_lock: hwTabSwitchLock,
          browser_camera_lock: hwCameraLock
        })
      });

      if (response.ok) {
        setHwTitle("");
        setHwDesc("");
        setMsgCode("Homework Scheduled successfully! Dual open/close gates and safety rules active.");
        setTimeout(() => setMsgCode(""), 4500);
        fetchClassData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Publish digital assessments & Mock Exams
  const handleAddQuestionToDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qText) return;

    const parsedOptions = qType === "multiple_choice" 
      ? qOptionsText.split(",").map(s => s.trim()).filter(Boolean)
      : undefined;

    const newDraftQ = {
      type: qType,
      question_text: qText,
      options: parsedOptions,
      correct_answer: qCorrectAnswer,
      max_marks: Number(qMaxMarks)
    };

    setDraftQuestions((prev) => [...prev, newDraftQ]);
    setQText("");
    setQOptionsText("");
    setQCorrectAnswer("");
  };

  const handlePublishAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClassroom || !assTitle) return;
    if (draftQuestions.length === 0) {
      alert("Please draft and load at least one question onto the assessment draft list.");
      return;
    }

    try {
      const response = await fetch("/api/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classroom_id: activeClassroom.id,
          title: assTitle,
          instructions: assInstructions,
          is_mock_exam: assIsMockExam,
          timer_minutes: Number(assTimer),
          open_time: assOpenTime,
          close_time: assCloseTime,
          browser_tab_lock: assTabLock,
          browser_camera_lock: assCameraLock,
          questions: draftQuestions
        })
      });

      if (response.ok) {
        setAssTitle("");
        setAssInstructions("");
        setDraftQuestions([]);
        setMsgCode(`CAPS formal exam assessment: "${assIsMockExam ? "Mock Exam" : "Quiz"}" successfully published!`);
        setTimeout(() => setMsgCode(""), 4500);
        fetchClassData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Grade student drawing
  const handleSubmitGradeChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubmission) return;

    try {
      const response = await fetch(`/api/submissions/${selectedSubmission.id}/mark`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          score: Number(gradeScore),
          feedback: gradeFeedback
        })
      });

      if (response.ok) {
        const updated = await response.json();
        setSubmissions((prev) => prev.map((s) => s.id === updated.id ? updated : s));
        setSelectedSubmission(null);
        setGradeFeedback("");
        setMsgCode("Marks and educational comment issued directly down to pupil report!");
        setTimeout(() => setMsgCode(""), 4000);
        fetchClassData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div id="teacher-dashboard" className="w-full min-h-screen bg-stone-50 dark:bg-stone-950 flex flex-col transition-colors duration-300">
      
      {/* Educator HUD Navigation Bar */}
      <nav className="bg-[#1e293b] border-b-[6px] border-amber-900 text-stone-100 py-3.5 px-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-amber-900 hover:bg-amber-800 text-amber-200 p-2 rounded-xl border border-amber-800 transition">
            <BookOpen className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <h1 className="text-base font-serif font-black tracking-wide text-white flex items-center gap-2">
              <span>SLATE TEACHER PORTAL</span>
              <span className="bg-amber-500/10 text-amber-300 text-[9px] px-1.5 py-0.5 rounded font-mono font-bold tracking-tight border border-amber-500/20">CAPS INTEGRATED</span>
            </h1>
            <p className="text-[10px] text-stone-400 font-medium uppercase tracking-widest mt-1">
              EDUCATOR REGISTER & CLASS SYNC SYSTEM
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <span className="text-xs font-serif font-bold block text-white">{user.full_name}</span>
            <span className="text-[9px] text-amber-300 font-mono tracking-widest block uppercase">
              MATHS & NATURAL SCI SPECIALIST • {user.role}
            </span>
          </div>

          <button
            id="teacher-logout-btn"
            onClick={onLogout}
            className="p-2 bg-stone-800 hover:bg-red-950/40 hover:text-red-400 text-stone-300 rounded-lg transition cursor-pointer"
            title="Log Out Profile"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </nav>

      {/* Main Educator Workspace Area */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Active Classrooms manager sidebar */}
        <aside className="lg:col-span-3 space-y-4">
          
          {/* Class register picker */}
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider font-serif border-b pb-2 flex justify-between items-center text-stone-900 dark:text-white">
              <span>Class Folders</span>
              <span className="text-[9px] font-mono text-amber-700 dark:text-amber-400">Classes: {classrooms.length}</span>
            </h3>

            <div className="mt-3 space-y-2">
              {classrooms.map((cls) => (
                <button
                  key={cls.id}
                  id={`classroom-select-${cls.id}`}
                  onClick={() => {
                    setActiveClassroom(cls);
                    setSelectedSubmission(null);
                  }}
                  className={`w-full flex items-center justify-between p-2.5 rounded-lg text-xs font-bold border transition text-left cursor-pointer ${
                    activeClassroom?.id === cls.id
                      ? "bg-amber-900 text-amber-100 border-amber-950 shadow-inner"
                      : "bg-stone-50 hover:bg-stone-100 dark:bg-stone-800 dark:hover:bg-stone-850 border-stone-200 dark:border-stone-750"
                  }`}
                >
                  <div>
                    <span className="block font-serif text-[12.5px]">{cls.name}</span>
                    <span className="text-[9px] text-amber-500/85 font-mono">
                      {cls.grade} • INVITE: {cls.invite_code}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Create new Classroom module */}
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 shadow-sm text-stone-700 dark:text-stone-300">
            <h3 className="text-xs font-bold uppercase tracking-wider font-serif pb-2 mb-2 border-b border-stone-150 dark:border-stone-850">
              New Class Setup
            </h3>
            
            <form id="create-class-form" onSubmit={handleCreateClass} className="space-y-3">
              <div>
                <label className="text-[10px] text-stone-400 block font-semibold mb-1">Classroom Name</label>
                <input
                  id="classroom-name-input"
                  type="text"
                  required
                  value={createClassName}
                  onChange={(e) => setCreateClassName(e.target.value)}
                  placeholder="e.g. Grade 9A Technology"
                  className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-250 dark:border-stone-700 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-stone-400 block font-semibold mb-1">Syllabus Grade Level</label>
                <select
                  id="classroom-grade-select"
                  value={createClassGrade}
                  onChange={(e) => setCreateClassGrade(e.target.value)}
                  className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-250 dark:border-stone-700 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500"
                >
                  <option value="Grade 8 (CAPS)">Grade 8 (CAPS)</option>
                  <option value="Grade 9 (CAPS)">Grade 9 (CAPS)</option>
                  <option value="Grade 10">Grade 10</option>
                  <option value="Grade 11">Grade 11</option>
                  <option value="Grade 12">Grade 12 (Matric NSC)</option>
                </select>
              </div>

              <button
                id="create-class-submit-btn"
                type="submit"
                className="w-full flex items-center justify-center gap-1 bg-amber-900 border border-amber-950 hover:bg-amber-800 text-amber-200 hover:text-white rounded py-2 text-xs font-bold transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Initialize Class</span>
              </button>
            </form>
          </div>
        </aside>

        {/* Center Main Workspace layout */}
        <main className="lg:col-span-6 space-y-4">
          
          {msgCode && (
            <div id="teacher-msg-toast" className="bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-400 border border-amber-200 dark:border-amber-900 p-3 rounded-lg text-xs font-semibold animate-pulse">
              ✨ {msgCode}
            </div>
          )}

          {activeClassroom ? (
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-5 shadow-sm space-y-4">
              
              {/* Classroom header details */}
              <div className="border-b pb-3 border-stone-150 dark:border-stone-850">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-base font-serif font-black text-stone-900 dark:text-white">
                      {activeClassroom.name} Workspace
                    </h2>
                    <p className="text-[10px] text-stone-400 font-mono">
                      Syllabus Framework: {activeClassroom.grade} | Class Registration Invite Code: {activeClassroom.invite_code}
                    </p>
                  </div>
                  {isClassDataLoading && (
                    <span className="text-[9px] font-mono text-amber-600 animate-pulse bg-amber-500/10 px-2 py-0.5 rounded border border-amber-400/20">Syncing database...</span>
                  )}
                </div>

                {/* Subtab Navigation Pills Row */}
                <div className="flex flex-wrap gap-1 mt-4 bg-stone-100 dark:bg-stone-950 p-1 rounded-xl border border-stone-200 dark:border-stone-850">
                  {[
                    { id: "homework", label: "⏰ Homework", title: "Schedule timed Homework tasks" },
                    { id: "assignments", label: "📝 Slate Work", title: "Issue writing board guidelines" },
                    { id: "assessments", label: "🎓 Assessments", title: "Form exams and online quizzes" },
                    { id: "marking", label: "✏️ Marking", title: "Grade pupil sketch submissions" },
                    { id: "learners", label: "👥 Pupils", title: "Enrolled learners list registry" },
                    { id: "analytics", label: "📊 Analytics", title: "View syllabus reports & class profiles" },
                    { id: "scholar", label: "💬 Scholar Loop", title: "Active cyber-moderated secure forums" },
                    { id: "intelligence", label: "⚡ Learning AI Engine", title: "View cognitive learning intelligence and diagnostics reports" },
                  ].map((sub) => (
                    <button
                      key={sub.id}
                      onClick={() => setActiveSubTab(sub.id as any)}
                      title={sub.title}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
                        activeSubTab === sub.id
                          ? "bg-amber-900 text-amber-100 shadow-sm font-black"
                          : "text-stone-400 hover:text-stone-850"
                      }`}
                    >
                      <span>{sub.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* ----------------- SUBTAB 1: HOMEWORK SCHEDULING ----------------- */}
              {activeSubTab === "homework" && (
                <div className="space-y-6">
                  <div className="bg-stone-50 dark:bg-stone-950 p-4 rounded-xl border border-stone-150 dark:border-stone-850">
                    <h3 className="text-xs font-bold uppercase tracking-wider font-serif mb-3 flex items-center gap-1.5 text-stone-850 dark:text-stone-200">
                      <Clock className="w-4 h-4 text-amber-800 animate-pulse" />
                      <span>Schedule New Timed Homework Campaign</span>
                    </h3>

                    <form onSubmit={handleScheduleHomework} className="space-y-3.5 text-xs text-stone-700 dark:text-stone-300">
                      <div>
                        <label className="text-[10px] text-stone-400 font-bold block mb-1">Homework Topic Title</label>
                        <input
                          type="text"
                          required
                          value={hwTitle}
                          onChange={(e) => setHwTitle(e.target.value)}
                          placeholder="e.g. Fractions multiplication & BODMAS study card 2"
                          className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 p-2 rounded focus:ring-1 focus:ring-amber-500"
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="text-[10px] text-stone-400 font-bold block mb-1">Time Limit (mins)</label>
                          <input
                            type="number"
                            required
                            min="5"
                            max="180"
                            value={hwDuration}
                            onChange={(e) => setHwDuration(e.target.value)}
                            className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 p-2 rounded text-center"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-stone-400 font-bold block mb-1">Weight Marks</label>
                          <input
                            type="number"
                            required
                            value={hwMaxScore}
                            onChange={(e) => setHwMaxScore(e.target.value)}
                            className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 p-2 rounded text-center"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-stone-400 font-bold block mb-1">Due Date</label>
                          <input
                            type="date"
                            required
                            value={hwDueDate}
                            onChange={(e) => setHwDueDate(e.target.value)}
                            className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 p-1.5 rounded text-center font-mono"
                          />
                        </div>
                      </div>

                      <div className="p-3 bg-stone-100 dark:bg-stone-900 rounded-xl space-y-3 border border-stone-200/65">
                        <span className="text-[10px] text-amber-900 dark:text-amber-400 font-mono font-bold block">HOMEWORK WINDOW LOCK DETAILS:</span>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-[10px] text-stone-450 block mb-1">Open Time (Local Hour)</label>
                            <input
                              type="time"
                              value={hwOpenTime}
                              onChange={(e) => setHwOpenTime(e.target.value)}
                              className="w-full bg-white dark:bg-stone-800 border p-1 rounded font-mono text-center text-xs text-stone-800 dark:text-stone-200 cursor-pointer"
                            />
                            <span className="text-[8px] text-stone-400 block mt-1">Pupils locked out before this hour.</span>
                          </div>
                          <div>
                            <label className="text-[10px] text-stone-455 block mb-1">Close Time (Local Hour)</label>
                            <input
                              type="time"
                              value={hwCloseTime}
                              onChange={(e) => setHwCloseTime(e.target.value)}
                              className="w-full bg-white dark:bg-stone-800 border p-1 rounded font-mono text-center text-xs text-stone-800 dark:text-stone-200 cursor-pointer"
                            />
                            <span className="text-[8px] text-stone-400 block mt-1">Access barred completely past this hour.</span>
                          </div>
                        </div>

                        {/* Proctor browser access rules */}
                        <div className="border-t border-dashed border-stone-200 dark:border-stone-800 pt-2 space-y-2">
                          <span className="text-[8.5px] font-bold font-mono tracking-wide text-stone-450 uppercase block">Secure Proctor Browser Permissions:</span>
                          
                          <div className="flex flex-col sm:flex-row gap-4">
                            <label className="flex items-center gap-2 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={hwTabSwitchLock}
                                onChange={(e) => setHwTabSwitchLock(e.target.checked)}
                                className="rounded text-amber-900 focus:ring-0 w-3.5 h-3.5 accent-amber-950"
                              />
                              <span className="text-[10.5px] font-medium text-stone-600 dark:text-stone-300">Lock tab switching (Flag violations)</span>
                            </label>

                            <label className="flex items-center gap-2 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={hwCameraLock}
                                onChange={(e) => setHwCameraLock(e.target.checked)}
                                className="rounded text-amber-900 focus:ring-0 w-3.5 h-3.5 accent-amber-950"
                              />
                              <span className="text-[10.5px] font-medium text-stone-600 dark:text-stone-300">Require camera live streams</span>
                            </label>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] text-stone-400 font-bold block mb-1">Instructions for Slate Drawings</label>
                        <textarea
                          required
                          rows={3}
                          value={hwDesc}
                          onChange={(e) => setHwDesc(e.target.value)}
                          placeholder="Outline fractions divisions or atom rings layouts that students must trace on virtual slates."
                          className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 p-2 rounded focus:ring-1 focus:ring-amber-500"
                        />
                      </div>

                      <div className="flex justify-between items-center bg-amber-50 dark:bg-stone-900 p-2.5 rounded-lg border">
                        <label className="flex items-center gap-2 cursor-pointer select-none font-medium">
                          <input
                            type="checkbox"
                            checked={hwAutoReminder}
                            onChange={(e) => setHwAutoReminder(e.target.checked)}
                            className="rounded accent-amber-900"
                          />
                          <span>Allow automatic Guardian alerts on overdue timers</span>
                        </label>
                        <button
                          type="submit"
                          className="px-4.5 py-2 bg-amber-900 border border-amber-950 hover:bg-amber-800 text-amber-200 hover:text-white rounded text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                        >
                          <BookmarkPlus className="w-4 h-4" />
                          <span>Schedule Homework Campaign</span>
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Issued homework list */}
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-serif font-black text-stone-500 flex items-center gap-1">
                      <span>Live Scheduled Campaigns Directory:</span>
                      <span className="text-[9px] bg-stone-200 dark:bg-stone-800 p-1 rounded font-mono font-bold">
                        Count: {assignedHomeworks.filter(h => h.classroom_id === activeClassroom.id).length}
                      </span>
                    </h3>

                    {assignedHomeworks.filter(h => h.classroom_id === activeClassroom.id).length === 0 ? (
                      <p className="text-xs text-stone-450 italic p-3 text-center border bg-stone-50/50 rounded-xl">No timed homework scheduled for this classroom folders. Use scheduler above!</p>
                    ) : (
                      assignedHomeworks
                        .filter(h => h.classroom_id === activeClassroom.id)
                        .map((hw) => (
                          <div key={hw.id} className="p-3.5 border border-stone-200 dark:border-stone-800 rounded-xl bg-stone-50/60 dark:bg-stone-900 space-y-2.5 text-xs transition hover:bg-stone-100/50 dark:hover:bg-stone-850/50">
                            <div className="flex justify-between items-start gap-4">
                              <div>
                                <h4 className="font-serif font-black text-stone-800 dark:text-stone-200 leading-snug">{hw.title}</h4>
                                <p className="text-[9.5px] text-stone-400 mt-1">Instructions: "{hw.description}"</p>
                              </div>
                              <span className="text-[9px] font-mono shrink-0 bg-stone-200 dark:bg-stone-800 py-1 px-2.5 rounded-md font-black">
                                {hw.max_score} Marks
                              </span>
                            </div>

                            <div className="flex flex-wrap gap-2.5 pt-2 border-t border-dashed border-stone-200 dark:border-stone-800 text-[9.5px] text-stone-400 font-mono">
                              <span className="flex items-center gap-1 bg-amber-500/10 text-amber-850 dark:text-amber-300 py-0.5 px-2 rounded-full border border-amber-500/10">
                                <Clock className="w-3 h-3 text-amber-600" />
                                <span>{hw.open_time} - {hw.close_time} WINDOW</span>
                              </span>
                              <span className="flex items-center gap-1 bg-stone-200 dark:bg-stone-800 rounded py-0.5 px-2">
                                ⏳ Limit: {hw.timer_minutes} mins
                              </span>
                              {hw.browser_tab_lock && (
                                <span className="flex items-center gap-1 bg-red-500/10 text-red-700 dark:text-red-400 py-0.5 px-2 rounded border border-red-500/10 font-bold">
                                  🔒 Secure Tab Mode
                                </span>
                              )}
                              {hw.browser_camera_lock && (
                                <span className="flex items-center gap-1 bg-[#38bdf8]/10 text-sky-800 dark:text-sky-305 py-0.5 px-2 rounded border border-sky-400/20 font-bold">
                                  📷 Proctored Camera
                                </span>
                              )}
                            </div>
                          </div>
                        ))
                    )}
                  </div>
                </div>
              )}

              {/* ----------------- SUBTAB 2: INTERACTIVE DRAWINGS (ASSIGNMENTS) ----------------- */}
              {activeSubTab === "assignments" && (
                <div className="space-y-6">
                  <div className="bg-stone-50 dark:bg-stone-950 p-4 rounded-xl border border-stone-150 dark:border-stone-850">
                    <h3 className="text-xs font-bold uppercase tracking-wider font-serif mb-3 flex items-center gap-1.5 text-stone-800 dark:text-stone-250">
                      <FilePlus2 className="w-4 h-4 text-amber-800" />
                      <span>Create Traditional Slate Writable Board Guideline Workbook</span>
                    </h3>

                    <form onSubmit={handleCreateAssignment} className="space-y-3.5 text-xs text-stone-700 dark:text-stone-300">
                      <div className="grid grid-cols-3 gap-2">
                        <div className="col-span-2">
                          <label className="text-[10px] text-stone-400 font-bold block mb-1">Title</label>
                          <input
                            type="text"
                            required
                            value={newTitle}
                            onChange={(e) => setNewTitle(e.target.value)}
                            placeholder="e.g. Bohr Oxygen structures drawing card"
                            className="w-full bg-white dark:bg-stone-850 border border-stone-250 dark:border-stone-700 p-2 rounded focus:ring-1 focus:ring-amber-500 outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-stone-400 font-bold block mb-1">Max Weight Marks</label>
                          <input
                            type="number"
                            required
                            value={newMax}
                            onChange={(e) => setNewMax(e.target.value)}
                            className="w-full bg-white dark:bg-stone-850 border border-stone-250 dark:border-stone-700 p-2 rounded focus:ring-1 focus:ring-amber-500 outline-none text-center"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] text-stone-400 font-bold block mb-1">Description & Drawing Instructions</label>
                        <textarea
                          required
                          rows={3}
                          value={newDesc}
                          onChange={(e) => setNewDesc(e.target.value)}
                          placeholder="Outline math instructions or chemical coordinates you expect the pupils to trace."
                          className="w-full bg-white dark:bg-stone-800 border p-2 rounded text-stone-800 dark:text-stone-200"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-4 pt-1">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4 text-stone-400" />
                          <input
                            type="date"
                            value={newDue}
                            onChange={(e) => setNewDue(e.target.value)}
                            className="bg-white dark:bg-stone-800 border font-mono text-[10px] p-1.5 rounded"
                          />
                        </div>

                        <button
                          type="submit"
                          className="px-4 py-2 bg-amber-900 border border-amber-950 hover:bg-amber-800 text-amber-200 hover:text-white rounded text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                        >
                          <BookmarkPlus className="w-4 h-4" />
                          <span>Publish to Classroom Slates</span>
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Drawing outlines active list */}
                  <div className="space-y-2">
                    <h3 className="text-xs font-serif font-bold text-stone-500">Current active Board assignments in local cache:</h3>
                    
                    {assignments.filter(a => a.classroom_id === activeClassroom.id).length === 0 ? (
                      <p className="text-xs text-stone-450 italic py-3 text-center border rounded-xl">No active draft slates launched. Use the guidelines scheduler above!</p>
                    ) : (
                      assignments
                        .filter(a => a.classroom_id === activeClassroom.id)
                        .map((assign) => (
                          <div key={assign.id} className="p-3 border border-stone-250 dark:border-stone-800 rounded-lg bg-stone-50 dark:bg-stone-900 flex justify-between items-center gap-4 text-xs">
                            <div>
                              <h4 className="font-serif font-black text-stone-900 dark:text-white">{assign.title}</h4>
                              <p className="text-[10px] text-stone-400 mt-1 line-clamp-1">{assign.description}</p>
                            </div>
                            <span className="text-[9.5px] font-mono bg-stone-250 dark:bg-stone-800 p-1.5 px-2.5 rounded font-black">
                              {assign.max_score} Marks
                            </span>
                          </div>
                        ))
                    )}
                  </div>
                </div>
              )}

              {/* ----------------- SUBTAB 3: EXAM & ASSESSMENT CREATOR ----------------- */}
              {activeSubTab === "assessments" && (
                <div className="space-y-6">
                  <div className="bg-stone-50 dark:bg-stone-950 p-4 rounded-xl border border-stone-150 dark:border-stone-850">
                    <h3 className="text-xs font-bold uppercase tracking-wider font-serif mb-3 flex items-center gap-1.5 text-stone-800 dark:text-stone-250">
                      <FilePlus2 className="w-4 h-4 text-emerald-800" />
                      <span>Formal Assessments & TIMED MOCK EXAMS Compiler</span>
                    </h3>

                    <form onSubmit={handlePublishAssessment} className="space-y-4 text-xs text-stone-700 dark:text-stone-300">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[10px] text-stone-400 font-bold block mb-1">Assessment / Mock Exam Title</label>
                          <input
                            type="text"
                            required
                            value={assTitle}
                            onChange={(e) => setAssTitle(e.target.value)}
                            placeholder="e.g. NSC Mathematics Matric Mock Exam Unit 1"
                            className="w-full bg-white dark:bg-stone-900 border p-2 rounded"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-stone-400 font-bold block mb-1">General Instructions / Outline Notes</label>
                          <input
                            type="text"
                            value={assInstructions}
                            onChange={(e) => setAssInstructions(e.target.value)}
                            placeholder="Answer all questions. Strict secure lockdown. Focus monitors on."
                            className="w-full bg-white dark:bg-stone-900 border p-2 rounded"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-center">
                        <div>
                          <label className="text-[10px] text-stone-400 font-bold block mb-1">Timer (Minutes)</label>
                          <input
                            type="number"
                            required
                            value={assTimer}
                            onChange={(e) => setAssTimer(e.target.value)}
                            className="w-full bg-white dark:bg-stone-900 border p-2 rounded text-center"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-stone-400 font-bold block mb-1">Open Hour</label>
                          <input
                            type="time"
                            value={assOpenTime}
                            onChange={(e) => setAssOpenTime(e.target.value)}
                            className="w-full bg-white dark:bg-stone-903 border p-1 rounded text-center font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-stone-410 font-bold block mb-1">Close Hour</label>
                          <input
                            type="time"
                            value={assCloseTime}
                            onChange={(e) => setAssCloseTime(e.target.value)}
                            className="w-full bg-white dark:bg-stone-903 border p-1 rounded text-center font-mono"
                          />
                        </div>
                        <div className="col-span-2 pt-4">
                          <label className="flex items-center gap-1.5 cursor-pointer font-bold bg-amber-50 dark:bg-stone-900 border p-1.5 rounded text-stone-800 dark:text-stone-300">
                            <input
                              type="checkbox"
                              checked={assIsMockExam}
                              onChange={(e) => setAssIsMockExam(e.target.checked)}
                              className="accent-amber-900 font-mono"
                            />
                            <span>Mark as timed NSC Mock Exam</span>
                          </label>
                        </div>
                      </div>

                      {/* Proctoring choices */}
                      <div className="bg-stone-100 dark:bg-stone-900 p-2 rounded border flex flex-col sm:flex-row gap-4 font-mono text-[9px] uppercase tracking-wide">
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={assTabLock}
                            onChange={(e) => setAssTabLock(e.target.checked)}
                            className="accent-amber-900"
                          />
                          <span>Safe-Tab Switch Locking (Alert Proctor)</span>
                        </label>
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={assCameraLock}
                            onChange={(e) => setAssCameraLock(e.target.checked)}
                            className="accent-amber-900"
                          />
                          <span>Webcam Video Feed Proctor Required</span>
                        </label>
                      </div>

                      {/* Add Question drafts subform */}
                      <div className="border border-stone-250 dark:border-stone-850 p-3.5 rounded-xl bg-stone-50 dark:bg-stone-900 space-y-3">
                        <span className="text-[10px] font-bold text-amber-900 dark:text-amber-400 uppercase tracking-widest block">📝 Load Assessment Questions Drafts Pool ({draftQuestions.length} draft loaded)</span>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
                          <div className="sm:col-span-2">
                            <label className="text-[9px] block text-stone-400 font-semibold mb-1">Question description statement</label>
                            <input
                              type="text"
                              value={qText}
                              onChange={(e) => setQText(e.target.value)}
                              placeholder="e.g. Which formula computes the hypotenuse side?"
                              className="w-full bg-white dark:bg-stone-850 border p-1.5 rounded"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] block text-stone-400 font-semibold mb-1">Question Type format</label>
                            <select
                              value={qType}
                              onChange={(e) => {
                                setQType(e.target.value as any);
                                setQOptionsText("");
                                setQCorrectAnswer("");
                              }}
                              className="w-full bg-white dark:bg-stone-850 border p-1 rounded"
                            >
                              <option value="multiple_choice">Multiple Choice</option>
                              <option value="short_answer">Short Answer</option>
                              <option value="essay">Essay Discussion</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-[9px] block text-stone-400 font-semibold mb-1">Marks value</label>
                            <input
                              type="number"
                              value={qMaxMarks}
                              onChange={(e) => setQMaxMarks(e.target.value)}
                              className="w-full bg-white dark:bg-stone-850 border p-1 rounded text-center"
                            />
                          </div>
                        </div>

                        {/* If Multiple choice options are active */}
                        {qType === "multiple_choice" && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                              <label className="text-[9px] block text-stone-400 font-semibold mb-1">Options list (Separated by commas)</label>
                              <input
                                type="text"
                                value={qOptionsText}
                                onChange={(e) => setQOptionsText(e.target.value)}
                                placeholder="Option A, Option B, Option C, Option D"
                                className="w-full bg-white dark:bg-stone-850 border p-1.5 rounded"
                              />
                            </div>
                            <div>
                              <label className="text-[9px] block text-stone-400 font-semibold mb-1">Exact CORRECT option choice matches</label>
                              <input
                                type="text"
                                value={qCorrectAnswer}
                                onChange={(e) => setQCorrectAnswer(e.target.value)}
                                placeholder="Should be one of the options text"
                                className="w-full bg-white dark:bg-stone-850 border p-1.5 rounded"
                              />
                            </div>
                          </div>
                        )}

                        {qType === "short_answer" && (
                          <div>
                            <label className="text-[9px] block text-stone-400 font-semibold mb-1">Exact text answers matches for fuzzy marks evaluation</label>
                            <input
                              type="text"
                              value={qCorrectAnswer}
                              onChange={(e) => setQCorrectAnswer(e.target.value)}
                              placeholder="e.g. 5 or pythagoras"
                              className="w-full bg-white dark:bg-stone-850 border p-1.5 rounded"
                            />
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={handleAddQuestionToDraft}
                          className="w-full py-1 bg-[#1e293b] text-white rounded font-mono text-[10px] uppercase font-bold hover:bg-stone-850 transition cursor-pointer"
                        >
                          + Append drafted Question Card to Exam list
                        </button>

                        {/* List drafted questions list */}
                        {draftQuestions.length > 0 && (
                          <div className="space-y-1.5 pt-2 border-t border-dashed border-stone-200">
                            <span className="text-[9px] text-stone-450 block uppercase font-mono">DRAFTED QUESTIONS READY FOR FORMAL EXAM STATEMENT:</span>
                            {draftQuestions.map((dq, dIdx) => (
                              <div key={dIdx} className="p-2 bg-white dark:bg-stone-850 rounded border text-[10px] flex justify-between gap-2">
                                <span><strong>Q{dIdx+1} ({dq.type}):</strong> {dq.question_text}</span>
                                <span className="font-mono text-emerald-600">[{dq.max_marks} Marks]</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 bg-amber-900 border border-amber-950 hover:bg-amber-850 text-amber-200 hover:text-white rounded text-xs uppercase font-bold transition cursor-pointer flex justify-center items-center gap-1"
                      >
                        <BookmarkPlus className="w-4 h-4" />
                        <span>Publish compiled Assessment / NSC Mock Exam</span>
                      </button>
                    </form>
                  </div>

                  {/* List active assessments */}
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-serif font-bold text-stone-500">Scheduled Exams & Quizzes active in system:</h3>
                    {assessmentsList.filter(a => a.classroom_id === activeClassroom.id).length === 0 ? (
                      <p className="text-xs text-stone-400 italic">No formal exams / assessments published in this classroom folders yet.</p>
                    ) : (
                      assessmentsList
                        .filter(a => a.classroom_id === activeClassroom.id)
                        .map((ass) => (
                          <div key={ass.id} className="p-3 bg-stone-50 border rounded-xl flex items-center justify-between text-xs font-serif font-bold text-stone-800">
                            <div>
                              <span className="text-[9.5px] font-mono bg-amber-900/10 text-amber-80 * block uppercase rounded w-fit px-1.5 py-0.5 font-black mb-1">
                                {ass.is_mock_exam ? "🏆 Timed Mock Exam" : "Quiz Assessment"}
                              </span>
                              <h4 className="font-serif font-black text-stone-905">{ass.title}</h4>
                              <p className="text-[10px] text-stone-400 font-sans mt-0.5 mt-1">Gated Window: {ass.open_time} - {ass.close_time} • Duration: {ass.timer_minutes} mins</p>
                            </div>
                            <span className="text-[10px] shrink-0 font-mono bg-stone-200 p-2.5 rounded text-stone-600 block leading-non">
                              Questions: {questionsList.filter(q => q.assessment_id === ass.id).length}
                            </span>
                          </div>
                        ))
                    )}
                  </div>
                </div>
              )}

              {/* ----------------- SUBTAB 4: MARKING HUBS ----------------- */}
              {activeSubTab === "marking" && (
                <div className="space-y-4 animate-fade-in">
                  <h3 className="text-xs font-serif font-bold text-stone-500">
                    Student Writable chalkboard sketch uploads (Grade assignments)
                  </h3>

                  {submissions.filter((s) => assignments.some((a) => a.id === s.assignment_id && a.classroom_id === activeClassroom.id)).length === 0 ? (
                    <p className="text-xs text-stone-400 italic">No slate handwriting work submissions received from students yet.</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {submissions
                        .filter((s) => assignments.some((a) => a.id === s.assignment_id && a.classroom_id === activeClassroom.id))
                        .map((sub) => (
                          <div
                            key={sub.id}
                            id={`student-submission-item-${sub.id}`}
                            onClick={() => {
                              setSelectedSubmission(sub);
                              setGradeScore(sub.score ? String(sub.score) : "85");
                              setGradeFeedback(sub.feedback || "");
                            }}
                            className={`p-3 border rounded-xl text-left transition cursor-pointer flex flex-col justify-between ${
                              selectedSubmission?.id === sub.id
                                ? "border-amber-600 bg-stone-100 dark:bg-stone-850"
                                : "border-stone-150 bg-stone-50/50 dark:bg-stone-900 hover:bg-stone-100 dark:hover:bg-stone-800"
                            }`}
                          >
                            <div className="space-y-1">
                              <span className="text-[8px] font-mono bg-amber-500/10 text-amber-900 dark:text-amber-400 py-0.5 px-2 rounded-full font-bold">
                                {sub.assignment_title || "Lesson Assigment"}
                              </span>
                              <h4 className="text-xs font-serif font-black text-stone-900 dark:text-white mt-1">
                                {sub.learner_name}
                              </h4>
                              <p className="text-[10px] text-stone-400">
                                Submitted: {new Date(sub.submitted_at).toLocaleDateString()}
                              </p>
                            </div>

                            <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-dashed border-stone-200 dark:border-stone-800">
                              <span className="text-[10px] text-stone-400 font-mono capitalize">
                                Status: {sub.status}
                              </span>
                              {sub.status === "graded" && (
                                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                                  Score: {sub.score} Marks
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                    </div>
                  )}

                  {/* Real Canvas Inspection overlay */}
                  {selectedSubmission && (
                    <div className="mt-6 border border-stone-200 dark:border-stone-800 rounded-xl p-4 bg-stone-50 dark:bg-stone-950 space-y-4">
                      <div className="flex justify-between items-center bg-stone-100 dark:bg-stone-900 p-2.5 rounded-lg border">
                        <div>
                          <span className="text-[10px] text-stone-450 block font-mono">INSPECTING CHALKBOARD DIGITAL SKETCH:</span>
                          <span className="text-xs font-serif font-black">{selectedSubmission.learner_name}</span>
                        </div>
                        <button
                          id="submission-inspector-close"
                          onClick={() => setSelectedSubmission(null)}
                          className="text-stone-400 hover:text-stone-600 text-xs font-bold cursor-pointer"
                        >
                          Cancel Inspection
                        </button>
                      </div>

                      {/* Display Slate Drawn image */}
                      <div className="border-[8px] border-amber-950 rounded-lg shadow bg-[#1e293b] p-1 select-none overflow-hidden h-[240px] flex items-center justify-center">
                        {selectedSubmission.drawing_base64 && selectedSubmission.drawing_base64.startsWith("data:image/") ? (
                          <img
                            id="inspected-slate-image"
                            src={selectedSubmission.drawing_base64}
                            alt="Pupil drawing work"
                            className="max-h-full rounded"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="p-3 bg-stone-900/40 rounded border border-dashed border-stone-800">
                            <span className="text-xs text-stone-400 font-mono italic block text-center leading-relaxed">No chalk drawing base64 attachment exists. (Text Workbook response submitted!)</span>
                            <p className="text-[10.5px] font-sans text-stone-300 bg-stone-950 p-2 rounded mt-2 max-h-[80px] overflow-y-auto">{selectedSubmission.content}</p>
                          </div>
                        )}
                      </div>

                      {/* Grade grading form */}
                      <form id="submission-grading-form" onSubmit={handleSubmitGradeChanges} className="space-y-4 bg-white dark:bg-stone-900 p-4 rounded-xl border">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end text-xs text-stone-700 dark:text-stone-300">
                          <div>
                            <label className="text-[10px] font-bold text-stone-400 block mb-1">Issue Marks</label>
                            <input
                              id="grading-score-input"
                              type="number"
                              required
                              value={gradeScore}
                              onChange={(e) => setGradeScore(e.target.value)}
                              className="w-full p-2 bg-stone-50 dark:bg-stone-850 border border-stone-200 rounded text-center focus:outline-none"
                            />
                          </div>
                          
                          <div className="md:col-span-3">
                            <label className="text-[10px] font-bold text-stone-400 block mb-1">Academic Pedagogical Feedback Note</label>
                            <input
                              id="grading-feedback-input"
                              type="text"
                              required
                              value={gradeFeedback}
                              onChange={(e) => setGradeFeedback(e.target.value)}
                              placeholder="Fantastic slate work. Ensure you draw clean axes when plotting formulas."
                              className="w-full p-2 bg-stone-50 dark:bg-stone-850 border border-stone-200 rounded focus:outline-none"
                            />
                          </div>
                        </div>

                        <button
                          id="grading-submit-btn"
                          type="submit"
                          className="w-full py-2 bg-amber-900 border border-amber-950 hover:bg-amber-800 text-amber-200 font-bold rounded text-xs tracking-wide uppercase transition cursor-pointer"
                        >
                          Submit Grades & Synch Marks
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              )}

              {/* ----------------- SUBTAB 5: ENROLLED PUPILS LIST ----------------- */}
              {activeSubTab === "learners" && (
                <div className="space-y-4 animate-fade-in text-stone-700 dark:text-stone-300">
                  <div className="flex justify-between items-center border-b pb-2">
                    <h3 className="text-xs font-serif font-black text-stone-500 uppercase">
                      Class Learner Directory Roster
                    </h3>
                    <span className="text-[9.5px] font-mono bg-[#1e293b] text-white py-0.5 px-2 rounded font-bold">
                      Class size: {learnersList.length} Pupils
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {learnersList.length === 0 ? (
                      <p className="text-xs text-stone-400 italic">No pupils associated with this class. Send invite code MATH9A / SCI8C to register.</p>
                    ) : (
                      learnersList.map((pupil) => (
                        <div key={pupil.id} className="p-3 bg-stone-50 dark:bg-stone-900 border rounded-xl flex flex-wrap gap-4 items-center justify-between text-xs">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-amber-900/10 text-amber-900 text-sm font-serif font-black flex items-center justify-center">
                              {pupil.name[0]}
                            </div>
                            <div>
                              <h4 className="font-serif font-black text-stone-850 dark:text-stone-150 leading-none">{pupil.name}</h4>
                              <p className="text-[9.5px] text-stone-450 mt-1 font-mono">{pupil.student_number || "PUPIL-SLATE"} • {pupil.email}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 font-mono text-[10px] text-stone-400">
                            <span className="bg-yellow-500/10 text-yellow-800 dark:text-yellow-400 px-2 py-1 rounded font-bold">⭐ {pupil.stars || 8} Stars</span>
                            <span className="bg-[#38bdf8]/10 text-sky-850 dark:text-sky-300 px-2 py-1 rounded font-bold">🔥 {pupil.active_streak || 3} Streak</span>
                            <span className="bg-stone-200 dark:bg-stone-800 text-stone-600 px-2.5 py-1 rounded">📚 {pupil.completed_tasks || 5} Comp.</span>
                            <button
                              id={`teacher-view-passport-${pupil.id}`}
                              onClick={() => setSelectedPassportPupilId(pupil.id)}
                              className="px-2.5 py-1 bg-amber-900 border border-amber-950 hover:bg-amber-800 text-amber-100 font-sans font-black uppercase rounded text-[9.5px] tracking-wide transition cursor-pointer"
                            >
                              Award & Passport
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* ----------------- SUBTAB 6: CLASS PERFORMANCE & LOG TELEMETRY (ANALYTICS) ----------------- */}
              {activeSubTab === "analytics" && (
                <div className="space-y-6 animate-fade-in text-stone-700 dark:text-stone-300">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="p-3 rounded-xl border bg-stone-50 dark:bg-stone-950/40 text-center">
                      <span className="text-[9.5px] font-mono text-stone-400 block uppercase">Class Enrollment</span>
                      <span className="text-xl font-bold block mt-1 text-slate-800 dark:text-white font-mono">{analytics ? analytics.students_count : learnersList.length}</span>
                    </div>

                    <div className="p-3 rounded-xl border bg-stone-50 dark:bg-stone-950/40 text-center">
                      <span className="text-[9.5px] font-mono text-stone-400 block uppercase">Exam Average</span>
                      <span className="text-xl font-bold block mt-1 text-teal-600 font-mono">{analytics ? analytics.avg_assignment_score_pct : "82"}%</span>
                    </div>

                    <div className="p-3 rounded-xl border bg-stone-50 dark:bg-stone-950/40 text-center">
                      <span className="text-[9.5px] font-mono text-stone-400 block uppercase">Hw completion rate</span>
                      <span className="text-xl font-bold block mt-1 text-amber-600 font-mono">{analytics ? analytics.homework_completion_rate : "80"}%</span>
                    </div>

                    <div className="p-3 rounded-xl border bg-stone-50 dark:bg-stone-950/40 text-center">
                      <span className="text-[9.5px] font-mono text-stone-400 block uppercase">Proctor Flags Alert</span>
                      <span className="text-xl font-bold block mt-1 text-red-650 text-red-500 font-mono">{analytics ? analytics.proctor_alerts_count : "3"} triggers</span>
                    </div>
                  </div>

                  {/* Proctor flags list details */}
                  <div className="border border-stone-250 dark:border-stone-850 p-4 rounded-xl bg-red-50/15 dark:bg-red-950/5 text-xs text-stone-800 dark:text-stone-300 space-y-3">
                    <span className="text-[10px] text-red-700 dark:text-red-405 font-bold font-mono tracking-wider flex items-center gap-1">
                      <AlertTriangle className="w-4 h-4 animate-bounce text-red-500" />
                      <span>SECURE MONITOR EXAM FLAG TELEMETRY (BROWSER TAB TRIGGERS)</span>
                    </span>

                    <div className="space-y-2">
                      {analytics?.proctor_alerts && analytics.proctor_alerts.length > 0 ? (
                        analytics.proctor_alerts.map((al: any, idx: number) => (
                          <div key={idx} className="p-2.5 rounded bg-white dark:bg-stone-900 border border-red-200/50 dark:border-red-900/30 flex justify-between gap-4 font-mono text-[10px]">
                            <div>
                              <strong className="text-red-500">{al.student_name}</strong> index lost tab visibility on focus timer!
                              <div className="text-[9px] text-stone-400 mt-0.5">Task: {al.homework_title} | Alerts: "{al.alerts[0] || "Viewport focus switch"}"</div>
                            </div>
                            <span className="bg-red-400/10 text-red-650 text-red-400 font-black p-1 px-2.5 rounded block h-fit text-[11px] font-bold">
                              {al.warnings_count} Failures
                            </span>
                          </div>
                        ))
                      ) : (
                        <p className="text-[10px] font-mono text-stone-400 italic">No proctor tab warnings registered. Pupils are within safe browsers limits.</p>
                      )}
                    </div>
                  </div>

                  {/* Performance Chart Grade Distribution */}
                  <div className="bg-stone-50 dark:bg-stone-950/60 p-4 rounded-xl border border-stone-200 dark:border-stone-800 text-xs">
                    <h4 className="font-serif font-black underline mb-3 text-stone-500">Assignment Grade Marks Histogram Distribution:</h4>
                    
                    <div className="flex justify-around items-end h-[110px] pt-4 px-6 border-b border-stone-200 dark:border-stone-800">
                      {analytics ? Object.entries(analytics.grades_distribution).map(([gradeLetter, value]: any) => {
                        const hFactor = Math.min(100, Math.max(10, value * 30));
                        return (
                          <div key={gradeLetter} className="flex flex-col items-center gap-2 w-12 text-center group cursor-pointer select-none">
                            <span className="text-[10px] font-mono font-bold text-stone-400">{value} Pupils</span>
                            <div 
                              style={{ height: `${hFactor}px` }} 
                              className="w-8 rounded-t bg-amber-900 hover:bg-amber-800 transition-all shadow border border-amber-950 flex items-center justify-center font-mono font-semibold text-white text-[9px]"
                            />
                            <span className="font-mono text-xs text-stone-900 dark:text-white font-extrabold pb-1">{gradeLetter}</span>
                          </div>
                        );
                      }) : (
                        <p className="m-auto text-xs italic text-stone-400">Loading charts...</p>
                      )}
                    </div>
                  </div>

                  {/* Live Student analytics score card roster */}
                  <div className="space-y-2">
                    <h4 className="font-serif font-black text-stone-500">Pupils performance score logs:</h4>
                    <div className="bg-white dark:bg-stone-900 rounded-xl border overflow-hidden">
                      <div className="grid grid-cols-4 bg-stone-100 dark:bg-stone-850 p-2.5 text-[10px] uppercase font-mono border-b">
                        <span>Name</span>
                        <span className="text-center">Homework complete</span>
                        <span className="text-center">Active streak</span>
                        <span className="text-center">Grade avg</span>
                      </div>

                      <div className="divide-y text-xs">
                        {analytics?.students_roster?.map((st: any) => (
                          <div key={st.id} className="grid grid-cols-4 p-2.5 items-center">
                            <span className="font-serif font-black">{st.name}</span>
                            <span className="text-center font-mono text-amber-700 dark:text-amber-400 font-bold">{st.completed_hw} / {st.total_hw} tasks</span>
                            <span className="text-center font-mono">🔥 {st.streak} Days</span>
                            <span className="text-center font-mono text-teal-600 font-bold">{st.graded_assignments_avg !== null ? `${st.graded_assignments_avg}%` : "No submissions"}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ----------------- SUBTAB 7: SCHOLAR COMMUNICATIONS HUB ----------------- */}
              {activeSubTab === "scholar" && (
                <div className="space-y-4 animate-fade-in">
                  <Scholar currentUser={user} />
                </div>
              )}

              {/* ----------------- SUBTAB 8: SLATE LEARNING INTELLIGENCE AI ENGINE ----------------- */}
              {activeSubTab === "intelligence" && (
                <div className="space-y-6 animate-fade-in bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-stone-200 dark:border-stone-800 pb-4 mb-4">
                    <div>
                      <h3 className="text-md font-serif font-black text-stone-950 dark:text-white uppercase text-amber-900">Educator Intelligence Analytics Desk</h3>
                      <p className="text-[10.5px] text-stone-400">Review learning speeds and AI diagnostics for any student in {activeClassroom.name}.</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-stone-405 font-bold">Select Pupil:</span>
                      <select
                        value={intelligenceSelectedPupilId}
                        onChange={(e) => setIntelligenceSelectedPupilId(e.target.value)}
                        className="bg-white dark:bg-stone-950 border border-stone-300 dark:border-stone-850 px-3 py-1.5 rounded-xl text-xs font-serif font-bold text-stone-800 focus:outline-none cursor-pointer"
                      >
                        <option value="">-- Choose student --</option>
                        {learnersList.map((learner) => (
                          <option key={learner.id} value={learner.id}>{learner.name} (Grade 9)</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {intelligenceSelectedPupilId ? (
                    <IntelligenceEngine 
                      currentUser={user} 
                      targetLearnerId={intelligenceSelectedPupilId} 
                      targetLearnerName={learnersList.find(l => l.id === intelligenceSelectedPupilId)?.name}
                    />
                  ) : (
                    <div className="p-10 text-center bg-white dark:bg-stone-950 rounded-2xl border border-dashed text-xs text-stone-400 font-serif">
                      Please select an enrolled pupil from the class list dropdown menu to load cognitive dashboards and CAPS progression charts.
                    </div>
                  )}
                </div>
              )}

            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-center items-center text-center p-8 bg-white dark:bg-stone-900 border rounded-xl">
              <span className="text-sm text-stone-400 font-serif">Setup or Select a class folder using the sidebar directory to begin educational synchronisation.</span>
            </div>
          )}
        </main>

        {/* Dynamic AI Lesson Generator (Right Column) */}
        <aside className="lg:col-span-3">
          <div className="sticky top-4 h-full flex flex-col">
            <AIPanel 
              mode="teacher" 
              subject={activeClassroom ? activeClassroom.name.toLowerCase().includes("math") ? "Mathematics" : "Natural Sciences" : "General"}
              grade={activeClassroom ? activeClassroom.grade : "Grade 9"} 
              teacherActionPlan={(doc) => {
                // If educator wants to auto-fill the homework title or instructions
                setHwTitle(`CAPS Homework Unit: ${activeClassroom ? activeClassroom.name : "Syllabus Plan"}`);
                setHwDesc(`AI Generated Homework Outline:\n${doc.substring(0, 240)}...`);
                setActiveSubTab("homework");
              }}
            />
          </div>
        </aside>

      </div>

      {/* CAPS Learning Passport Overlay Dialog for Educators */}
      {selectedPassportPupilId && (
        <div id="teacher-passport-overlay" className="fixed inset-0 z-50 bg-stone-950/85 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-stone-900 border-4 border-amber-950 rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl relative">
            <button 
              id="teacher-close-passport-btn"
              onClick={() => setSelectedPassportPupilId(null)}
              className="absolute top-4 right-4 p-2 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-750 text-stone-500 hover:text-stone-850 rounded-xl cursor-pointer transition z-50"
            >
              Close Ledger
            </button>

            <div className="flex border-b border-stone-200 dark:border-stone-800 pb-3 mb-5 items-center gap-3">
              <div className="p-2.5 bg-amber-500/10 text-amber-700 dark:text-amber-400 rounded-xl">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
                </svg>
              </div>
              <div>
                <h3 className="text-md font-serif font-black text-stone-950 dark:text-white">CAPS Student Learning Passport & Milestones</h3>
                <p className="text-[10px] text-stone-400 font-mono">
                  You are evaluating and endorsing long-term academic records for learner: <strong>{learnersList.find(l => l.id === selectedPassportPupilId)?.name || 'Lerato'}</strong>
                </p>
              </div>
            </div>

            <LearningPassport learnerId={selectedPassportPupilId} currentUser={user} />
          </div>
        </div>
      )}

    </div>
  );
}

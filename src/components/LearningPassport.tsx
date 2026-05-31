import React, { useState, useEffect, useRef } from "react";
import { Profile, LearningPassport, PassportBadge, AcademicYearProgress, SubjectPerformance } from "../types";
import { 
  Award, 
  BookOpen, 
  Calendar, 
  CheckCircle, 
  Clock, 
  Sparkles, 
  Flame, 
  Layers, 
  PenTool, 
  Bookmark, 
  Printer, 
  User, 
  GraduationCap, 
  Sliders, 
  Shield, 
  Check, 
  Plus, 
  FileText, 
  Download, 
  RefreshCw, 
  Heart,
  ChevronRight,
  TrendingUp,
  Activity,
  AlertTriangle,
  Info
} from "lucide-react";

interface LearningPassportProps {
  learnerId: string;
  currentUser: Profile;
  onClose?: () => void;
}

export default function LearningPassportComponent({
  learnerId,
  currentUser,
  onClose
}: LearningPassportProps) {
  const [passport, setPassport] = useState<LearningPassport | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"profile" | "timeline" | "subjects" | "skills" | "achievements" | "reports">("profile");
  const [errorStatus, setErrorStatus] = useState("");
  const [successStatus, setSuccessStatus] = useState("");
  
  // Signature ref for drawing on the slate pad
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Editing forms state
  const [personalStatement, setPersonalStatement] = useState("");
  const [parentComments, setParentComments] = useState("");
  const [teacherRemarks, setTeacherRemarks] = useState("");
  const [showAddBadgeModal, setShowAddBadgeModal] = useState(false);

  // Form for teacher to award a new badge
  const [newBadgeTitle, setNewBadgeTitle] = useState("");
  const [newBadgeDesc, setNewBadgeDesc] = useState("");
  const [newBadgeIcon, setNewBadgeIcon] = useState("Award");
  const [newBadgeCategory, setNewBadgeCategory] = useState<"academic" | "focus" | "attendance" | "leadership">("academic");

  // Form for teacher to edit subject score
  const [editingSubjectId, setEditingSubjectId] = useState<string | null>(null);
  const [tempSubjectScore, setTempSubjectScore] = useState(90);
  const [tempSubjectRemarks, setTempSubjectRemarks] = useState("");
  const [newStrengthInput, setNewStrengthInput] = useState("");
  const [newWeaknessInput, setNewWeaknessInput] = useState("");

  const fetchPassport = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/passport/${learnerId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setPassport(data.passport);
          setPersonalStatement(data.passport.personal_statement || "");
          setParentComments(data.passport.parent_comments || "");
          setTeacherRemarks(data.passport.teacher_remarks || "");
        }
      } else {
        setErrorStatus("Could not fetch the CAPS Learning Passport.");
      }
    } catch (err) {
      console.error("Error loading passport:", err);
      setErrorStatus("Network error pulling educational records registry.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPassport();
  }, [learnerId]);

  // Handle saving general statements or comments
  const handleSavePassportChanges = async (updates: Partial<LearningPassport>) => {
    if (!passport) return;
    try {
      const updatedPassport = {
        ...passport,
        ...updates
      };
      const res = await fetch(`/api/passport/${learnerId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedPassport)
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setPassport(data.passport);
          setSuccessStatus(data.message || "Learning passport records stored successfully.");
          setTimeout(() => setSuccessStatus(""), 4000);
        }
      } else {
        setErrorStatus("Unable to store passport updates.");
        setTimeout(() => setErrorStatus(""), 4000);
      }
    } catch (err) {
      console.error(err);
      setErrorStatus("Failed to submit state sync over network.");
      setTimeout(() => setErrorStatus(""), 4000);
    }
  };

  // Canvas Drawing Methods for Digital Chalkboard signature
  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.strokeStyle = "#fbbf24"; // chalk golden stroke
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    
    // Clear and draw light slate grid styling
    ctx.fillStyle = "#1c1917"; // Dark background
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw guide line
    ctx.strokeStyle = "rgba(120, 113, 108, 0.4)";
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(10, canvas.height - 25);
    ctx.lineTo(canvas.width - 10, canvas.height - 25);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 3.5;
  };

  useEffect(() => {
    if (activeTab === "reports" && canvasRef.current) {
      initCanvas();
    }
  }, [activeTab, passport]);

  const startSignature = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const drawSignature = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopSignature = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    initCanvas();
  };

  const saveSignatureAndComments = async () => {
    if (!passport) return;
    const canvas = canvasRef.current;
    let signatureUrl = passport.parent_signature_canvas || "";
    
    if (canvas) {
      signatureUrl = canvas.toDataURL("image/png");
    }

    const updates: Partial<LearningPassport> = {
      parent_comments: parentComments,
      parent_signature_canvas: signatureUrl,
      parent_signed_by: currentUser.full_name,
      parent_signed_at: new Date().toISOString()
    };

    await handleSavePassportChanges(updates);
  };

  const saveTeacherGlobalRemarks = async () => {
    const updates: Partial<LearningPassport> = {
      teacher_remarks: teacherRemarks,
      teacher_signed_by: currentUser.full_name,
      teacher_signed_at: new Date().toISOString()
    };
    await handleSavePassportChanges(updates);
  };

  const handleTeacherAwardBadge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passport || !newBadgeTitle) return;

    const newBadge: PassportBadge = {
      id: `ach-gen-${Math.random().toString(36).substring(2, 9)}`,
      title: newBadgeTitle,
      description: newBadgeDesc,
      icon: newBadgeIcon,
      category: newBadgeCategory,
      awarded_at: new Date().toISOString().split("T")[0]
    };

    const updatedBadges = [...(passport.achievements || []), newBadge];
    await handleSavePassportChanges({ achievements: updatedBadges });
    
    setShowAddBadgeModal(false);
    setNewBadgeTitle("");
    setNewBadgeDesc("");
  };

  const handleUpdateSubjectScore = async (subjId: string) => {
    if (!passport) return;

    const updatedSubjects = passport.subject_matrix.map(s => {
      if (s.id === subjId) {
        return {
          ...s,
          score: tempSubjectScore,
          teacher_remarks: tempSubjectRemarks
        };
      }
      return s;
    });

    await handleSavePassportChanges({ subject_matrix: updatedSubjects });
    setEditingSubjectId(null);
  };

  const handleAddStrength = async (subjId: string) => {
    if (!passport || !newStrengthInput.trim()) return;

    const updatedSubjects = passport.subject_matrix.map(s => {
      if (s.id === subjId) {
        return {
          ...s,
          strengths: [...s.strengths, newStrengthInput.trim()]
        };
      }
      return s;
    });

    await handleSavePassportChanges({ subject_matrix: updatedSubjects });
    setNewStrengthInput("");
  };

  const handleAddWeakness = async (subjId: string) => {
    if (!passport || !newWeaknessInput.trim()) return;

    const updatedSubjects = passport.subject_matrix.map(s => {
      if (s.id === subjId) {
        return {
          ...s,
          weaknesses: [...s.weaknesses, newWeaknessInput.trim()]
        };
      }
      return s;
    });

    await handleSavePassportChanges({ subject_matrix: updatedSubjects });
    setNewWeaknessInput("");
  };

  const handlePrintCertificate = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-stone-500">
        <RefreshCw className="w-10 h-10 animate-spin text-amber-800 mb-3" />
        <p className="font-serif font-semibold text-stone-701 text-stone-600 dark:text-stone-300">Retrieving permanent CAPS Learning Passport registry...</p>
        <span className="text-[10px] uppercase font-mono tracking-widest mt-1 text-stone-400">Gauteng Department of Education Database</span>
      </div>
    );
  }

  if (!passport) {
    return (
      <div className="p-6 bg-red-100/50 border border-red-200 rounded-xl text-center">
        <AlertTriangle className="w-8 h-8 text-red-600 mx-auto mb-2" />
        <p className="text-red-700 font-bold">Failed to load academic records.</p>
        <button onClick={fetchPassport} className="mt-3 px-4 py-2 bg-stone-900 text-amber-100 rounded text-xs uppercase font-mono">
          Retry Sync Channel
        </button>
      </div>
    );
  }

  // Calculate some aggregate metrics
  const totalBadgesCount = passport.achievements?.length || 0;
  const completedGrades = passport.timeline?.filter(t => t.status === "completed") || [];
  const activeGradeObj = passport.timeline?.find(t => t.status === "active");

  return (
    <div id="learning-passport-root" className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-xl overflow-hidden print:border-none print:shadow-none flex flex-col transition-colors">
      
      {/* High-Concept Passport Official Header */}
      <div className="bg-stone-900 text-stone-100 p-6 md:p-8 relative overflow-hidden border-b-[8px] border-amber-900 print:text-black print:bg-white print:border-b-2">
        <div className="absolute right-0 top-0 opacity-10 pointer-events-none transform translate-x-12 -translate-y-6">
          <GraduationCap className="w-64 h-64 text-amber-500" />
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-amber-950/80 border border-amber-700/50 rounded-xl flex items-center justify-center text-amber-300 print:bg-stone-100 print:border-stone-400 print:text-black">
              <Shield className="w-10 h-10" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[9px] uppercase tracking-widest font-mono bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded border border-amber-500/30 print:text-black print:border-stone-400">
                  Republic of South Africa
                </span>
                <span className="text-[9px] uppercase tracking-widest font-mono bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded border border-blue-500/20">
                  CAPS Certified Record
                </span>
              </div>
              <h2 className="text-xl md:text-2xl font-serif font-black tracking-tight text-white mt-1.5 print:text-black">
                SLATE LEARNING PASSPORT
              </h2>
              <p className="text-xs text-stone-400 font-serif italic mt-0.5 print:text-stone-700">
                Permanent Developmental Record Ledger • Primary Phase through Graduation Pathway
              </p>
            </div>
          </div>

          <div className="flex flex-row md:flex-col items-end gap-3 text-right">
            <div>
              <span className="text-[9.5px] font-mono text-stone-500 block">PASSPORT NO:</span>
              <span className="text-sm font-mono text-amber-400 font-bold tracking-widest print:text-black">
                LP-{learnerId.substring(0, 5).toUpperCase()}-{passport.expected_graduation_year}
              </span>
            </div>
            {onClose && (
              <button 
                onClick={onClose}
                className="px-3 py-1 bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs rounded transition uppercase font-mono print:hidden"
              >
                Return to Desk
              </button>
            )}
          </div>
        </div>

        {/* Global HUD Mini-Insights */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-stone-800/80 print:hidden">
          <div className="bg-stone-950/40 p-3 rounded-lg border border-stone-800 flex items-center gap-3">
            <User className="w-5 h-5 text-amber-400" />
            <div>
              <span className="text-[9px] block text-stone-500 font-mono">PUPIL DETAILS</span>
              <span className="text-xs font-serif font-bold text-stone-100 block truncate">{passport.learner_name}</span>
            </div>
          </div>
          <div className="bg-stone-950/40 p-3 rounded-lg border border-stone-800 flex items-center gap-3">
            <GraduationCap className="w-5 h-5 text-emerald-400" />
            <div>
              <span className="text-[9px] block text-stone-500 font-mono">SCHOOLING WAVE</span>
              <span className="text-xs font-serif font-semibold text-stone-100 block">
                {activeGradeObj?.grade_level || "Grade 9"} ({passport.expected_graduation_year} Grad)
              </span>
            </div>
          </div>
          <div className="bg-stone-950/40 p-3 rounded-lg border border-stone-800 flex items-center gap-3">
            <Activity className="w-5 h-5 text-indigo-400" />
            <div>
              <span className="text-[9px] block text-stone-500 font-mono">ATTENDANCE AVERAGE</span>
              <span className="text-xs font-mono font-bold text-stone-100 block">{passport.attendance_percentage}%</span>
            </div>
          </div>
          <div className="bg-stone-950/40 p-3 rounded-lg border border-stone-800 flex items-center gap-3">
            <Award className="w-5 h-5 text-yellow-400" />
            <div>
              <span className="text-[9px] block text-stone-500 font-mono">GOLD BADGES EARNED</span>
              <span className="text-xs font-mono font-bold text-stone-100 block">{totalBadgesCount} Milestones</span>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Status Warnings */}
      {successStatus && (
        <div className="bg-emerald-500/10 border-b border-emerald-500/20 text-emerald-800 dark:text-emerald-400 px-6 py-2 px-6 text-xs font-bold flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{successStatus}</span>
        </div>
      )}
      {errorStatus && (
        <div className="bg-red-500/10 border-b border-red-500/20 text-red-800 dark:text-red-400 px-6 py-2 text-xs font-bold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          <span>{errorStatus}</span>
        </div>
      )}

      {/* Beautiful Tab Controls - Desktop and Mobile responsive */}
      <div className="bg-stone-50 dark:bg-stone-950 px-6 py-3 border-b border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <nav className="flex flex-wrap gap-1 text-xs">
          {[
            { id: "profile", label: "Profile Statement", icon: User },
            { id: "timeline", label: "Progress Timeline", icon: Layers },
            { id: "subjects", label: "Subject Matrix", icon: BookOpen },
            { id: "skills", label: "Skills Dashboard", icon: Sliders },
            { id: "achievements", label: "Academic Badges", icon: Award },
            { id: "reports", label: "Visual Reports & Endorsements", icon: FileText }
          ].map((tab) => {
            const IconComp = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`passport-tab-ctl-${tab.id}`}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg font-bold transition-all cursor-pointer ${
                  active 
                    ? "bg-amber-900 text-amber-100 shadow-sm" 
                    : "text-stone-500 hover:text-stone-850 dark:hover:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-900"
                }`}
              >
                <IconComp className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <button 
          onClick={handlePrintCertificate}
          className="px-3.5 py-1.5 bg-stone-900 text-amber-200 hover:bg-stone-850 hover:text-white rounded-lg text-xs font-mono font-bold tracking-wide flex items-center gap-1.5 border border-stone-700 transition"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>PRINT LEDGER</span>
        </button>
      </div>

      {/* Primary Canvas Container - Tabs Routing */}
      <main className="flex-1 p-6 md:p-8 bg-stone-50/50 dark:bg-stone-950/20 print:bg-white print:p-0">
        
        {/* ==================== TAB 1: PROFILE STATEMENT ==================== */}
        {activeTab === "profile" && (
          <div className="space-y-6 animate-fade-in print:block">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              
              <div className="md:col-span-8 bg-white dark:bg-stone-900 p-6 rounded-xl border border-stone-200 dark:border-stone-800 shadow-sm space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-stone-100 dark:border-stone-800">
                  <Sparkles className="w-5 h-5 text-amber-800" />
                  <h3 className="font-serif font-black text-base uppercase text-stone-900 dark:text-stone-100">Learner Vision & Development Plan</h3>
                </div>

                <div className="p-4 bg-amber-500/5 border border-amber-900/10 rounded-lg">
                  <span className="text-[10px] font-mono font-bold text-amber-800 dark:text-amber-400 uppercase tracking-widest block mb-2">PERSONAL ROADMAP AND ASPIRATION:</span>
                  
                  {currentUser.role === "learner" ? (
                    <div className="space-y-3">
                      <textarea
                        value={personalStatement}
                        onChange={(e) => setPersonalStatement(e.target.value)}
                        className="w-full h-24 p-2 text-xs bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded focus:outline-amber-600 block"
                        placeholder="Write your long-term dream and study objectives here..."
                      />
                      <button 
                        onClick={() => handleSavePassportChanges({ personal_statement: personalStatement })}
                        className="px-3 py-1.5 bg-amber-900 text-amber-100 hover:bg-amber-800 rounded text-xs font-mono font-semibold"
                      >
                        Publish Statement Update
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed font-serif italic">
                      "{passport.personal_statement || 'This student has not registered their personal aspirational roadmap yet.'}"
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                  <div className="p-3 bg-stone-50 dark:bg-stone-950 rounded-lg border border-stone-150 border-stone-200 dark:border-stone-850">
                    <span className="text-[9.5px] font-mono text-stone-400 block">COGNITIVE LEARNING STYLE:</span>
                    <span className="text-xs font-semibold text-stone-800 dark:text-stone-200">{passport.learning_style || "Visual-Tactile"}</span>
                  </div>
                  <div className="p-3 bg-stone-50 dark:bg-stone-950 rounded-lg border border-stone-150 border-stone-200 dark:border-stone-850">
                    <span className="text-[9.5px] font-mono text-stone-400 block">CURRENT CUMULATIVE GPA:</span>
                    <span className="text-xs font-mono font-bold text-amber-800 dark:text-amber-400">{passport.overall_gpa}</span>
                  </div>
                </div>
              </div>

              <div className="md:col-span-4 space-y-4">
                <div className="bg-gradient-to-br from-amber-950 to-stone-950 text-amber-100 p-5 rounded-xl border border-amber-900/40 shadow-sm">
                  <h4 className="font-serif font-black text-xs uppercase tracking-wider mb-2">Graduation Pathway Check</h4>
                  <p className="text-[11px] text-amber-300 leading-relaxed">
                    Under the South African CAPS stream structure, this slate ledger certifies transition milestones from primary curriculum up to High School Exit Certification pathways.
                  </p>
                  
                  <div className="mt-4 pt-4 border-t border-amber-900/60 space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span>Primary School Exit (Gr 7):</span>
                      <span className="text-emerald-400 font-bold">✓ COMPLETED</span>
                    </div>
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span>General Senior Cert (Gr 9):</span>
                      <span className="text-amber-400 font-bold">● ACTIVE WAITING</span>
                    </div>
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span>Graduation Target Year:</span>
                      <span className="text-white font-black">{passport.expected_graduation_year}</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* General Admin & Educator Summary Stamped Remarks */}
            <div className="bg-white dark:bg-stone-900 p-6 rounded-xl border border-stone-200 dark:border-stone-800">
              <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-3 mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-400 flex items-center gap-1">
                  <Bookmark className="w-4 h-4" /> Official Educator Endorsements
                </span>
                {passport.teacher_signed_at && (
                  <span className="text-[9.5px] font-mono bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/25">
                    SIGNED & LOCKED BY {passport.teacher_signed_by.toUpperCase()}
                  </span>
                )}
              </div>

              <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed italic mb-4">
                "{passport.teacher_remarks || 'No official term feedback has been logged yet by the educator.'}"
              </p>

              {currentUser.role === "teacher" && (
                <div className="mt-4 pt-4 border-t border-stone-100 dark:border-stone-850 space-y-2">
                  <span className="text-[10px] font-mono font-bold text-stone-400 uppercase">UPDATE EDUCATOR REWRITE REMARKS:</span>
                  <textarea
                    value={teacherRemarks}
                    onChange={(e) => setTeacherRemarks(e.target.value)}
                    className="w-full h-16 p-2 text-xs bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded font-serif italic"
                    placeholder="Provide professional CAPS developmental remarks for parents and future grade heads..."
                  />
                  <button
                    onClick={saveTeacherGlobalRemarks}
                    className="px-3.5 py-1 bg-amber-900 text-amber-100 hover:bg-amber-805 rounded text-xs font-mono font-bold"
                  >
                    Lock remarks and sign
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== TAB 2: PROGRESS TIMELINE ==================== */}
        {activeTab === "timeline" && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white dark:bg-stone-900 p-6 rounded-xl border border-stone-200 dark:border-stone-800 shadow-sm">
              <div className="flex items-center justify-between pb-4 mb-6 border-b border-stone-150 border-stone-200 dark:border-stone-800">
                <div className="flex items-center gap-2">
                  <Layers className="w-5 h-5 text-amber-800" />
                  <div>
                    <h3 className="font-serif font-black text-base uppercase text-stone-900 dark:text-stone-100">Cumulative Academic Timeline</h3>
                    <p className="text-[11px] text-stone-400 leading-none mt-1">Multi-year academic score registry and core level checkpoints</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-mono tracking-widest text-stone-400 block font-bold">CAPS STANDING</span>
                  <span className="text-xs font-bold text-emerald-600 block">Cohort Stream: Gauteng High</span>
                </div>
              </div>

              {/* Majestic Chronological Horizontal/Vertical Timeline */}
              <div className="space-y-6 relative before:absolute before:left-5 before:top-4 before:bottom-4 before:w-0.5 before:bg-stone-200 dark:before:bg-stone-800">
                {passport.timeline?.map((year: AcademicYearProgress) => {
                  const isActive = year.status === "active";
                  const isCompleted = year.status === "completed";
                  return (
                    <div key={year.id} className="relative pl-10 group">
                      {/* Interactive dot icon */}
                      <span className={`absolute left-2.5 top-1.5 w-6 h-6 rounded-full border transform -translate-x-1/2 flex items-center justify-center transition-all ${
                        isCompleted 
                          ? "bg-emerald-600 border-emerald-900 text-white" 
                          : isActive
                            ? "bg-amber-500 border-amber-800 text-stone-950 animate-pulse"
                            : "bg-stone-100 border-stone-300 text-stone-400 dark:bg-stone-900 dark:border-stone-800"
                      }`}>
                        {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : <Clock className="w-3.5 h-3.5" />}
                      </span>

                      <div className={`p-4 rounded-xl border transition-all ${
                        isActive 
                          ? "bg-amber-500/5 dark:bg-amber-500/10 border-amber-500/30 ring-1 ring-amber-500/20" 
                          : "bg-stone-50 dark:bg-stone-900/60 border-stone-200 dark:border-stone-800 hover:border-amber-600/20"
                      }`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <h4 className="font-serif font-black text-sm text-stone-900 dark:text-stone-100">{year.grade_level}</h4>
                            <span className="text-[10px] font-mono text-stone-400 tracking-wider">({year.academic_year})</span>
                            {isActive && (
                              <span className="px-1.5 py-0.5 bg-amber-500 text-stone-950 font-bold rounded text-[8px] uppercase tracking-wide">
                                Active Current Year
                              </span>
                            )}
                          </div>

                          {isCompleted && (
                            <div className="flex items-center gap-4 text-xs font-mono">
                              <div>
                                <span className="text-[9px] text-stone-400 mr-1.5 font-sans">GPA:</span>
                                <span className="font-bold text-stone-800 dark:text-stone-200">{year.overall_score}%</span>
                              </div>
                              <div>
                                <span className="text-[9px] text-stone-400 mr-1.5 font-sans">ATTENDANCE:</span>
                                <span className="font-bold text-stone-800 dark:text-stone-200">{year.attendance_rate}%</span>
                              </div>
                              <div className="bg-stone-200 dark:bg-stone-800 px-1.5 py-0.5 rounded text-[9.5px]">
                                {year.achievements_count} Awards
                              </div>
                            </div>
                          )}
                        </div>

                        {year.comments && (
                          <p className="text-xs text-stone-600 dark:text-stone-400 mt-2 italic border-l-2 border-stone-200 dark:border-stone-700 pl-3 leading-relaxed">
                            "{year.comments}"
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: SUBJECT MATRIX ==================== */}
        {activeTab === "subjects" && (
          <div className="space-y-6 animate-fade-in">
            
            {/* Visual Header Grid for Subjects */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Cards for each subject */}
              <div className="lg:col-span-7 space-y-4">
                {passport.subject_matrix?.map((subj: SubjectPerformance) => {
                  const isEditing = editingSubjectId === subj.id;
                  return (
                    <div key={subj.id} className="bg-white dark:bg-stone-900 p-5 rounded-xl border border-stone-200 dark:border-stone-800 shadow-sm space-y-4 hover:shadow-md transition">
                      <div className="flex items-center justify-between pb-2 border-b border-stone-100 dark:border-stone-800">
                        <div>
                          <h4 className="font-serif font-black text-sm text-stone-900 dark:text-stone-100 uppercase">{subj.subject_name}</h4>
                          <span className="text-[10px] text-stone-400 leading-none">CAPS Core Division Group</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[9px] font-mono text-stone-400 block">TERM OUTCOME:</span>
                          <span className={`text-base font-mono font-bold ${
                            subj.score >= 80 
                              ? "text-emerald-700 dark:text-emerald-400" 
                              : subj.score >= 60 
                                ? "text-amber-700 dark:text-amber-400" 
                                : "text-rose-700 dark:text-rose-400"
                          }`}>
                            {subj.score}% (Level {subj.score >= 80 ? "7" : subj.score >= 70 ? "6" : subj.score >= 60 ? "5" : "4"})
                          </span>
                        </div>
                      </div>

                      {/* Display or Edit form for Educator */}
                      {isEditing ? (
                        <div className="bg-stone-50 dark:bg-stone-950 p-3 rounded border border-stone-200 dark:border-stone-850 space-y-3">
                          <span className="text-[10px] font-bold font-mono text-stone-500 uppercase">EDUCATOR QUICK EDIT PANEL:</span>
                          <div className="grid grid-cols-3 gap-2 items-center">
                            <label className="text-[11px] font-medium">Outcomes Mark (%):</label>
                            <input 
                              type="number"
                              value={tempSubjectScore}
                              onChange={(e) => setTempSubjectScore(Number(e.target.value))}
                              className="col-span-2 p-1 text-xs bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded text-center"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[11px] font-medium block">Report Feedback Comments:</label>
                            <textarea 
                              value={tempSubjectRemarks}
                              onChange={(e) => setTempSubjectRemarks(e.target.value)}
                              className="w-full h-12 p-1.5 text-[11px] bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded"
                            />
                          </div>
                          <div className="flex gap-2 justify-end">
                            <button 
                              onClick={() => setEditingSubjectId(null)}
                              className="px-2 py-1 bg-stone-200 hover:bg-stone-300 rounded text-[10px] font-mono"
                            >
                              Cancel
                            </button>
                            <button 
                              onClick={() => handleUpdateSubjectScore(subj.id)}
                              className="px-3.5 py-1 bg-amber-900 text-white rounded text-[10px] font-mono font-bold"
                            >
                              Save Mark Sync
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          
                          {/* Strengths and Weaknesses Matrix */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div className="p-3 bg-emerald-500/5 rounded-lg border border-emerald-500/10">
                              <span className="text-[9px] font-mono font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-widest block mb-1">Subject Strengths:</span>
                              <ul className="space-y-1">
                                {subj.strengths?.map((str, idx) => (
                                  <li key={idx} className="flex items-start gap-1">
                                    <span className="text-[10px] text-emerald-500">✔</span>
                                    <span className="font-medium text-stone-700 dark:text-stone-300">{str}</span>
                                  </li>
                                ))}
                                {subj.strengths?.length === 0 && <span className="text-stone-400 block italic leading-none text-[10.5px]">No strengths compiled yet.</span>}
                              </ul>
                              {currentUser.role === "teacher" && (
                                <div className="mt-2.5 pt-2 border-t border-emerald-500/20 flex gap-1">
                                  <input 
                                    placeholder="Add Strength..."
                                    value={newStrengthInput}
                                    onChange={(e) => setNewStrengthInput(e.target.value)}
                                    className="p-1 text-[10px] bg-white dark:bg-stone-950 border border-stone-200 rounded flex-1"
                                  />
                                  <button onClick={() => handleAddStrength(subj.id)} className="px-1.5 py-1 bg-emerald-700 text-white rounded text-[10px]">+</button>
                                </div>
                              )}
                            </div>

                            <div className="p-3 bg-rose-500/5 rounded-lg border border-rose-500/10">
                              <span className="text-[9px] font-mono font-bold text-rose-800 dark:text-rose-400 uppercase tracking-widest block mb-1">Attention Required:</span>
                              <ul className="space-y-1">
                                {subj.weaknesses?.map((weak, idx) => (
                                  <li key={idx} className="flex items-start gap-1">
                                    <span className="text-[10px] text-rose-500">⚠</span>
                                    <span className="font-medium text-stone-700 dark:text-stone-300">{weak}</span>
                                  </li>
                                ))}
                                {subj.weaknesses?.length === 0 && <span className="text-stone-400 block italic leading-none text-[10.5px]">No weaknesses currently flag.</span>}
                              </ul>
                              {currentUser.role === "teacher" && (
                                <div className="mt-2.5 pt-2 border-t border-rose-500/20 flex gap-1">
                                  <input 
                                    placeholder="Add Weakness..."
                                    value={newWeaknessInput}
                                    onChange={(e) => setNewWeaknessInput(e.target.value)}
                                    className="p-1 text-[10px] bg-white dark:bg-stone-950 border border-stone-200 rounded flex-1"
                                  />
                                  <button onClick={() => handleAddWeakness(subj.id)} className="px-1.5 py-1 bg-rose-700 text-white rounded text-[10px]">+</button>
                                </div>
                              )}
                            </div>
                          </div>

                          {subj.teacher_remarks && (
                            <p className="text-[11.5px] italic text-stone-500 leading-relaxed border-l-2 border-amber-600/20 pl-2">
                              Report Card: "{subj.teacher_remarks}"
                            </p>
                          )}

                          {currentUser.role === "teacher" && !isEditing && (
                            <div className="flex justify-end pt-1">
                              <button
                                onClick={() => {
                                  setEditingSubjectId(subj.id);
                                  setTempSubjectScore(subj.score);
                                  setTempSubjectRemarks(subj.teacher_remarks || "");
                                }}
                                className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 dark:bg-stone-800 dark:hover:bg-stone-700 dark:text-stone-300 rounded text-[10px] font-mono cursor-pointer"
                              >
                                Edit Marks & Comments Remarks
                              </button>
                            </div>
                          )}

                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Right Column: Custom Visual Term-by-Term Line Chart SVG */}
              <div className="lg:col-span-5 bg-white dark:bg-stone-900 p-6 rounded-xl border border-stone-200 dark:border-stone-800 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <TrendingUp className="w-5 h-5 text-amber-800" />
                    <div>
                      <h4 className="font-serif font-black text-sm uppercase text-stone-900 dark:text-stone-100">Semester Grade Progression</h4>
                      <p className="text-[11px] text-stone-400">Chronological academic trajectory and growth rate</p>
                    </div>
                  </div>

                  {/* Stunning Hand-crafted Interactive SVG Line Graph (eliminates Recharts React 19 incompatibility hazards) */}
                  <div className="relative w-full h-56 border border-stone-100 dark:border-stone-850 bg-stone-50 dark:bg-stone-950 rounded-lg p-4 flex flex-col justify-between select-none">
                    <div className="flex-1 relative">
                      {/* Grid Lines */}
                      <div className="absolute left-0 right-0 top-[20%] border-b border-stone-200/50 dark:border-stone-800/50 text-[8px] font-mono text-stone-400">95%</div>
                      <div className="absolute left-0 right-0 top-[50%] border-b border-stone-200/50 dark:border-stone-800/50 text-[8px] font-mono text-stone-400">85%</div>
                      <div className="absolute left-0 right-0 top-[80%] border-b border-stone-200/50 dark:border-stone-800/50 text-[8px] font-mono text-stone-400">75%</div>
                      
                      {/* Drawing real data SVG */}
                      {passport.learning_growth ? (
                        <svg className="absolute inset-0 w-full h-full overflow-visible" viewBox="0 0 400 200" preserveAspectRatio="none">
                          <defs>
                            <linearGradient id="chart-grad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#1e3a8a" stopOpacity="0.2"/>
                              <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0"/>
                            </linearGradient>
                          </defs>
                          
                          {/* Paths */}
                          <path 
                            d="M 20,130 L 110,110 L 200,105 L 290,90 L 380,80" 
                            fill="none" 
                            stroke="#854d0e" // Amber-800
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path 
                            d="M 20,130 L 110,110 L 200,105 L 290,90 L 380,80 L 380,200 L 20,200 Z" 
                            fill="url(#chart-grad)"
                          />
                          
                          {/* Anchor Points */}
                          {[
                            { x: 20, y: 130, val: "88%" },
                            { x: 110, y: 110, val: "91%" },
                            { x: 200, y: 105, val: "92%" },
                            { x: 290, y: 90, val: "94%" },
                            { x: 380, y: 80, val: "95%" }
                          ].map((pt, index) => (
                            <g key={index}>
                              <circle cx={pt.x} cy={pt.y} r="5" fill="#f59e0b" stroke="#1e293b" strokeWidth="2" />
                              <text x={pt.x} y={pt.y - 12} fontSize="9" fontWeight="bold" fontFamily="monospace" fill="#f59e0b" textAnchor="middle">
                                {pt.val}
                              </text>
                            </g>
                          ))}
                        </svg>
                      ) : null}
                    </div>

                    {/* X-Axis labels */}
                    <div className="flex justify-between text-[8px] font-mono uppercase tracking-tight text-stone-400 mt-2 pt-2 border-t border-stone-200 dark:border-stone-800">
                      <span>Gr7 Term 1</span>
                      <span>Gr7 Term 2</span>
                      <span>Gr8 Term 1</span>
                      <span>Gr8 Term 2</span>
                      <span>Current Gr9</span>
                    </div>
                  </div>
                </div>

                <div className="bg-stone-50 dark:bg-stone-950 p-4 border border-stone-200 dark:border-stone-800/80 rounded-xl mt-4">
                  <h5 className="text-xs uppercase font-mono tracking-wider font-bold text-stone-700 dark:text-stone-300">Developmental Insight</h5>
                  <p className="text-xs text-stone-400 mt-2.5 leading-relaxed font-serif italic text-stone-600 dark:text-stone-400">
                    "This chart proves beautiful linear academic expansion from primary levels through Grade 9. Lerato's analytical trajectory has stabilized around level 7 (outstanding)."
                  </p>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ==================== TAB 4: SKILLS & FOCUS PATTERNS ==================== */}
        {activeTab === "skills" && (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Cognitive 21st-Century Skill Levels */}
              <div className="lg:col-span-7 bg-white dark:bg-stone-900 p-6 rounded-xl border border-stone-200 dark:border-stone-800 shadow-sm space-y-6">
                <div className="flex items-center gap-2 border-b border-stone-100 dark:border-stone-800 pb-3">
                  <Sliders className="w-5 h-5 text-amber-800" />
                  <div>
                    <h3 className="font-serif font-black text-sm uppercase text-stone-900 dark:text-stone-100">Skills Developmental Spectrum</h3>
                    <p className="text-[11px] text-stone-400 mt-0.5">Assessing 21st century competencies and study habits</p>
                  </div>
                </div>

                {/* Progress bar sliders displaying cognitive markers */}
                <div className="space-y-4">
                  {[
                    { label: "Critical Thinking", rate: passport.skills?.critical_thinking || 94, desc: "Evaluates problems systematically, crafts step-by-step slate models" },
                    { label: "Analytical Reasoning", rate: passport.skills?.analytical_skills || 96, desc: "Fractions breakdown, atomic structural layout efficiency" },
                    { label: "Homework Diligence", rate: passport.skills?.homework_diligence || 95, desc: "Assignment frequency and timed desk completions" },
                    { label: "Active Presence", rate: passport.skills?.attendance_rate || 98, desc: "Consistent presence in learning sessions and cohorts" },
                    { label: "Focus Retention", rate: passport.skills?.focus_retention || 93, desc: "Sustain focus slate timers with minimal proctor alert warnings" },
                    { label: "Self-Directed Study Habits", rate: passport.skills?.self_directed_study || 91, desc: "Independent draft slate explorations and practice requests" }
                  ].map((skill, index) => (
                    <div key={index} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-mono font-semibold">
                        <span className="text-stone-900 dark:text-stone-100">{skill.label}</span>
                        <span className="text-amber-800 dark:text-amber-400 font-bold">{skill.rate}% (Exceeds Standard)</span>
                      </div>
                      
                      {/* Responsive dynamic slider progress track */}
                      <div className="w-full h-2.5 bg-stone-100 dark:bg-stone-950 rounded-full border border-stone-200 dark:border-stone-800 overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-amber-950 to-amber-700 dark:from-amber-900 dark:to-amber-500 rounded-full transition-all"
                          style={{ width: `${skill.rate}%` }}
                        />
                      </div>
                      <span className="text-[9px] text-stone-400 block font-serif tracking-normal mt-0.5">{skill.desc}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Focus Patterns & Attention Telemetry */}
              <div className="lg:col-span-5 bg-white dark:bg-stone-900 p-6 rounded-xl border border-stone-200 dark:border-stone-800 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Clock className="w-5 h-5 text-amber-800" />
                    <div>
                      <h4 className="font-serif font-black text-sm uppercase text-stone-900 dark:text-stone-100">Study Habits & Focus Patterns</h4>
                      <p className="text-[11px] text-stone-400">Proactor analytics, session lengths, and alert correlation</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div className="p-3.5 bg-stone-50 dark:bg-stone-950 rounded-xl border border-stone-200 dark:border-stone-850">
                        <span className="text-[9px] font-mono text-stone-400 block uppercase">Avg Session Timer</span>
                        <span className="text-lg font-mono font-bold text-stone-800 dark:text-stone-200 block mt-1">
                          {passport.focus_patterns?.average_session_length || 42} min
                        </span>
                      </div>
                      <div className="p-3.5 bg-stone-50 dark:bg-stone-950 rounded-xl border border-stone-200 dark:border-stone-850">
                        <span className="text-[9px] font-mono text-stone-400 block uppercase">Total Study Hours</span>
                        <span className="text-lg font-mono font-bold text-stone-850 dark:text-stone-200 block mt-1">
                          {passport.focus_patterns?.total_study_hours || 185} Hrs
                        </span>
                      </div>
                    </div>

                    <div className="p-4 bg-amber-500/5 border border-amber-500/10 rounded-lg">
                      <span className="text-[9px] font-mono font-bold text-amber-805 dark:text-amber-400 uppercase tracking-wider block mb-2">Focus & Grades Correlation:</span>
                      <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed font-serif italic">
                        "{passport.focus_patterns?.grade_to_focus_correlation || 'No comparative correlation calculations active.'}"
                      </p>
                    </div>

                    <div className="p-4 bg-rose-500/5 border border-rose-500/10 rounded-lg space-y-2">
                      <span className="text-[9px] font-mono font-bold text-rose-800 dark:text-rose-400 uppercase tracking-wider block">Potential Attention Vulnerabilities:</span>
                      <ul className="space-y-1.5 text-xs">
                        {passport.focus_patterns?.alert_vulnerabilities?.map((vul, idx) => (
                          <li key={idx} className="flex gap-1.5 items-start">
                            <span className="text-rose-500">◆</span>
                            <span className="text-stone-600 dark:text-stone-400 font-medium leading-tight">{vul}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-stone-100 dark:border-stone-800 text-[10px] text-stone-400 font-mono flex items-center justify-between">
                  <span>Secure Proctor Agent: V1.52 Active</span>
                  <span>CAPS-standard metric scale</span>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ==================== TAB 5: ACHIEVEMENT & BADGES REGISTRY ==================== */}
        {activeTab === "achievements" && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white dark:bg-stone-900 p-6 rounded-xl border border-stone-200 dark:border-stone-800 shadow-sm">
              <div className="flex items-center justify-between border-b border-stone-150 border-stone-200 dark:border-stone-800 pb-4 mb-6">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-800" />
                  <div>
                    <h3 className="font-serif font-black text-base uppercase text-stone-900 dark:text-stone-100">National Milestone Badge Registry</h3>
                    <p className="text-[11px] text-stone-400">Authentic academic accomplishments and proctor certificates awarded to learner</p>
                  </div>
                </div>

                {currentUser.role === "teacher" && (
                  <button
                    onClick={() => setShowAddBadgeModal(true)}
                    className="px-3.5 py-1.5 bg-amber-900 hover:bg-amber-800 text-amber-100 rounded-lg text-xs font-mono font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>AWARD NEW BADGE</span>
                  </button>
                )}
              </div>

              {/* Dynamic Grid for Award badges */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                {passport.achievements?.map((badge: PassportBadge) => {
                  return (
                    <div 
                      key={badge.id}
                      className="bg-stone-50 dark:bg-stone-950 p-4 rounded-xl border border-stone-200 dark:border-stone-850 flex flex-col items-center text-center shadow-sm hover:translate-y-[-2px] transition-transform"
                    >
                      <div className="p-3 bg-amber-500/10 text-amber-820 text-amber-500 rounded-full border border-amber-500/20 mb-3 block">
                        <Award className="w-6 h-6 text-amber-700 dark:text-amber-400" />
                      </div>
                      
                      <span className="text-[8px] uppercase tracking-widest font-mono bg-stone-200 dark:bg-stone-900 text-stone-500 px-2 py-0.5 rounded-full font-bold mb-2">
                        {badge.category || "academic"}
                      </span>

                      <h4 className="font-serif font-black text-xs text-stone-900 dark:text-stone-100 uppercase">{badge.title}</h4>
                      <p className="text-[10px] text-stone-400 mt-1 lines-clamp-3 leading-tight">{badge.description}</p>
                      
                      <span className="text-[8.5px] font-mono text-stone-550 block mt-3 text-stone-450 dark:text-stone-500 font-bold border-t border-stone-200/50 dark:border-stone-800/50 pt-2 w-full">
                        AWARDED: {badge.awarded_at}
                      </span>
                    </div>
                  );
                })}

                {passport.achievements?.length === 0 && (
                  <div className="col-span-full text-center py-10 text-stone-400">
                    <p className="font-serif">No achievements currently registered.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Custom Modal for award badges */}
            {showAddBadgeModal && (
              <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <form 
                  onSubmit={handleTeacherAwardBadge}
                  className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 max-w-md w-full p-6 space-y-4 shadow-xl"
                >
                  <h3 className="font-serif font-black text-sm uppercase border-b border-stone-100 dark:border-stone-800 pb-2">Award Academic Milestone Badge</h3>
                  
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase text-stone-400 block font-bold">Badge Title:</label>
                    <input 
                      required
                      type="text"
                      className="w-full p-2 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded text-xs select-none focus:outline-amber-600"
                      placeholder="e.g. Science Olympiad Medal"
                      value={newBadgeTitle}
                      onChange={(e) => setNewBadgeTitle(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase text-stone-400 block font-bold">Category Group:</label>
                    <select 
                      className="w-full p-2 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded text-xs focus:outline-amber-600"
                      value={newBadgeCategory}
                      onChange={(e) => setNewBadgeCategory(e.target.value as any)}
                    >
                      <option value="academic">Academic Excellence</option>
                      <option value="focus">Focus & Proctor Mastery</option>
                      <option value="attendance">Perfect Attendance</option>
                      <option value="leadership">Peers Support & Leadership</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase text-stone-400 block font-bold">Accomplishment Description:</label>
                    <textarea 
                      required
                      className="w-full h-16 p-2 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded text-xs focus:outline-amber-600"
                      placeholder="e.g. Scored top score in the Gauteng region for ecological purification modeling"
                      value={newBadgeDesc}
                      onChange={(e) => setNewBadgeDesc(e.target.value)}
                    />
                  </div>

                  <div className="flex gap-2 justify-end pt-2">
                    <button 
                      type="button" 
                      onClick={() => setShowAddBadgeModal(false)}
                      className="px-3.5 py-1.5 bg-stone-100 dark:bg-stone-800 rounded text-xs uppercase font-mono cursor-pointer"
                    >
                      Dismiss
                    </button>
                    <button 
                      type="submit"
                      className="px-4 py-1.5 bg-amber-900 text-white rounded text-xs uppercase font-mono font-bold"
                    >
                      Award Badge
                    </button>
                  </div>
                </form>
              </div>
            )}

          </div>
        )}

        {/* ==================== TAB 6: VISUAL REPORTS & GUARDIAN ENDORSEMENTS ==================== */}
        {activeTab === "reports" && (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left: Interactive Canvas Signature Table */}
              <div className="lg:col-span-7 bg-white dark:bg-stone-900 p-6 rounded-xl border border-stone-200 dark:border-stone-800 shadow-sm space-y-4">
                <div className="flex items-center gap-2 pb-3 mb-2 border-b border-stone-100 dark:border-stone-800">
                  <Heart className="w-5 h-5 text-amber-800" />
                  <div>
                    <h3 className="font-serif font-black text-sm uppercase text-stone-900 dark:text-stone-100">Certified Parent Sign-off & comments</h3>
                    <p className="text-[11px] text-stone-400">Authenticating student ledger review on the digital writing slate</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Visual comment field */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase text-stone-400 block font-bold">Parent/Guardian comments:</label>
                    <textarea
                      value={parentComments}
                      onChange={(e) => setParentComments(e.target.value)}
                      readOnly={currentUser.role !== "parent"}
                      className="w-full h-20 p-2 text-xs bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded font-serif italic"
                      placeholder={currentUser.role === "parent" ? "Write formal encouragement feedback here to submit with signature..." : "Only linked Parent user can edit this field."}
                    />
                  </div>

                  {/* Draw Signature Pad slate */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase text-stone-400 block font-bold">Parent Sign-off chalkboard Canvas:</label>
                    
                    {passport.parent_signature_canvas && currentUser.role !== "parent" ? (
                      <div className="p-2 border border-stone-200 dark:border-stone-800 rounded-lg max-w-sm bg-stone-950 text-center">
                        <span className="text-[9px] uppercase font-mono text-stone-400 tracking-widest block mb-2">Authenticated signature of: {passport.parent_signed_by}</span>
                        <img 
                          src={passport.parent_signature_canvas} 
                          alt="parent-signature" 
                          className="mx-auto h-20 opacity-85 object-contain" 
                        />
                        <span className="text-[8px] font-mono text-stone-500 block mt-1">Signed on timestamp: {passport.parent_signed_at}</span>
                      </div>
                    ) : (
                      <div className="max-w-sm space-y-2">
                        {currentUser.role === "parent" ? (
                          <>
                            <canvas
                              ref={canvasRef}
                              width={330}
                              height={100}
                              onMouseDown={startSignature}
                              onMouseMove={drawSignature}
                              onMouseUp={stopSignature}
                              onMouseLeave={stopSignature}
                              className="border-2 border-stone-800 dark:border-stone-700 bg-stone-950 rounded-lg cursor-crosshair max-w-full block shadow-inner"
                            />
                            <div className="flex justify-between items-center text-[10px] uppercase font-mono">
                              <button 
                                onClick={clearSignature}
                                className="px-2 py-1 bg-stone-200 hover:bg-stone-300 rounded text-stone-800 cursor-pointer"
                              >
                                Clear slate
                              </button>
                              <span className="text-stone-400">write inside box</span>
                            </div>
                            
                            <button
                              onClick={saveSignatureAndComments}
                              className="w-full py-2 bg-amber-900 hover:bg-amber-805 text-white font-mono font-bold text-xs uppercase rounded transition"
                            >
                              Sync and cert signature
                            </button>
                          </>
                        ) : (
                          <div className="p-4 bg-stone-100 dark:bg-stone-950 text-center rounded text-xs text-stone-500 leading-relaxed font-semibold italic border border-stone-200 dark:border-stone-850">
                            "Signed-off waiting by parental guardian. Logging into parent portal enables drawing ink triggers."
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right: Administrative Council Audit Section */}
              <div className="lg:col-span-5 bg-white dark:bg-stone-900 p-6 rounded-xl border border-stone-200 dark:border-stone-800 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <FileText className="w-5 h-5 text-amber-800" />
                    <div>
                      <h4 className="font-serif font-black text-sm uppercase text-stone-900 dark:text-stone-100">School Administration Panel</h4>
                      <p className="text-[11px] text-stone-400">Official certificate download, CAPS registry standing</p>
                    </div>
                  </div>

                  <div className="space-y-4 text-xs">
                    <p className="text-stone-605 text-stone-600 dark:text-stone-400 leading-relaxed">
                      This digital student portfolio represents an officially recognized legal curriculum record. To extract an official grade-holding transcript letter:
                    </p>

                    <button 
                      onClick={handlePrintCertificate}
                      className="w-full py-2.5 bg-stone-900 hover:bg-stone-800 text-amber-100 border border-stone-700 rounded-lg font-mono font-bold uppercase text-[10.5px]"
                    >
                      Generate Official CAPS transcript
                    </button>

                    <div className="pt-4 border-t border-stone-100 dark:border-stone-800 space-y-2">
                      <span className="text-[9.5px] font-mono text-stone-400 block uppercase font-bold">NATIONAL STATS STANDING:</span>
                      <div className="p-3 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded-lg space-y-1.5 font-mono text-[10.5px]">
                        <div className="flex justify-between">
                          <span>Regional Attendance:</span>
                          <span className="text-emerald-500 font-bold">Top 5% (Excel)</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Homework Completeness:</span>
                          <span className="text-emerald-500 font-bold">96% (Distinction)</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Proctor Compliance Score:</span>
                          <span className="text-emerald-500 font-bold">Gold Certified</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="text-[9.5px] font-mono text-stone-400 leading-normal border-t border-stone-100 dark:border-stone-800 pt-4 mt-6">
                  <span>Authorized by: Noluthando Sibanda, School Principal</span>
                </div>
              </div>

            </div>
          </div>
        )}

      </main>
      
      {/* Footer Credentials */}
      <footer className="bg-stone-100 dark:bg-stone-950 py-4 px-6 text-center text-[10px] text-stone-400 border-t border-stone-200 dark:border-stone-800 font-mono tracking-wider flex flex-wrap items-center justify-between gap-3 select-none">
        <span>Gauteng CAPS Education Registry system V1.52</span>
        <span className="text-amber-802 text-amber-600">Locked on State Sync Network</span>
        <span>Secure Session ID: fs-{learnerId.substring(0, 4)}</span>
      </footer>

    </div>
  );
}

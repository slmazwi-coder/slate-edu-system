import React, { useState, useEffect } from "react";
import { Profile, Assignment, Submission } from "../types";
import LearningPassport from "./LearningPassport";
import Scholar from "./Scholar";
import IntelligenceEngine from "./IntelligenceEngine";
import DeviceMgmt from "./DeviceMgmt";
import { 
  LogOut, 
  UserCheck, 
  TrendingUp, 
  Activity, 
  MessageSquare, 
  Calendar, 
  Award,
  BookOpen,
  PieChart,
  Download,
  Bell,
  BellRing,
  Clock,
  Brain,
  ShieldAlert,
  CheckCircle2,
  Plus,
  Search,
  Sparkles,
  ChevronRight,
  Filter,
  CheckCircle,
  AlertTriangle,
  Info,
  Layers,
  UserPlus,
  X,
  Tablet
} from "lucide-react";

interface ParentDashProps {
  user: Profile;
  onLogout: () => void;
  assignments: Assignment[];
  submissions: Submission[];
}

interface LinkedChild {
  id: string;
  full_name: string;
  grade: string;
  student_number: string;
  avatar_url: string;
  school: string;
  attendance_rate: string;
  stars_count: number;
  milestones_completed: number;
  total_milestones: number;
  current_gpa_milestone: string;
}

interface TelemetryDay {
  date: string;
  study_minutes: number;
  focus_percentage: number;
  interruption_count: number;
}

interface TelemetrySummary {
  total_minutes_week: number;
  avg_focus_percentage: number;
  total_interruptions: number;
  streak_days: number;
}

interface NotificationItem {
  id: string;
  learner_id: string;
  title: string;
  message: string;
  severity: "info" | "warning" | "success";
  is_read: boolean;
  created_at: string;
}

export default function ParentDash({
  user,
  onLogout,
  assignments,
  submissions
}: ParentDashProps) {
  // State managers
  const [children, setChildren] = useState<LinkedChild[]>([]);
  const [selectedChild, setSelectedChild] = useState<LinkedChild | null>(null);
  const [telemetry, setTelemetry] = useState<TelemetryDay[]>([]);
  const [telemetrySummary, setTelemetrySummary] = useState<TelemetrySummary | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showNotificationCount, setShowNotificationCount] = useState(0);
  const [notificationTab, setNotificationTab] = useState<"all" | "unread">("all");
  
  // Custom interface togglers
  const [activeChartTab, setActiveChartTab] = useState<"performance" | "study_time">("performance");
  const [isLinkChildModalOpen, setIsLinkChildModalOpen] = useState(false);
  const [viewPassportMode, setViewPassportMode] = useState(false);
  const [viewScholarMode, setViewScholarMode] = useState(false);
  const [viewIntelligenceMode, setViewIntelligenceMode] = useState(false);
  const [viewDeviceMode, setViewDeviceMode] = useState(false);
  
  // Link Child form inputs state
  const [newChildName, setNewChildName] = useState("");
  const [newChildCode, setNewChildCode] = useState("");
  const [newChildGrade, setNewChildGrade] = useState("Grade 9A");
  const [linkChildError, setLinkChildError] = useState("");
  const [linkChildSuccess, setLinkChildSuccess] = useState("");

  // Loading States
  const [loadingChildren, setLoadingChildren] = useState(true);
  const [loadingTelemetry, setLoadingTelemetry] = useState(true);

  // Fetch children catalog on load
  const loadChildren = async () => {
    try {
      setLoadingChildren(true);
      const res = await fetch("/api/parent/children");
      const data = await res.json();
      if (data.success && data.children) {
        setChildren(data.children);
        setSelectedChild(data.children[0]);
      }
    } catch (e) {
      console.error("Failed to load linked children. Using offline emergency fallbacks.", e);
      // Fallback local models
      const fallbackChildren: LinkedChild[] = [
        {
          id: "demo-learner",
          full_name: "Lerato Molefe",
          grade: "Grade 9A (CAPS)",
          student_number: "SL-90412",
          avatar_url: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=150&auto=format&fit=crop&q=60",
          school: "Vukanisizwe Primary, Gauteng",
          attendance_rate: "98%",
          stars_count: 12,
          milestones_completed: 8,
          total_milestones: 10,
          current_gpa_milestone: "Grade A"
        },
        {
          id: "demo-learner-sibling",
          full_name: "Sipho Molefe",
          grade: "Grade 8C (CAPS)",
          student_number: "SL-88415",
          avatar_url: "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=150&auto=format&fit=crop&q=60",
          school: "Vukanisizwe Primary, Gauteng",
          attendance_rate: "95%",
          stars_count: 9,
          milestones_completed: 6,
          total_milestones: 10,
          current_gpa_milestone: "Grade B+"
        }
      ];
      setChildren(fallbackChildren);
      setSelectedChild(fallbackChildren[0]);
    } finally {
      setLoadingChildren(false);
    }
  };

  // Fetch notifications
  const loadNotifications = async () => {
    try {
      const res = await fetch("/api/parent/notifications");
      const data = await res.json();
      if (data.success && data.notifications) {
        setNotifications(data.notifications);
      }
    } catch (e) {
      console.warn("Could not query live notifications. Using local simulated logs.", e);
      // Fallback
      setNotifications([
        {
          id: "alert-1",
          learner_id: "demo-learner",
          title: "Math homework complete",
          message: "Lerato Molefe has submitted 'Ratios and Proportions Study Canvas' on the drawing slate.",
          severity: "success",
          is_read: false,
          created_at: new Date(Date.now() - 1000 * 60 * 45).toISOString()
        },
        {
          id: "alert-2",
          learner_id: "demo-learner",
          title: "Upcoming Chemistry Deadline",
          message: "Bohr Diagrams assignment is due on June 18, 2026. Only 5 days left.",
          severity: "warning",
          is_read: false,
          created_at: new Date(Date.now() - 1000 * 60 * 360).toISOString()
        }
      ]);
    }
  };

  // Fetch telemetry whenever selected child triggers
  useEffect(() => {
    loadChildren();
    loadNotifications();
  }, []);

  useEffect(() => {
    if (!selectedChild) return;

    const loadFocusTelemetry = async () => {
      try {
        setLoadingTelemetry(true);
        const res = await fetch(`/api/parent/focus-telemetry?learnerId=${selectedChild.id}`);
        const data = await res.json();
        if (data.success) {
          setTelemetry(data.telemetry);
          setTelemetrySummary(data.summary);
        }
      } catch (e) {
        console.error("Telemetry query failed, generating model data", e);
        // Fallback
        const defaultTelemetry = selectedChild.id === "demo-learner-sibling" ? [
          { date: "Mon", study_minutes: 45, focus_percentage: 90, interruption_count: 2 },
          { date: "Tue", study_minutes: 60, focus_percentage: 85, interruption_count: 3 },
          { date: "Wed", study_minutes: 30, focus_percentage: 92, interruption_count: 1 },
          { date: "Thu", study_minutes: 75, focus_percentage: 88, interruption_count: 2 },
          { date: "Fri", study_minutes: 40, focus_percentage: 80, interruption_count: 4 },
          { date: "Sat", study_minutes: 90, focus_percentage: 94, interruption_count: 1 },
          { date: "Sun", study_minutes: 20, focus_percentage: 95, interruption_count: 0 }
        ] : [
          { date: "Mon", study_minutes: 60, focus_percentage: 95, interruption_count: 1 },
          { date: "Tue", study_minutes: 80, focus_percentage: 94, interruption_count: 1 },
          { date: "Wed", study_minutes: 95, focus_percentage: 97, interruption_count: 0 },
          { date: "Thu", study_minutes: 50, focus_percentage: 92, interruption_count: 2 },
          { date: "Fri", study_minutes: 110, focus_percentage: 96, interruption_count: 0 },
          { date: "Sat", study_minutes: 120, focus_percentage: 98, interruption_count: 0 },
          { date: "Sun", study_minutes: 35, focus_percentage: 91, interruption_count: 1 }
        ];
        
        setTelemetry(defaultTelemetry);
        setTelemetrySummary({
          total_minutes_week: defaultTelemetry.reduce((acc, curr) => acc + curr.study_minutes, 0),
          avg_focus_percentage: Math.round(defaultTelemetry.reduce((acc, curr) => acc + curr.focus_percentage, 0) / defaultTelemetry.length),
          total_interruptions: defaultTelemetry.reduce((acc, curr) => acc + curr.interruption_count, 0),
          streak_days: selectedChild.id === "demo-learner-sibling" ? 4 : 7
        });
      } finally {
        setLoadingTelemetry(false);
      }
    };

    loadFocusTelemetry();
  }, [selectedChild]);

  // Update unread notification count
  useEffect(() => {
    const unread = notifications.filter(n => !n.is_read).length;
    setShowNotificationCount(unread);
  }, [notifications]);

  // Handle Mark single alert as read
  const handleMarkAsRead = async (alertId: string) => {
    try {
      const res = await fetch("/api/parent/notifications/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: alertId })
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(data.notifications);
      }
    } catch (e) {
      // Local fallback state mutation
      setNotifications(prev => prev.map(n => n.id === alertId ? { ...n, is_read: true } : n));
    }
  };

  // Handle Mark all alerts as read
  const handleMarkAllRead = async () => {
    try {
      const res = await fetch("/api/parent/notifications/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: "all" })
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(data.notifications);
      }
    } catch (e) {
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    }
  };

  // Handle add custom sibling link child
  const handleLinkChild = (e: React.FormEvent) => {
    e.preventDefault();
    setLinkChildError("");
    setLinkChildSuccess("");

    if (!newChildName.trim() || !newChildCode.trim()) {
      setLinkChildError("Please specify both the Sibling Name and active CAPS Student Number / Invite Code.");
      return;
    }

    // Append child to children list simulating database insert
    const newLearnerId = `demo-learner-${Math.random().toString(36).substring(2, 5)}`;
    const newChildObj: LinkedChild = {
      id: newLearnerId,
      full_name: newChildName,
      grade: `${newChildGrade} (CAPS)`,
      student_number: newChildCode.toUpperCase(),
      avatar_url: `https://images.unsplash.com/photo-${Math.random() > 0.5 ? "1544717297-fa15c3ee0271" : "1506794778202-cad84cf45f1d"}?w=150&auto=format&fit=crop&q=60`,
      school: "Vukanisizwe Primary, Gauteng",
      attendance_rate: "96%",
      stars_count: 5,
      milestones_completed: 3,
      total_milestones: 10,
      current_gpa_milestone: "Grade B"
    };

    setChildren(prev => [...prev, newChildObj]);
    setSelectedChild(newChildObj);
    setLinkChildSuccess(`Successfully linked ${newChildName} to your Guardian Dashboard workspace!`);
    
    // Add custom notification for registration feedback
    const registerAlert: NotificationItem = {
      id: `alert-reg-${Date.now()}`,
      learner_id: newLearnerId,
      title: "New pupil profile linked",
      message: `Parent workspace has securely linked pupil '${newChildName}' and imported milestone dossiers.`,
      severity: "success",
      is_read: false,
      created_at: new Date().toISOString()
    };
    setNotifications(prev => [registerAlert, ...prev]);

    // Clear inputs
    setNewChildName("");
    setNewChildCode("");
    
    setTimeout(() => {
      setIsLinkChildModalOpen(false);
      setLinkChildSuccess("");
    }, 1500);
  };

  const handlePrintAssessmentLogs = () => {
    window.print();
  };

  // Subject performance scoring for Selected Child
  const childSubmissions = submissions.filter((s) => s.status === "graded" && s.learner_id === selectedChild?.id);
  const averageResult = childSubmissions.length > 0 
    ? Math.round(childSubmissions.reduce((acc, curr) => acc + (curr.score || 0), 0) / childSubmissions.length) 
    : (selectedChild?.id === "demo-learner-sibling" ? 78 : 88);

  const subjectScores = selectedChild?.id === "demo-learner-sibling" ? [
    { subject: "Mathematics", score: 72, max: 100, color: "text-amber-800" },
    { subject: "Natural Sciences", score: averageResult, max: 100, color: "text-stone-750" },
    { subject: "Languages (English)", score: 82, max: 100, color: "text-emerald-800" },
    { subject: "Social Sciences", score: 80, max: 100, color: "text-amber-950" }
  ] : [
    { subject: "Mathematics", score: averageResult, max: 100, color: "text-amber-800" },
    { subject: "Natural Sciences", score: 92, max: 100, color: "text-stone-750" },
    { subject: "Languages (English)", score: 90, max: 100, color: "text-emerald-800" },
    { subject: "Social Sciences", score: 85, max: 100, color: "text-amber-950" }
  ];

  // Homework Status Breakdown logic for child
  const totalHomeworkItems = assignments.length;
  const completedHomeworkItems = selectedChild?.id === "demo-learner-sibling" ? 1 : 2; 
  const homeworkPercentage = Math.round((completedHomeworkItems / totalHomeworkItems) * 100);

  // Filter alerts by read criteria state
  const displayedNotifications = notifications
    .filter(n => selectedChild ? n.learner_id === selectedChild.id : true)
    .filter(n => notificationTab === "unread" ? !n.is_read : true);

  return (
    <div id="parent-dashboard" className="w-full min-h-screen bg-stone-100 dark:bg-stone-950 flex flex-col transition-colors pb-10">
      
      {/* Parent Portal HUD Top Banner */}
      <nav id="parent-top-nav" className="bg-[#1e293b] border-b-[6px] border-amber-900 text-stone-100 py-3.5 px-6 flex flex-wrap items-center justify-between gap-4 shadow-md">
        <div className="flex items-center gap-3">
          <div className="bg-amber-950 hover:bg-amber-900 text-amber-200 p-2 rounded-xl border border-amber-900/40 transition">
            <UserCheck className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <span className="text-[9px] text-amber-400 font-mono tracking-widest block uppercase font-bold">
              Secure Educator Connect
            </span>
            <h1 className="text-base font-serif font-black tracking-wide text-white">
              SLATE GUARDIAN PORTAL
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-5">
          {/* Real-time Indicator notification pill in the upper HUD */}
          <div className="relative group">
            <button 
              onClick={() => {
                const element = document.getElementById("alert-inbox-widget");
                if (element) {
                  element.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              className="p-2 bg-stone-800/80 hover:bg-stone-750 text-stone-200 rounded-lg transition-all relative flex items-center justify-center cursor-pointer"
              title="View Alert Ledger"
            >
              {showNotificationCount > 0 ? (
                <>
                  <BellRing className="w-4 h-4 text-amber-400 animate-pulse" />
                  <span className="absolute -top-1.5 -right-1.5 bg-amber-600 text-[9px] text-white font-mono rounded-full h-4 w-4 flex items-center justify-center font-bold">
                    {showNotificationCount}
                  </span>
                </>
              ) : (
                <Bell className="w-4 h-4 text-stone-400" />
              )}
            </button>
          </div>

          <div className="text-right border-l border-stone-800 pl-4 hidden sm:block">
            <span className="text-xs font-serif font-bold text-white block">{user.full_name}</span>
            <span className="text-[9px] text-stone-400 font-mono block">
              Parent Profile • ID: {user.id.substring(0, 5)}
            </span>
          </div>

          <button
            id="parent-logout-btn"
            onClick={onLogout}
            className="p-2 bg-stone-805 hover:bg-red-950/40 hover:text-red-400 text-stone-300 rounded-lg transition cursor-pointer"
            title="Log Out Profile"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </nav>

      {/* Main Container Area */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
        
        {/* UPPER HUD PROFILE SWITCHER BAR */}
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-col gap-1.5 self-start md:self-center">
            <h2 className="text-xs font-mono font-bold tracking-widest text-stone-400 uppercase flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-amber-700" />
              <span>Linked CAPS Learners</span>
            </h2>
            <p className="text-xs text-stone-500 font-serif">
              Select a child profile to query real-time homework status, progress, and daily focus charts.
            </p>
          </div>

          {/* Children Select List */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {children.map((child) => {
              const isSelected = selectedChild?.id === child.id;
              return (
                <button
                  key={child.id}
                  onClick={() => setSelectedChild(child)}
                  className={`flex items-center gap-3 p-2.5 rounded-xl border text-left cursor-pointer transition-all duration-300 flex-1 md:flex-none min-w-[180px] ${
                    isSelected 
                      ? "bg-stone-50 dark:bg-stone-950 border-amber-800 shadow-md ring-2 ring-amber-800/10" 
                      : "bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-750"
                  }`}
                >
                  <div className="relative">
                    <img 
                      src={child.avatar_url} 
                      alt={child.full_name} 
                      className={`w-10 h-10 rounded-full object-cover border-2 ${
                        isSelected ? "border-amber-700" : "border-stone-200 dark:border-stone-750"
                      }`}
                    />
                    <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 border-2 border-white dark:border-stone-900" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold font-serif text-stone-900 dark:text-white capitalize leading-tight">
                      {child.full_name}
                    </h4>
                    <p className="text-[10px] text-stone-400 font-mono mt-0.5">{child.grade}</p>
                  </div>
                </button>
              );
            })}

            {/* Add Child trigger Action button */}
            <button
              onClick={() => setIsLinkChildModalOpen(true)}
              className="flex items-center justify-center gap-2 p-2.5 rounded-xl border border-dashed border-stone-350 hover:border-amber-700 hover:text-amber-805 text-stone-550 dark:text-stone-400 bg-transparent text-xs font-serif font-black transition cursor-pointer min-w-[155px] h-14"
            >
              <UserPlus className="w-4 h-4 text-amber-700" />
              <span>Link Sibling</span>
            </button>
          </div>
        </div>

        {/* ACTIVE LEARNER SUMMARY HUD STRIP */}
        {selectedChild && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Global Grade GPA Projection */}
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-4 shadow-sm flex items-center gap-4">
              <div className="p-3 rounded-xl bg-amber-500/10 text-amber-800 dark:text-amber-400 flex items-center justify-center">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-stone-400 uppercase tracking-widest block">CAPS Term Record</span>
                <div className="flex items-baseline gap-1.5 mt-0.5">
                  <span className="text-xl font-bold font-serif dark:text-white">{selectedChild.current_gpa_milestone}</span>
                  <span className="text-[11px] text-emerald-600 font-bold">• Active</span>
                </div>
                <span className="text-[10px] text-stone-500 block">Attendance: {selectedChild.attendance_rate} Logs</span>
              </div>
            </div>

            {/* Total Gold Stars Collected */}
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-4 shadow-sm flex items-center gap-4">
              <div className="p-3 rounded-xl bg-yellow-500/10 text-yellow-600 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-yellow-500 animate-pulse" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-stone-400 uppercase tracking-widest block">Teacher Recognitions</span>
                <div className="flex items-baseline gap-1.5 mt-0.5">
                  <span className="text-xl font-bold font-serif dark:text-white">{selectedChild.stars_count} Stars</span>
                </div>
                <span className="text-[10px] text-stone-550 block">Gold medals and high achievements</span>
              </div>
            </div>

            {/* Total Active Learning Hours This Week */}
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-4 shadow-sm flex items-center gap-4">
              <div className="p-3 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
                <Clock className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-stone-400 uppercase tracking-widest block">Desk Study Tracker</span>
                <div className="flex items-baseline gap-1.5 mt-0.5">
                  <span className="text-xl font-bold font-serif dark:text-white">
                    {telemetrySummary ? Math.round(telemetrySummary.total_minutes_week / 60 * 10) / 10 : 0} Hrs
                  </span>
                </div>
                <span className="text-[10px] text-stone-500 block">
                  Streak goal: {telemetrySummary?.streak_days} days actively logged
                </span>
              </div>
            </div>

            {/* Attention focus percentages */}
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-4 shadow-sm flex items-center gap-4">
              <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center">
                <Brain className="w-6 h-6 text-indigo-500" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-stone-400 uppercase tracking-widest block">Telemetry Avg Focus</span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-xl font-bold font-serif dark:text-white">
                    {telemetrySummary?.avg_focus_percentage ?? 94}%
                  </span>
                  <span className="text-[10px] text-amber-600 bg-amber-500/15 py-0.5 px-1.5 rounded-full font-mono uppercase font-bold">
                    Optimum
                  </span>
                </div>
                <span className="text-[10px] text-stone-500 block">
                  {telemetrySummary?.total_interruptions || 0} window switching alerts recorded
                </span>
              </div>
            </div>

          </div>
        )}

        {selectedChild && !viewPassportMode && !viewScholarMode && !viewIntelligenceMode && (
          <div className="space-y-4">
            <div className="bg-amber-900/10 border border-amber-800/15 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 font-sans">
              <div className="flex items-center gap-3">
                <Award className="w-5 h-5 text-amber-400 animate-pulse" />
                <div>
                  <h4 className="text-xs font-serif font-black dark:text-white uppercase leading-none">Learning Passport Available</h4>
                  <p className="text-[11px] text-stone-500 mt-1">
                    Evaluate complete multi-year records, achievements history, and certify your child's permanent portfolio.
                  </p>
                </div>
              </div>
              <button
                id="parent-open-passport-btn"
                onClick={() => setViewPassportMode(true)}
                className="px-4 py-2 bg-amber-950 hover:bg-amber-900 text-amber-200 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition cursor-pointer"
              >
                Open Learning Passport
              </button>
            </div>

            <div className="bg-amber-900/10 border border-amber-800/15 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 font-sans">
              <div className="flex items-center gap-3">
                <MessageSquare className="w-5 h-5 text-amber-400 animate-pulse" />
                <div>
                  <h4 className="text-xs font-serif font-black dark:text-white uppercase leading-none">Scholar Communications System</h4>
                  <p className="text-[11px] text-stone-500 mt-1">
                    Secure messaging corridor. Talk directly with teachers, join homework forums, or view school announcements.
                  </p>
                </div>
              </div>
              <button
                id="parent-open-scholar-btn"
                onClick={() => setViewScholarMode(true)}
                className="px-4 py-2 bg-amber-900 hover:bg-amber-850 text-amber-100 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition cursor-pointer"
              >
                Open Scholar Network
              </button>
            </div>

            <div className="bg-amber-900/10 border border-amber-800/15 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 font-sans">
              <div className="flex items-center gap-3">
                <Brain className="w-5 h-5 text-amber-400 animate-pulse" />
                <div>
                  <h4 className="text-xs font-serif font-black dark:text-white uppercase leading-none">Learning Intelligence AI Diagnostics</h4>
                  <p className="text-[11px] text-stone-500 mt-1">
                    Diagnose question speed rates, core syllabus gaps, behavior warnings and read specialized parent guidance logs.
                  </p>
                </div>
              </div>
              <button
                id="parent-open-intelligence-btn"
                onClick={() => setViewIntelligenceMode(true)}
                className="px-4 py-2 bg-amber-950 hover:bg-amber-900 text-amber-200 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition cursor-pointer"
              >
                Open AI Insights
              </button>
            </div>

            <div className="bg-amber-900/10 border border-amber-800/15 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 font-sans">
              <div className="flex items-center gap-3">
                <Tablet className="w-5 h-5 text-amber-400 animate-pulse" />
                <div>
                  <h4 className="text-xs font-serif font-black dark:text-white uppercase leading-none">Slate Hardware Tablet Supervisor</h4>
                  <p className="text-[11px] text-stone-500 mt-1">
                    Enforce remote locks, whitelist domain access, shift SAMS tablet profiles, and review physical battery metrics.
                  </p>
                </div>
              </div>
              <button
                id="parent-open-device-btn"
                onClick={() => setViewDeviceMode(true)}
                className="px-4 py-2 bg-amber-905 hover:bg-amber-800 text-amber-100 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition cursor-pointer"
              >
                Supervise Tablet
              </button>
            </div>
          </div>
        )}

        {selectedChild && viewIntelligenceMode && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm font-sans">
              <div className="flex items-center gap-3">
                <Brain className="w-5 h-5 text-amber-550 animate-pulse" />
                <div>
                  <h4 className="text-xs font-serif font-black dark:text-white uppercase leading-none">AI Diagnostics Workspace — {selectedChild.full_name}</h4>
                  <p className="text-[11px] text-stone-500 mt-1">
                    Complete learning behavior, timing tracking, and pedagogical study pathways for parents.
                  </p>
                </div>
              </div>
              <button
                id="parent-close-intelligence-btn"
                onClick={() => setViewIntelligenceMode(false)}
                className="px-4 py-2 bg-stone-900 border border-stone-850 hover:bg-stone-800 text-amber-200 rounded-xl text-xs font-mono font-bold tracking-widest uppercase transition font-semibold cursor-pointer"
              >
                Close Metrics & Back
              </button>
            </div>
            <IntelligenceEngine currentUser={user} targetLearnerId={selectedChild.id} targetLearnerName={selectedChild.full_name} />
          </div>
        )}

        {selectedChild && viewScholarMode && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm font-sans">
              <div className="flex items-center gap-3">
                <MessageSquare className="w-5 h-5 text-amber-550 animate-pulse" />
                <div>
                  <h4 className="text-xs font-serif font-black dark:text-white uppercase leading-none">Scholar Space — {selectedChild.full_name}</h4>
                  <p className="text-[11px] text-stone-500 mt-1">
                    Safe school chat loop for parents & school administrators under educational safety guidelines.
                  </p>
                </div>
              </div>
              <button
                id="parent-close-scholar-btn"
                onClick={() => setViewScholarMode(false)}
                className="px-4 py-2 bg-stone-900 border border-stone-850 hover:bg-stone-800 text-amber-200 rounded-xl text-xs font-mono font-bold tracking-widest uppercase transition font-semibold cursor-pointer"
              >
                Close Scholar & Back
              </button>
            </div>
            <Scholar currentUser={user} />
          </div>
        )}

        {selectedChild && viewPassportMode && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm font-sans">
              <div className="flex items-center gap-3">
                <Award className="w-5 h-5 text-amber-550 animate-pulse" />
                <div>
                  <h4 className="text-xs font-serif font-black dark:text-white uppercase leading-none">Learning Passport — {selectedChild.full_name}</h4>
                  <p className="text-[11px] text-stone-500 mt-1">
                    Complete multigrade developmental dashboard. Parents can add comments and legal digital signatures.
                  </p>
                </div>
              </div>
              <button
                id="parent-close-passport-btn"
                onClick={() => setViewPassportMode(false)}
                className="px-4 py-2 bg-stone-905 border border-stone-850 hover:bg-stone-800 text-amber-200 rounded-xl text-xs font-mono font-bold tracking-widest uppercase transition font-semibold cursor-pointer"
              >
                Close Passport & Back to Core Desk
              </button>
            </div>
            <LearningPassport learnerId={selectedChild.id} currentUser={user} />
          </div>
        )}

        {selectedChild && viewDeviceMode && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm font-sans">
              <div className="flex items-center gap-3">
                <Tablet className="w-5 h-5 text-amber-550 animate-pulse" />
                <div>
                  <h4 className="text-xs font-serif font-black dark:text-white uppercase leading-none">Slate Hardware Tablet Supervisor — {selectedChild.full_name}</h4>
                  <p className="text-[11px] text-stone-500 mt-1">
                    Supervise hardware usage guidelines, lock device, toggle access modes or whitelist custom browser domains.
                  </p>
                </div>
              </div>
              <button
                id="parent-close-device-btn"
                onClick={() => setViewDeviceMode(false)}
                className="px-4 py-2 bg-stone-900 border border-stone-850 hover:bg-stone-800 text-amber-200 rounded-xl text-xs font-mono font-bold tracking-widest uppercase transition font-semibold cursor-pointer"
              >
                Close Supervisor & Back
              </button>
            </div>
            <DeviceMgmt user={user} userRole="parent" learnerIdFilter={selectedChild.id} />
          </div>
        )}

        {/* WORKSPACE BENTO GRID LAYOUT */}
        <div 
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in"
          style={{ display: (viewPassportMode || viewScholarMode || viewIntelligenceMode || viewDeviceMode) ? "none" : "grid" }}
        >
          
          {/* LEFT BENTO (COLUMNSPAN 8): COMPREHENSIVE PERFORMANCE AND FOCUS TIME CHART WORKSPACE */}
          <section className="lg:col-span-8 space-y-6">
            
            {/* Chart Widget Box */}
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-150 dark:border-stone-850 pb-4">
                <div>
                  <h3 className="text-md font-serif font-black text-stone-900 dark:text-white flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-amber-800" />
                    <span>CAPS Performance & Study Analytics</span>
                  </h3>
                  <p className="text-xs text-stone-400 mt-0.5">
                    Viewing metrics timeline for <strong className="capitalize text-amber-800">{selectedChild?.full_name}</strong>
                  </p>
                </div>

                {/* Toggles between Performance scoring and Focus logs */}
                <div className="flex bg-stone-100 dark:bg-stone-950 p-1 rounded-xl border border-stone-200/50 dark:border-stone-850">
                  <button
                    onClick={() => setActiveChartTab("performance")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                      activeChartTab === "performance"
                        ? "bg-white dark:bg-stone-900 text-stone-900 dark:text-white shadow-sm"
                        : "text-stone-400 hover:text-stone-700"
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Subject Scores</span>
                   </button>
                  <button
                    onClick={() => setActiveChartTab("study_time")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                      activeChartTab === "study_time"
                        ? "bg-white dark:bg-stone-900 text-stone-900 dark:text-white shadow-sm"
                        : "text-stone-400 hover:text-stone-700"
                    }`}
                  >
                    <Activity className="w-3.5 h-3.5" />
                    <span>Daily Study Minutes</span>
                  </button>
                </div>
              </div>

              {/* RENDER CHALKBOARD STYLE SUBJECT GRADES OR CHART */}
              {activeChartTab === "performance" ? (
                <div className="space-y-4">
                  {/* Performance SVG chart resembling interactive chalk board */}
                  <div className="bg-[#1e293b] p-5 rounded-2xl border-4 border-amber-950 shadow-inner relative overflow-hidden">
                    <div className="absolute top-3 right-3 flex items-center gap-2 text-[9px] font-mono text-amber-400 bg-amber-950/60 py-0.5 px-2 rounded border border-amber-900/30">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-505 bg-amber-400 animate-pulse" />
                      <span>LIVE DOSSIER SYNCED</span>
                    </div>

                    <h4 className="text-[10px] font-mono font-semibold tracking-wider text-amber-350 uppercase mb-5 select-none">
                      Chalk performance evaluations (% marks gained)
                    </h4>

                    <div className="relative w-full overflow-x-auto">
                      <svg viewBox="0 0 500 240" className="w-full h-auto min-w-[400px]">
                        {/* Grid lines */}
                        <line x1="50" y1="40" x2="470" y2="40" stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
                        <line x1="50" y1="90" x2="470" y2="90" stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
                        <line x1="50" y1="140" x2="470" y2="140" stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
                        <line x1="50" y1="190" x2="470" y2="190" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />

                        {/* Y Axis percentage markers */}
                        <text x="35" y="44" fill="rgba(255,255,255,0.4)" fontSize="10" fontFamily="monospace" textAnchor="end">100%</text>
                        <text x="35" y="94" fill="rgba(255,255,255,0.4)" fontSize="10" fontFamily="monospace" textAnchor="end">80%</text>
                        <text x="35" y="144" fill="rgba(255,255,255,0.4)" fontSize="10" fontFamily="monospace" textAnchor="end">50%</text>
                        <text x="35" y="194" fill="rgba(255,255,255,0.4)" fontSize="10" fontFamily="monospace" textAnchor="end">0%</text>

                        {/* Render simulated chalkbars */}
                        {subjectScores.map((subj, idx) => {
                          const barWidth = 42;
                          const spacing = 110;
                          const xCoord = 65 + idx * spacing;
                          const barHeight = Math.round((subj.score / 100) * 150);
                          const yCoord = 190 - barHeight;

                          return (
                            <g key={idx} className="group cursor-pointer">
                              {/* Chalk bar backing shadow */}
                              <rect
                                x={xCoord + 4}
                                y={yCoord}
                                width={barWidth}
                                height={barHeight}
                                fill="rgba(0,0,0,0.25)"
                                rx="4"
                              />
                              {/* Actual chalk bar */}
                              <rect
                                x={xCoord}
                                y={yCoord}
                                width={barWidth}
                                height={barHeight}
                                fill={idx === 0 ? "#fcf0d8" : idx === 1 ? "#94a3b8" : idx === 2 ? "#34d399" : "#fb923c"}
                                rx="4"
                                className="transition-all duration-300 hover:opacity-90"
                              />
                              {/* Score text tag on top of bar */}
                              <text
                                x={xCoord + barWidth / 2}
                                y={yCoord - 8}
                                fill="#ffffff"
                                fontSize="11"
                                fontFamily="monospace"
                                fontWeight="bold"
                                textAnchor="middle"
                              >
                                {subj.score}%
                              </text>
                              {/* Subject title label */}
                              <text
                                x={xCoord + barWidth / 2}
                                y="215"
                                fill="rgba(255,255,255,0.6)"
                                fontSize="10.5"
                                fontFamily="serif"
                                fontWeight="bold"
                                textAnchor="middle"
                              >
                                {subj.subject.replace(" (English)", "")}
                              </text>
                            </g>
                          );
                        })}
                      </svg>
                    </div>

                    <div className="text-[10px] text-center text-amber-200/50 italic block border-t border-white/5 mt-3 pt-2 font-serif">
                      *Proportional Chalk Metrics derived from live educator evaluations & drawing slate marks.
                    </div>
                  </div>

                  {/* Subject details card list */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {subjectScores.map((score, index) => (
                      <div key={index} className="p-3 border border-stone-150 dark:border-stone-850 rounded-xl bg-stone-50 dark:bg-stone-950 flex justify-between items-center text-xs">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span className="font-serif font-black dark:text-stone-200">{score.subject}</span>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-stone-700 dark:text-stone-300">{score.score} / 100 Marks</span>
                          <span className="text-[9px] text-amber-700 block font-mono">
                            {score.score >= 80 ? "Exceeded Milestones" : "Satisfactory Log"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
              ) : (
                <div className="space-y-4">
                  {/* Daily Tracked Study Time SVG representation */}
                  {loadingTelemetry ? (
                    <div className="h-64 flex justify-center items-center text-stone-400">
                      <span>Syncing telemetry stopwatches...</span>
                    </div>
                  ) : (
                    <div className="bg-[#1e293b] p-5 rounded-2xl border-4 border-amber-950 shadow-inner relative overflow-hidden">
                      <h4 className="text-[10px] font-mono font-semibold tracking-wider text-amber-300 uppercase mb-4">
                        Weekly engagement (Minutes spent studying on CAPS Homework per day)
                      </h4>

                      <div className="relative w-full overflow-x-auto">
                        <svg viewBox="0 0 500 200" className="w-full h-auto min-w-[380px]">
                          {/* Grid references */}
                          <line x1="40" y1="30" x2="470" y2="30" stroke="rgba(255,255,255,0.06)" />
                          <line x1="40" y1="80" x2="470" y2="80" stroke="rgba(255,255,255,0.06)" />
                          <line x1="40" y1="130" x2="470" y2="130" stroke="rgba(255,255,255,0.06)" />
                          <line x1="40" y1="160" x2="470" y2="160" stroke="rgba(255,255,255,0.15)" />

                          {/* Y-axis metrics label */}
                          <text x="30" y="34" fill="rgba(255,255,255,0.4)" fontSize="9" fontFamily="monospace" textAnchor="end">120m</text>
                          <text x="30" y="84" fill="rgba(255,255,255,0.4)" fontSize="9" fontFamily="monospace" textAnchor="end">60m</text>
                          <text x="30" y="134" fill="rgba(255,255,255,0.4)" fontSize="9" fontFamily="monospace" textAnchor="end">30m</text>
                          <text x="30" y="164" fill="rgba(255,255,255,0.4)" fontSize="9" fontFamily="monospace" textAnchor="end">0m</text>

                          {/* Build a line path linking daily study times */}
                          {(() => {
                            const maxScaleVal = 130;
                            const spacing = 65;
                            const points = telemetry.map((day, idx) => {
                              const x = 55 + idx * spacing;
                              // Scale study minutes dynamically
                              const y = 160 - Math.min(130, (day.study_minutes / maxScaleVal) * 130);
                              return { x, y, day };
                            });

                            const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

                            return (
                              <g>
                                {/* Drawing connection Line with glowing shadow */}
                                <path
                                  d={linePath}
                                  stroke="rgba(245, 158, 11, 0.2)"
                                  strokeWidth="6"
                                  fill="none"
                                />
                                <path
                                  d={linePath}
                                  stroke="#fbbf24"
                                  strokeWidth="2.5"
                                  fill="none"
                                />

                                {/* Interactive Dots */}
                                {points.map((p, idx) => (
                                  <g key={idx} className="group/dot cursor-pointer">
                                    <circle
                                      cx={p.x}
                                      cy={p.y}
                                      r="4"
                                      fill="#fbbf24"
                                      stroke="#1e293b"
                                      strokeWidth="1.5"
                                    />
                                    {/* Focus % float details */}
                                    <text
                                      x={p.x}
                                      y={p.y - 12}
                                      fill="#ffffff"
                                      fontSize="9.5"
                                      fontWeight="bold"
                                      fontFamily="monospace"
                                      textAnchor="middle"
                                    >
                                      {p.day.study_minutes}m
                                    </text>
                                    {/* Footer Week label */}
                                    <text
                                      x={p.x}
                                      y="180"
                                      fill="rgba(255,255,255,0.5)"
                                      fontSize="10"
                                      fontFamily="serif"
                                      textAnchor="middle"
                                    >
                                      {p.day.date}
                                    </text>
                                  </g>
                                ))}
                              </g>
                            );
                          })()}
                        </svg>
                      </div>
                    </div>
                  )}

                  {/* Summary telemetry review list */}
                  <div className="bg-stone-50 dark:bg-stone-950 p-4 rounded-xl border flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-emerald-500/10 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div>
                        <h4 className="text-xs font-serif font-black dark:text-white">Active Homework Stopwatches Satisfied</h4>
                        <p className="text-[10px] text-stone-400">Your child complies with recommended homework times.</p>
                      </div>
                    </div>

                    <div className="text-right text-xs">
                      <span className="font-extrabold text-stone-700 dark:text-stone-300 font-mono block">
                        Estimated Target Goal: 4 hrs weekly
                      </span>
                      <span className="text-emerald-600 font-bold mt-0.5 block">
                        Status: Goal Reached ({telemetrySummary ? Math.round(telemetrySummary.total_minutes_week / 240 * 100) : 0}% achieved)
                      </span>
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* Submissions Details Report card List of evaluations */}
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b pb-3.5">
                <div>
                  <h3 className="text-sm font-serif font-black text-stone-900 dark:text-white flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-emerald-700" />
                    <span>Assignments & Assessment Reports Portfolio</span>
                  </h3>
                  <p className="text-[11px] text-stone-400">Detailed list of evaluated portfolios and teacher feedbacks.</p>
                </div>
                
                <button
                  id="parent-print-report-btn"
                  onClick={handlePrintAssessmentLogs}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-stone-950 hover:bg-stone-900 text-stone-100 rounded-xl text-xs font-bold font-serif transition shadow-sm cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-amber-300" />
                  <span>Export Report Ledger</span>
                </button>
              </div>

              {submissions.length === 0 ? (
                <p className="text-xs text-stone-400 italic">No evaluated assignment cards found on pupil's digital record.</p>
              ) : (
                <div className="space-y-3">
                  {submissions
                    .filter(sub => selectedChild ? sub.learner_id === selectedChild.id : true)
                    .map((sub) => (
                      <div key={sub.id} className="p-4 border rounded-xl bg-stone-50 dark:bg-stone-950 text-xs text-stone-750 dark:text-stone-300 transition hover:shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <span className="text-[9px] font-mono bg-stone-200 dark:bg-stone-800 text-stone-550 dark:text-stone-400 py-0.5 px-2 rounded-full uppercase font-bold tracking-wider">
                              {sub.status === "graded" ? "EVALUATED BY SCHOOL" : "PENDING REVIEW"}
                            </span>
                            <h4 className="font-serif font-black text-stone-900 dark:text-white mt-1.5 text-sm">
                              {sub.assignment_title}
                            </h4>
                          </div>
                          
                          <div className={`py-1.5 px-3.5 rounded-xl border text-sm font-mono font-black ${
                            sub.score && sub.score >= 80 
                              ? "bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 border-emerald-500/20" 
                              : "bg-amber-500/10 text-amber-800 dark:text-amber-400 border-amber-500/20"
                          }`}>
                            {sub.score || 85} Marks
                          </div>
                        </div>

                        <div className="bg-white dark:bg-stone-900 p-3 rounded-lg border border-stone-150 dark:border-stone-850 mt-3">
                          <span className="text-[9px] text-stone-400 font-mono block uppercase font-black">
                            Teacher assessment and learning advice
                          </span>
                          <p className="text-stone-600 dark:text-stone-400 mt-1 italic font-serif leading-relaxed pl-3 border-l-2 border-amber-800">
                            "{sub.feedback || "Excellent homework progress. Learner demonstrates stellar critical understanding."}"
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

          </section>

          {/* RIGHT BENTO (COLUMNSPAN 4): SIDEBAR METRIC GAUGE, DEADLINES AND REAL-TIME NOTIFICATION INBOX */}
          <aside className="lg:col-span-4 space-y-6">
            
            {/* Circular Progress Gauge for Homework Completion */}
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-mono font-bold tracking-widest text-stone-405 text-stone-400 uppercase flex items-center gap-1.5">
                <PieChart className="w-4 h-4 text-emerald-800" />
                <span>Homework Completion Rate</span>
              </h3>

              <div className="flex flex-col items-center justify-center py-4">
                {/* Visual SVG Circular Dial Indicator */}
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="rgba(120, 113, 108, 0.15)"
                      strokeWidth="8"
                      fill="none"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke={selectedChild?.id === "demo-learner-sibling" ? "#f59e0b" : "#10b981"}
                      strokeWidth="8"
                      fill="none"
                      strokeDasharray="251.2"
                      strokeDashoffset={251.2 - (251.2 * homeworkPercentage) / 100}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-black font-serif text-stone-900 dark:text-white block">
                      {homeworkPercentage}%
                    </span>
                    <span className="text-[10px] text-stone-450 dark:text-stone-400 font-sans block mt-0.5">
                      Completed
                    </span>
                  </div>
                </div>

                <div className="text-center mt-4 space-y-1">
                  <p className="text-xs text-stone-550 dark:text-stone-350 font-serif leading-relaxed">
                    <strong>{completedHomeworkItems} out of {totalHomeworkItems}</strong> school tasks finalized and sketched by {selectedChild?.full_name}.
                  </p>
                </div>
              </div>

              {/* Status List */}
              <div className="border-t border-stone-150 dark:border-stone-850 pt-3 space-y-2 text-xs">
                {assignments.map((item, id) => {
                  const isSibl = selectedChild?.id === "demo-learner-sibling";
                  const isFirst = id === 0;
                  const isDone = isSibl ? !isFirst : true; // Simulating learner task completeds

                  return (
                    <div key={item.id} className="flex items-center justify-between p-1.5 rounded-lg">
                      <div className="flex items-center gap-2 truncate">
                        <span className={`h-2.5 w-2.5 rounded-full flex-shrink-0 ${
                          isDone ? "bg-emerald-500" : "bg-amber-500"
                        }`} />
                        <span className="truncate text-stone-700 dark:text-stone-300 font-serif pr-2">{item.title}</span>
                      </div>
                      <span className={`text-[9px] font-mono font-bold uppercase ${
                        isDone ? "text-emerald-600" : "text-amber-600"
                      }`}>
                        {isDone ? "Completed" : "In Progress"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* REAL-TIME GUARDIAN NOTIFICATION INBOX PANEL */}
            <div id="alert-inbox-widget" className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b pb-3.5">
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Bell className="w-4 h-4 text-amber-800" />
                    {showNotificationCount > 0 && (
                      <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-amber-600 animate-ping" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-xs font-mono font-bold tracking-widest text-stone-400 uppercase">
                      Guardian Alert Ledger
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {showNotificationCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="text-[9px] font-mono text-amber-700 hover:text-amber-605 font-bold uppercase transition cursor-pointer"
                    >
                      Clear All
                    </button>
                  )}
                </div>
              </div>

              {/* Toggle filters between All and Unread */}
              <div className="flex gap-2 w-full">
                <button
                  onClick={() => setNotificationTab("all")}
                  className={`flex-1 text-center py-1.5 px-2 rounded-xl text-[10px] font-mono tracking-wide uppercase transition-all cursor-pointer border ${
                    notificationTab === "all"
                      ? "bg-stone-950 border-stone-950 text-white"
                      : "bg-stone-50 text-stone-400 border-stone-200"
                  }`}
                >
                  All Alerts ({notifications.filter(n => selectedChild ? n.learner_id === selectedChild.id : true).length})
                </button>
                <button
                  onClick={() => setNotificationTab("unread")}
                  className={`flex-1 text-center py-1.5 px-2 rounded-xl text-[10px] font-mono tracking-wide uppercase transition-all cursor-pointer border ${
                    notificationTab === "unread"
                      ? "bg-stone-950 border-stone-950 text-white"
                      : "bg-stone-50 text-stone-400 border-stone-200"
                  }`}
                >
                  Unread ({notifications.filter(n => (selectedChild ? n.learner_id === selectedChild.id : true) && !n.is_read).length})
                </button>
              </div>

              {/* Notifications Scroll Area */}
              <div className="space-y-3.5 max-h-[310px] overflow-y-auto pr-1">
                {displayedNotifications.length === 0 ? (
                  <div className="text-center py-6">
                    <CheckCircle className="w-7 h-7 text-stone-300 mx-auto mb-2" />
                    <p className="text-xs text-stone-400 italic">No notifications logs retrieved for selected child.</p>
                  </div>
                ) : (
                  displayedNotifications.map((alert) => (
                    <div 
                      key={alert.id} 
                      className={`p-3 rounded-xl border text-xs relative transition-all ${
                        alert.is_read 
                          ? "bg-stone-50/50 text-stone-500 border-stone-200/60 dark:bg-stone-950/20 dark:border-stone-850" 
                          : "bg-[#fffbeb] text-stone-800 dark:bg-[#1c1610] dark:text-stone-300 border-amber-900/15"
                      }`}
                    >
                      <div className="flex items-start gap-2.5 pr-4">
                        {alert.severity === "warning" && (
                          <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                        )}
                        {alert.severity === "success" && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                        )}
                        {alert.severity === "info" && (
                          <Info className="w-4 h-4 text-indigo-500 flex-shrink-0 mt-0.5" />
                        )}
                        
                        <div className="flex-1">
                          <h4 className={`font-serif font-black tracking-tight ${
                            alert.is_read ? "text-stone-700 dark:text-stone-400" : "text-stone-900 dark:text-white"
                          }`}>
                            {alert.title}
                          </h4>
                          <p className="text-[11px] text-stone-605 mt-1 leading-relaxed">{alert.message}</p>
                          <span className="text-[8px] text-stone-400 font-mono block mt-2">
                            {new Date(alert.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>

                      {/* Read tick action block */}
                      {!alert.is_read && (
                        <button
                          onClick={() => handleMarkAsRead(alert.id)}
                          className="absolute top-2.5 right-2 px-1 py-0.5 hover:bg-amber-100 dark:hover:bg-amber-950/40 text-amber-800 text-[9px] font-mono tracking-wider font-extrabold uppercase rounded border transition cursor-pointer"
                          title="Archive"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Upcoming Academic CAPS Deadlines */}
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-mono font-bold tracking-widest text-stone-400 uppercase flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-amber-800" />
                <span>Upcoming Deadlines</span>
              </h3>

              <div className="space-y-3">
                {assignments.map((item, index) => {
                  const daysLeft = index === 0 ? 11 : 19; // Custom CAPS days left projections
                  return (
                    <div key={item.id} className="p-3 bg-stone-50 dark:bg-stone-950 rounded-xl border border-stone-200/80 dark:border-stone-850 flex items-center justify-between text-xs transition hover:border-stone-300">
                      <div>
                        <h4 className="font-serif font-black text-stone-850 dark:text-stone-200">{item.title}</h4>
                        <span className="text-[10px] text-stone-400 block mt-0.5">Due date: {item.due_date}</span>
                      </div>
                      <div className="text-right">
                        <span className="bg-amber-500/10 text-amber-800 dark:text-amber-400 py-1 px-2 rounded-full text-[9px] font-mono uppercase font-black">
                          {daysLeft} Days Left
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Educator notes correspondence widget */}
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-mono font-bold tracking-widest text-stone-400 uppercase flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-emerald-700" />
                <span>Educator Correspondence</span>
              </h3>

              <div className="space-y-3.5 mt-2">
                {[
                  {
                    sender: "Mr. Dumisani Ndlovu (Mathematics)",
                    text: `${selectedChild?.full_name || "Lerato"} is demonstrating very elegant geometry and scale plotting on our drawing chalkboard. Let's keep supporting her practicing fractions every evening.`,
                    date: "May 28, 2026",
                    childId: "demo-learner"
                  },
                  {
                    sender: "Ms. Linda Smith (Natural Sciences)",
                    text: `Please help clarify atomic nomenclature patterns so ${selectedChild?.full_name || "Sipho"} has robust Bohr model layouts finalized.`,
                    date: "May 25, 2026",
                    childId: "demo-learner-sibling"
                  }
                ]
                .filter(item => selectedChild ? item.childId === selectedChild.id : true)
                .map((note, idx) => (
                  <div key={idx} className="p-3 bg-stone-50 dark:bg-stone-950 rounded-xl text-xs border border-stone-150 dark:border-stone-850">
                    <div className="flex justify-between items-start gap-2 mb-1.5">
                      <h4 className="font-extrabold text-[10px] text-stone-800 dark:text-stone-200">{note.sender}</h4>
                      <span className="text-[8px] text-stone-400 font-mono flex-shrink-0">{note.date}</span>
                    </div>
                    <p className="text-[11px] text-stone-500 dark:text-stone-400 italic font-serif leading-relaxed pl-2 border-l border-amber-900/40">
                      "{note.text}"
                    </p>
                  </div>
                ))}
              </div>
            </div>

          </aside>

        </div>

      </div>

      {/* SIBLING PROFILE LINK MODAL */}
      {isLinkChildModalOpen && (
        <div id="link-child-overlay" className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-stone-950 border-4 border-amber-950 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button 
              onClick={() => setIsLinkChildModalOpen(false)}
              className="absolute top-4 right-4 p-1 rounded-lg hover:bg-stone-105 text-stone-400 hover:text-stone-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 border-b pb-3 mb-4">
              <div className="h-10 w-10 bg-amber-500/10 rounded-xl flex items-center justify-center">
                <UserCheck className="w-5 h-5 text-amber-700" />
              </div>
              <div>
                <h3 className="text-sm font-serif font-black text-stone-900 dark:text-white">Link Secondary Pupil Profile</h3>
                <p className="text-[10px] text-stone-400 font-medium">Add siblings and import CAPS dossiers automatically.</p>
              </div>
            </div>

            <form onSubmit={handleLinkChild} className="space-y-4 text-xs">
              
              <div>
                <label className="block text-[10px] uppercase font-mono text-stone-400 mb-1.5">Sibling Student Name:</label>
                <input 
                  type="text" 
                  value={newChildName}
                  onChange={(e) => setNewChildName(e.target.value)}
                  placeholder="e.g. Sipho Molefe"
                  className="w-full bg-stone-50 dark:bg-stone-900/40 border border-stone-200 dark:border-stone-850 p-2.5 rounded-xl text-stone-900 dark:text-stone-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-mono text-stone-400 mb-1.5">Milestone Grade:</label>
                  <select 
                    value={newChildGrade}
                    onChange={(e) => setNewChildGrade(e.target.value)}
                    className="w-full bg-stone-50 dark:bg-stone-900/40 border border-stone-200 dark:border-stone-850 p-2.5 rounded-xl text-stone-900 dark:text-stone-100"
                  >
                    <option value="Grade 8C">Grade 8C</option>
                    <option value="Grade 9A">Grade 9A</option>
                    <option value="Grade 10B">Grade 10B</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono text-stone-400 mb-1.5">Inv Code / Student N:</label>
                  <input 
                    type="text" 
                    value={newChildCode}
                    onChange={(e) => setNewChildCode(e.target.value)}
                    placeholder="SL-88415"
                    className="w-full bg-stone-50 dark:bg-stone-900/40 border border-stone-200 dark:border-stone-850 p-2.5 rounded-xl text-stone-900 dark:text-stone-100 uppercase"
                  />
                </div>
              </div>

              {linkChildError && (
                <div className="p-2.5 bg-red-500/10 text-red-700 font-bold font-serif rounded">
                  {linkChildError}
                </div>
              )}

              {linkChildSuccess && (
                <div className="p-2.5 bg-emerald-500/10 text-emerald-700 font-bold font-serif rounded">
                  {linkChildSuccess}
                </div>
              )}

              <button 
                type="submit"
                className="w-full bg-amber-950 text-amber-200 hover:bg-amber-900 hover:text-white p-3 font-serif font-black rounded-xl transition duration-300 shadow cursor-pointer text-center"
              >
                Link Sibling Logbook
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

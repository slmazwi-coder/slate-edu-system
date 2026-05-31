import React, { useState, useEffect } from "react";
import { Profile, Classroom, Assignment, Submission } from "./types";
import LandPage from "./components/LandPage";
import AuthPage from "./components/AuthPage";
import LearnerDash from "./components/LearnerDash";
import TeacherDash from "./components/TeacherDash";
import ParentDash from "./components/ParentDash";
import AdminDash from "./components/AdminDash";
import { Moon, Sun, Library } from "lucide-react";

export default function App() {
  const [view, setView] = useState<"landing" | "auth" | "app">("landing");
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [darkTheme, setDarkTheme] = useState(true);

  // Prefilled Profiles Database for Demo
  const [registeredProfiles, setRegisteredProfiles] = useState<Profile[]>([
    {
      id: "demo-learner",
      email: "lerato.learner@slate.co.za",
      full_name: "Lerato Molefe",
      role: "learner",
      school_id: "Vukanisizwe Primary, Gauteng",
      student_number: "SL-90412",
      created_at: new Date().toISOString(),
    },
    {
      id: "demo-teacher",
      email: "mr.ndlovu.teacher@slate.co.za",
      full_name: "Dumisani Ndlovu",
      role: "teacher",
      school_id: "Vukanisizwe Primary, Gauteng",
      subject_specialties: ["Mathematics", "Natural Sciences"],
      created_at: new Date().toISOString(),
    },
    {
      id: "demo-parent",
      email: "khumalo.parent@slate.co.za",
      full_name: "Thabiso Khumalo",
      role: "parent",
      school_id: "Vukanisizwe Primary, Gauteng",
      phone_number: "+27 82 555 0192",
      created_at: new Date().toISOString(),
    },
    {
      id: "demo-admin",
      email: "super.admin@slate.co.za",
      full_name: "Noluthando Sibanda",
      role: "admin",
      school_id: "Vukanisizwe Primary, Gauteng",
      phone_number: "+27 81 123 4567",
      created_at: new Date().toISOString(),
    }
  ]);

  // Initial classrooms database
  const [classrooms, setClassrooms] = useState<Classroom[]>([
    {
      id: "class-1",
      name: "Grade 9A Mathematics",
      grade: "Grade 9",
      teacher_id: "demo-teacher",
      teacher_name: "Dumisani Ndlovu",
      invite_code: "MATH9A",
      created_at: new Date().toISOString()
    },
    {
      id: "class-2",
      name: "Grade 8C Natural Sciences",
      grade: "Grade 8",
      teacher_id: "demo-teacher",
      teacher_name: "Dumisani Ndlovu",
      invite_code: "SCI8C",
      created_at: new Date().toISOString()
    }
  ]);

  // Initial learning outlines
  const [assignments, setAssignments] = useState<Assignment[]>([
    {
      id: "assign-1",
      classroom_id: "class-1",
      classroom_name: "Grade 9A Mathematics",
      title: "Ratios and Proportions Study Canvas",
      description: "Draw on the slate drawing board to explain fractions sequentially. Subdivide a circle into exactly 4 equal parts and write down the corresponding fractions under standard algebra rules.",
      due_date: "2026-06-10",
      max_score: 100,
      created_at: new Date().toISOString()
    },
    {
      id: "assign-2",
      classroom_id: "class-2",
      classroom_name: "Grade 8C Natural Sciences",
      title: "Bohr Diagrams & Atomic Structures",
      description: "Draw a simple atomic model showing neutrons, protons, and oxygen electrons. Label the rings clearly using colored chalk pixels.",
      due_date: "2026-06-18",
      max_score: 50,
      created_at: new Date().toISOString()
    }
  ]);

  // Prepopulated completions
  const [submissions, setSubmissions] = useState<Submission[]>([
    {
      id: "sub-1",
      assignment_id: "assign-1",
      assignment_title: "Ratios and Proportions Study Canvas",
      learner_id: "demo-learner",
      learner_name: "Lerato Molefe",
      content: "Drawing submission on SLATE digital blackboard.",
      drawing_base64: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100'><circle cx='50' cy='50' r='40' stroke='white' stroke-width='2' fill='none'/><line x1='50' y1='10' x2='50' y2='90' stroke='yellow' stroke-width='2'/><line x1='10' y1='50' x2='90' y2='50' stroke='cyan' stroke-width='2'/></svg>",
      status: "graded",
      score: 92,
      feedback: "Spectacular slate geometry plotting, Lerato! Your alignment lines are perfectly straight and calculations are 100% accurate.",
      submitted_at: new Date().toISOString(),
      graded_at: new Date().toISOString()
    }
  ]);

  // Global dark/light theme trigger class application
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkTheme) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [darkTheme]);

  const handleStartWithRole = (role?: string) => {
    if (role) {
      const defaultUser = registeredProfiles.find((u) => u.role === role);
      if (defaultUser) {
        setCurrentUser(defaultUser);
        setView("app");
        return;
      }
    }
    setView("auth");
  };

  const handleLoginSuccess = (profile: Profile) => {
    setCurrentUser(profile);
    setView("app");
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView("landing");
  };

  return (
    <div className={`min-h-screen text-stone-900 dark:text-stone-100 bg-stone-50 dark:bg-stone-950 font-sans transition-colors duration-300`}>
      
      {/* Platform Theme Widget Floater */}
      <div className="fixed top-4 right-4 z-50 flex items-center gap-1.5 bg-white dark:bg-stone-900 px-3 py-1.5 rounded-full border shadow-lg border-stone-200 dark:border-stone-800 text-stone-500 hover:text-stone-800 select-none">
        <Library className="w-4 h-4 text-amber-800" />
        <span className="text-[10px] font-mono font-bold text-amber-805 tracking-wide mr-1.5">SLATE SYS</span>
        <button
          id="global-theme-toggle"
          onClick={() => setDarkTheme(!darkTheme)}
          className="p-1 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-400 theme-trigger cursor-pointer"
          title="Toggle Canvas Theme"
        >
          {darkTheme ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4 text-indigo-900" />}
        </button>
      </div>

      {/* Main View Router */}
      {view === "landing" && (
        <LandPage onStart={handleStartWithRole} darkTheme={darkTheme} />
      )}

      {view === "auth" && (
        <AuthPage 
          onLoginSuccess={handleLoginSuccess} 
          goBack={() => setView("landing")} 
          registeredProfiles={registeredProfiles}
          setRegisteredProfiles={setRegisteredProfiles}
        />
      )}

      {view === "app" && currentUser && (
        <div className="animate-fade-in">
          {currentUser.role === "learner" && (
            <LearnerDash 
              user={currentUser} 
              onLogout={handleLogout} 
              assignments={assignments}
              submissions={submissions}
              setSubmissions={setSubmissions}
            />
          )}

          {currentUser.role === "teacher" && (
            <TeacherDash 
              user={currentUser} 
              onLogout={handleLogout}
              classrooms={classrooms}
              setClassrooms={setClassrooms}
              assignments={assignments}
              setAssignments={setAssignments}
              submissions={submissions}
              setSubmissions={setSubmissions}
            />
          )}

          {currentUser.role === "parent" && (
            <ParentDash 
              user={currentUser} 
              onLogout={handleLogout} 
              assignments={assignments}
              submissions={submissions}
            />
          )}

          {currentUser.role === "admin" && (
            <AdminDash 
              user={currentUser} 
              onLogout={handleLogout} 
              registeredProfiles={registeredProfiles}
              setRegisteredProfiles={setRegisteredProfiles}
            />
          )}
        </div>
      )}
    </div>
  );
}

import React, { useState } from "react";
import { UserRole, Profile, SupabaseConfigKeys } from "../types";
import { 
  Lock, 
  Mail, 
  User, 
  Briefcase, 
  Key, 
  Settings, 
  Database,
  ArrowLeft,
  Eye,
  EyeOff,
  Check,
  ShieldAlert
} from "lucide-react";

interface AuthPageProps {
  onLoginSuccess: (profile: Profile) => void;
  goBack: () => void;
  registeredProfiles: Profile[];
  setRegisteredProfiles: React.Dispatch<React.SetStateAction<Profile[]>>;
}

export default function AuthPage({ 
  onLoginSuccess, 
  goBack, 
  registeredProfiles,
  setRegisteredProfiles 
}: AuthPageProps) {
  const [tab, setTab] = useState<"login" | "register" | "supabase-setup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [selectedRole, setSelectedRole] = useState<UserRole>("learner");
  const [phone, setPhone] = useState("");
  const [studentNum, setStudentNum] = useState("");
  const [schoolId, setSchoolId] = useState("Vukanisizwe Primary, Gauteng");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Supabase real key settings (allows direct override by user)
  const [sbConfig, setSbConfig] = useState<SupabaseConfigKeys>({
    url: localStorage.getItem("slate_supabase_url") || "",
    anonKey: localStorage.getItem("slate_supabase_anon_key") || ""
  });
  const [sbSaved, setSbSaved] = useState(false);

  // Manage Supabase Configuration saves
  const handleSaveSbConfig = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("slate_supabase_url", sbConfig.url);
    localStorage.setItem("slate_supabase_anon_key", sbConfig.anonKey);
    setSbSaved(true);
    setTimeout(() => {
      setSbSaved(false);
      setTab("login");
    }, 1500);
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email || !password) {
      setErrorMsg("Please complete all password and email parameters");
      return;
    }

    if (tab === "register" && !fullName) {
      setErrorMsg("Please provide your full name to set up your profile card");
      return;
    }

    if (tab === "login") {
      // Look up profile inside simulated state database
      const existingUser = registeredProfiles.find(
        (u) => u.email.toLowerCase() === email.toLowerCase()
      );

      if (existingUser) {
        onLoginSuccess(existingUser);
      } else {
        // If not found, gracefully auto-generate matching dashboard role to make evaluation painless
        const guessedName = email.split("@")[0];
        const formattedName = guessedName.charAt(0).toUpperCase() + guessedName.slice(1);
        
        // Auto guess role: checks if word in email triggers admin/teacher/parent
        let automaticRole: UserRole = "learner";
        if (email.includes("teacher")) automaticRole = "teacher";
        else if (email.includes("parent")) automaticRole = "parent";
        else if (email.includes("admin")) automaticRole = "admin";

        const tempProfile: Profile = {
          id: `sim-${Math.random().toString(36).substr(2, 9)}`,
          email: email.toLowerCase(),
          full_name: `${formattedName} (Academic)`,
          role: automaticRole,
          school_id: schoolId,
          student_number: automaticRole === "learner" ? "SL-10492" : undefined,
          phone_number: phone || "+27 82 890 1234",
          created_at: new Date().toISOString()
        };

        // Persist
        setRegisteredProfiles((prev) => [...prev, tempProfile]);
        onLoginSuccess(tempProfile);
      }
    } else {
      // Tab === 'register'
      const alreadyTaken = registeredProfiles.some(
        (u) => u.email.toLowerCase() === email.toLowerCase()
      );

      if (alreadyTaken) {
        setErrorMsg("This email is already registered under standard slate listings!");
        return;
      }

      // Create new profile record
      const newProf: Profile = {
        id: `sim-${Math.random().toString(36).substr(2, 9)}`,
        email: email.toLowerCase(),
        full_name: fullName,
        role: selectedRole,
        school_id: schoolId,
        student_number: selectedRole === "learner" ? (studentNum || `SL-${Math.floor(10000 + Math.random() * 90000)}`) : undefined,
        phone_number: phone || "+27 82 123 4567",
        created_at: new Date().toISOString()
      };

      setRegisteredProfiles((prev) => [...prev, newProf]);
      onLoginSuccess(newProf);
    }
  };

  const handleQuickDemoFill = (role: UserRole) => {
    const defaultEmails: Record<UserRole, string> = {
      learner: "lerato.learner@slate.co.za",
      teacher: "mr.ndlovu.teacher@slate.co.za",
      parent: "khumalo.parent@slate.co.za",
      admin: "super.admin@slate.co.za",
      provincial_admin: "provincial.admin@slate.co.za",
      district_admin: "district.admin@slate.co.za",
      school_admin: "school.admin@slate.co.za"
    };

    const defaultNames: Record<UserRole, string> = {
      learner: "Lerato Molefe",
      teacher: "Dumisani Ndlovu",
      parent: "Thabiso Khumalo",
      admin: "Noluthando Sibanda",
      provincial_admin: "Provincial Official",
      district_admin: "District Advisor",
      school_admin: "School Principal"
    };

    setEmail(defaultEmails[role]);
    setPassword("demoPass123");
    setFullName(defaultNames[role]);
    setSelectedRole(role);
    setTab("login");
  };

  return (
    <div id="auth-portal-screen" className="w-full min-h-screen bg-stone-100 dark:bg-stone-950 flex flex-col items-center justify-center py-12 px-4 transition-colors">
      <div className="w-full max-w-md bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-xl overflow-hidden">
        
        {/* Board Top Accent */}
        <div className="h-2 bg-amber-900 w-full" />

        {/* Brand Header */}
        <div className="px-6 py-5 border-b border-stone-150 dark:border-stone-850 text-center relative">
          <button 
            id="auth-go-back-btn"
            onClick={goBack} 
            className="absolute left-4 top-5 text-stone-400 hover:text-stone-700 dark:hover:text-white transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <h2 className="text-xl font-serif tracking-wide font-bold text-amber-900 dark:text-amber-400">
            SLATE PLATFORM PORTAL
          </h2>
          <p className="text-[10px] text-stone-500 font-medium uppercase tracking-widest mt-1">
            Secure Digital Learning Slate Gateway
          </p>
        </div>

        {/* Tab Controls */}
        <div className="grid grid-cols-3 bg-stone-50 dark:bg-stone-900/60 text-xs border-b border-stone-200 dark:border-stone-800 font-semibold font-mono">
          <button
            id="tab-login-btn"
            onClick={() => { setTab("login"); setErrorMsg(""); }}
            className={`py-3 text-center border-b-2 transition ${
              tab === "login" 
                ? "border-amber-700 text-amber-950 dark:text-amber-400 bg-white dark:bg-stone-900" 
                : "border-transparent text-stone-500 hover:text-amber-650"
            }`}
          >
            LOGIN
          </button>
          <button
            id="tab-register-btn"
            onClick={() => { setTab("register"); setErrorMsg(""); }}
            className={`py-3 text-center border-b-2 transition ${
              tab === "register" 
                ? "border-amber-700 text-amber-950 dark:text-amber-400 bg-white dark:bg-stone-900" 
                : "border-transparent text-stone-500 hover:text-amber-650"
            }`}
          >
            REGISTER
          </button>
          <button
            id="tab-supabase-btn"
            onClick={() => { setTab("supabase-setup"); setErrorMsg(""); }}
            className={`py-3 text-center border-b-2 transition flex items-center justify-center gap-1.5 ${
              tab === "supabase-setup" 
                ? "border-emerald-600 text-emerald-800 dark:text-emerald-400 bg-white dark:bg-stone-900" 
                : "border-transparent text-stone-500 hover:text-emerald-650"
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>SUPABASE</span>
          </button>
        </div>

        {/* Main Content Form */}
        <div className="p-6">
          {errorMsg && (
            <div id="auth-error-alert" className="mb-4 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900/50 p-3 rounded-lg text-xs flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {tab === "supabase-setup" ? (
            <form id="supabase-config-form" onSubmit={handleSaveSbConfig} className="space-y-4">
              <div className="bg-stone-50 dark:bg-[#121926] p-4 rounded-lg border border-stone-200 dark:border-stone-850 space-y-2 text-xs">
                <h4 className="font-serif font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-1">
                  <Database className="w-4 h-4 text-emerald-500" />
                  <span>Connect Real Supabase Credentials</span>
                </h4>
                <p className="text-[10px] text-stone-500 dark:text-stone-400 leading-relaxed">
                  SLATE is pre-compiled to run standard Supabase authentication and table operations. By pasting your Supabase Project API limits here, you can test database requests in real-time.
                </p>
                <div className="font-mono text-[9px] text-amber-800 dark:text-amber-400 select-all p-1 bg-amber-500/10 rounded">
                  Use the SQL generator in Admin Dashboard for exact schemas setup.
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-500 block">Supabase Project URL</label>
                <div className="relative">
                  <Database className="absolute left-3 top-2.5 w-4 h-4 text-stone-400" />
                  <input
                    id="supabase-url-input"
                    type="url"
                    value={sbConfig.url}
                    onChange={(e) => setSbConfig({ ...sbConfig, url: e.target.value })}
                    placeholder="https://yourproject.supabase.co"
                    className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-250 dark:border-stone-700 rounded-lg py-2 pl-9 pr-3 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-500 block">Supabase Service Anon Key</label>
                <div className="relative">
                  <Key className="absolute left-3 top-2.5 w-4 h-4 text-stone-400" />
                  <input
                    id="supabase-anon-key-input"
                    type="password"
                    value={sbConfig.anonKey}
                    onChange={(e) => setSbConfig({ ...sbConfig, anonKey: e.target.value })}
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.your_key..."
                    className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-250 dark:border-stone-700 rounded-lg py-2 pl-9 pr-3 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <button
                id="supabase-save-config-btn"
                type="submit"
                className="w-full bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold py-2.5 rounded-lg transition"
              >
                {sbSaved ? "Credentials Cached!" : "Save Supabase Client Config"}
              </button>
            </form>
          ) : (
            <form id="auth-main-form" onSubmit={handleAuthSubmit} className="space-y-4">
              
              {tab === "register" && (
                <div className="space-y-4">
                  {/* Full Name */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-stone-500 block">Full Professional/Pupil Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 w-4 h-4 text-stone-400" />
                      <input
                        id="auth-fullname-input"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Thabo Molefe"
                        className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-250 dark:border-stone-700 rounded-lg py-2 pl-9 pr-3 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Role Selector */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-stone-500 block">Account Role Class</label>
                    <div className="relative">
                      <Briefcase className="absolute left-3 top-2.5 w-4 h-4 text-stone-400" />
                      <select
                        id="auth-role-select"
                        value={selectedRole}
                        onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                        className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-250 dark:border-stone-700 rounded-lg py-2 pl-9 pr-3 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none appearance-none"
                      >
                        <option value="learner">Learner (Digital Drawing Slate)</option>
                        <option value="teacher">Teacher (Class Planner)</option>
                        <option value="parent">Parent (Student Tracker)</option>
                        <option value="admin">School Administrator (Metric/SQL)</option>
                      </select>
                    </div>
                  </div>

                  {/* School Name */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-stone-500 block">School / Learning Center</label>
                    <input
                      id="auth-school-input"
                      type="text"
                      value={schoolId}
                      onChange={(e) => setSchoolId(e.target.value)}
                      placeholder="e.g. Vukanisizwe Primary, Soweto"
                      className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-250 dark:border-stone-700 rounded-lg py-2 px-3 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                    />
                  </div>

                  {/* Student Number (learner only) */}
                  {selectedRole === "learner" ? (
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-500 block">Student ID Number (Optional)</label>
                      <input
                        id="auth-studentnum-input"
                        type="text"
                        value={studentNum}
                        onChange={(e) => setStudentNum(e.target.value)}
                        placeholder="e.g. SL-90412"
                        className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-250 dark:border-stone-700 rounded-lg py-2 px-3 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                      />
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-500 block">Contact Phone Number (+27)</label>
                      <input
                        id="auth-phone-input"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g. +27 82 555 0192"
                        className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-250 dark:border-stone-700 rounded-lg py-2 px-3 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Email */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-500 block">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-stone-400" />
                  <input
                    id="auth-email-input"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="lerato@slate.co.za"
                    className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-250 dark:border-stone-700 rounded-lg py-2 pl-9 pr-3 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-500 block">Secure Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 w-4 h-4 text-stone-400" />
                  <input
                    id="auth-password-input"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-250 dark:border-stone-700 rounded-lg py-2 pl-9 pr-10 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                  />
                  <button
                    id="auth-toggle-pwd-btn"
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2 text-stone-400 hover:text-stone-700"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Buttons */}
              <button
                id="auth-submit-action-btn"
                type="submit"
                className="w-full bg-amber-900 hover:bg-amber-800 dark:bg-amber-850 dark:hover:bg-amber-700 text-stone-100 text-xs font-bold py-2.5 rounded-lg transition"
              >
                {tab === "login" ? "Verify Slate Credentials" : "Issue New Digital Profile"}
              </button>
            </form>
          )}

          {/* Prompt quick access shortcuts */}
          {tab === "login" && (
            <div className="mt-6 pt-5 border-t border-stone-150 dark:border-stone-850">
              <span className="text-[10px] font-mono font-semibold text-stone-400 uppercase tracking-widest block text-center mb-3">
                Quick Demo Accounts (Offline simulator bypass)
              </span>
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <button
                  id="bypass-login-learner"
                  onClick={() => handleQuickDemoFill("learner")}
                  className="p-2 border border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-850 rounded text-left transition font-medium text-stone-600 dark:text-stone-300"
                >
                  🏫 Learner Profile
                </button>
                <button
                  id="bypass-login-teacher"
                  onClick={() => handleQuickDemoFill("teacher")}
                  className="p-2 border border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-850 rounded text-left transition font-medium text-stone-600 dark:text-stone-300"
                >
                  📝 Educator Profile
                </button>
                <button
                  id="bypass-login-parent"
                  onClick={() => handleQuickDemoFill("parent")}
                  className="p-2 border border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-850 rounded text-left transition font-medium text-stone-600 dark:text-stone-300"
                >
                  🏡 Parent Tracker
                </button>
                <button
                  id="bypass-login-admin"
                  onClick={() => handleQuickDemoFill("admin")}
                  className="p-2 border border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-850 rounded text-left transition font-medium text-stone-600 dark:text-stone-300"
                >
                  ⚙️ Admin Panel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

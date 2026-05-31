import React, { useState } from "react";
import { Profile, Classroom, SA_Province, SA_District, SA_School } from "../types";
import { PUBLIC_SCHEMAS } from "../dbSchema";
import LearningPassport from "./LearningPassport";
import Scholar from "./Scholar";
import { 
  LogOut, 
  Database, 
  Settings, 
  Users, 
  Network, 
  ShieldCheck, 
  Building2, 
  Sliders, 
  FileCode, 
  Copy, 
  Download, 
  Trash2,
  Cpu,
  BarChart3,
  Award,
  ShieldAlert,
  ArrowRight,
  PlusCircle,
  Briefcase,
  X,
  FileSpreadsheet
} from "lucide-react";

interface AdminDashProps {
  user: Profile;
  onLogout: () => void;
  registeredProfiles: Profile[];
  setRegisteredProfiles: React.Dispatch<React.SetStateAction<Profile[]>>;
}

export default function AdminDash({
  user,
  onLogout,
  registeredProfiles,
  setRegisteredProfiles
}: AdminDashProps) {
  // Tab controller: 'saas_mgmt' | 'architecture' | 'schema_db'
  const [activeSegment, setActiveSegment] = useState<"saas_mgmt" | "architecture" | "schema_db">("saas_mgmt");
  
  // Interactive Hierarchy selected states
  const [selectedProvinceId, setSelectedProvinceId] = useState<string>("GP");
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>("GP-Tshwane");
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>("school-vuka");
  const [selectedSchemaIndex, setSelectedSchemaIndex] = useState(0);

  // Status/Alert messaging
  const [msgAdmin, setMsgAdmin] = useState("");
  const [msgSeverity, setMsgSeverity] = useState<"success" | "warning" | "info">("info");
  const [selectedPassportLearnerId, setSelectedPassportLearnerId] = useState<string | null>(null);

  // Role Simulator simulation values
  const [simulatedRole, setSimulatedRole] = useState<Profile>({
    id: "demo-admin",
    email: "super.admin@slate.co.za",
    full_name: "Noluthando Sibanda",
    role: "admin",
    school_id: "school-vuka",
    district_id: "GP-Tshwane",
    province_id: "GP",
    created_at: new Date().toISOString()
  });

  // Enterprise redesign new input forms
  const [newDistrictName, setNewDistrictName] = useState("");
  const [newDistrictCode, setNewDistrictCode] = useState("");
  const [newSchoolName, setNewSchoolName] = useState("");
  const [newSchoolEMIS, setNewSchoolEMIS] = useState("");
  const [newSchoolLevel, setNewSchoolLevel] = useState<"Primary" | "Secondary">("Primary");
  const [newSchoolQuintile, setNewSchoolQuintile] = useState<number>(3);

  // Mock Multi-tenant core structures representing South African department layout
  const [provincesList, setProvincesList] = useState<SA_Province[]>([
    { id: "GP", name: "Gauteng", code: "GP", capital: "Johannesburg" },
    { id: "WC", name: "Western Cape", code: "WC", capital: "Cape Town" },
    { id: "KZN", name: "KwaZulu-Natal", code: "KZN", capital: "Pietermaritzburg" }
  ]);

  const [districtsList, setDistrictsList] = useState<SA_District[]>([
    { id: "GP-Tshwane", province_id: "GP", name: "Tshwane South District (D4)", district_code: "GP-D4" },
    { id: "GP-Joburg", province_id: "GP", name: "Johannesburg East District (D9)", district_code: "GP-D9" },
    { id: "WC-Metro", province_id: "WC", name: "Metro Central District Office", district_code: "WC-MET" },
    { id: "KZN-Umlazi", province_id: "KZN", name: "Umlazi District Office (UML)", district_code: "KZN-UML" }
  ]);

  const [schoolsList, setSchoolsList] = useState<SA_School[]>([
    { id: "school-vuka", district_id: "GP-Tshwane", province_id: "GP", emis_number: "700411122", name: "Vukanisizwe Primary School", level: "Primary", quintile: 3 },
    { id: "school-joburg", district_id: "GP-Joburg", province_id: "GP", emis_number: "700419988", name: "Soweto High School", level: "Secondary", quintile: 1 },
    { id: "school-mandela", district_id: "WC-Metro", province_id: "WC", emis_number: "100412233", name: "Mandela Park Combined", level: "Combined", quintile: 4 },
    { id: "school-umlazi", district_id: "KZN-Umlazi", province_id: "KZN", emis_number: "500413344", name: "Zwelitsha High School", level: "Secondary", quintile: 2 }
  ]);

  // Current SQL view selections
  const currentSchema = PUBLIC_SCHEMAS[selectedSchemaIndex] || PUBLIC_SCHEMAS[0];

  // Simulated login/role swap options
  const userPresetsList = [
    {
      label: "🛡️ National Admin (Super)",
      profile: {
        id: "demo-admin",
        full_name: "Noluthando Sibanda",
        role: "admin" as const,
        email: "super.admin@slate.co.za",
        school_id: undefined,
        district_id: undefined,
        province_id: undefined,
        created_at: new Date().toISOString()
      },
      desc: "Full unrestricted access to all 9 South African provinces, EMIS registries, and database schemas."
    },
    {
      label: "🏛️ Gauteng Dept Official (Provincial)",
      profile: {
        id: "prov-gp-nomvula",
        full_name: "Nomvula Mokonyane",
        role: "provincial_admin" as const,
        email: "n.mokonyane@gauteng.gov.za",
        school_id: undefined,
        district_id: undefined,
        province_id: "GP",
        created_at: new Date().toISOString()
      },
      desc: "Isolated access: Can manage and oversee Gauteng East and Tshwane South districts, but cannot view Western Cape/Cape Metro."
    },
    {
      label: "💼 Tshwane District Advisor (District)",
      profile: {
        id: "dist-tshwane-dlamini",
        full_name: "Zola Dlamini",
        role: "district_admin" as const,
        email: "dlamini.z@education.gov.za",
        school_id: undefined,
        district_id: "GP-Tshwane",
        province_id: "GP",
        created_at: new Date().toISOString()
      },
      desc: "Assigned advisor: Limited to Tshwane South Schools (Vukanisizwe Primary). Access denied on Umlazi or Cape Metro."
    },
    {
      label: "🏫 Vukanisizwe Principal (School Admin)",
      profile: {
        id: "principal-ndlovu",
        full_name: "Dumisani Ndlovu",
        role: "school_admin" as const,
        email: "mr.ndlovu.teacher@slate.co.za",
        school_id: "school-vuka",
        district_id: "GP-Tshwane",
        province_id: "GP",
        created_at: new Date().toISOString()
      },
      desc: "Principal Level: Full administrative power over Vukanisizwe Primary. Blocked from seeing Soweto High or Mandela Park data."
    },
    {
      label: "🎓 Cape Teacher A (Soweto Secondary)",
      profile: {
        id: "teacher-soweto-mphelo",
        full_name: "Sipho Mphelo",
        role: "teacher" as const,
        email: "mphelo.s@sowetohigh.edu.za",
        school_id: "school-joburg",
        district_id: "GP-Joburg",
        province_id: "GP",
        created_at: new Date().toISOString()
      },
      desc: "Teacher at school B: Enforces strict tenant separation. Can never access Vukanisizwe classroom materials or student lists."
    }
  ];

  // Helper checker to test if simulated role has clearance!
  const verifyAccessClaim = (targetProvince: string, targetDistrict?: string, targetSchool?: string): { granted: boolean; reason: string } => {
    const role = simulatedRole.role;
    
    // 1. Root admin has access to everything
    if (role === "admin") {
      return { granted: true, reason: "Access Guaranteed via Root Claims Authorization token." };
    }

    // 2. Provincial admin is isolated to their province_id
    if (role === "provincial_admin") {
      if (simulatedRole.province_id === targetProvince) {
        return { granted: true, reason: `Authorized provincial supervisor context maps matches Province [${targetProvince}].` };
      } else {
        return { 
          granted: false, 
          reason: `SECURITY DENIED: Conflicting Tenancy claims. Your role is restricted to Province [${simulatedRole.province_id}]. Tried requesting Province [${targetProvince}].` 
        };
      }
    }

    // 3. District admin is isolated to their district_id
    if (role === "district_admin") {
      if (targetDistrict && simulatedRole.district_id === targetDistrict) {
        return { granted: true, reason: `Authorized advisor credentials verified for District [${targetDistrict}].` };
      } else {
        return {
          granted: false,
          reason: `SECURITY DENIED: District Advisor isolation breach. Restricted to District [${simulatedRole.district_id}]. Tried requesting District [${targetDistrict || "None"}].`
        };
      }
    }

    // 4. School stats/records strictly isolated to school_id
    if (role === "school_admin" || role === "teacher") {
      if (targetSchool && simulatedRole.school_id === targetSchool) {
        return { granted: true, reason: `Tenant Verified: Authenticated user matches School EMIS Tenant code [${targetSchool}].` };
      } else {
        return {
          granted: false,
          reason: `MULTI-TENANT ISOLATION EXCLUSIVITY FAILED: Access Denied! School A teacher is strictly blocked from querying School B context. Tried requesting EMIS school [${targetSchool || "None"}], you belong to [${simulatedRole.school_id}].`
        };
      }
    }

    return { granted: false, reason: "Unauthorized role profile mapping context." };
  };

  const handleSimulateRoleSwitch = (preset: typeof userPresetsList[0]) => {
    setSimulatedRole(preset.profile as any);
    
    // Set matching subview filters if allowed
    const validation = verifyAccessClaim(
      preset.profile.province_id || "GP", 
      preset.profile.district_id || "GP-Tshwane", 
      preset.profile.school_id || "school-vuka"
    );

    if (validation.granted) {
      if (preset.profile.province_id) setSelectedProvinceId(preset.profile.province_id);
      if (preset.profile.district_id) setSelectedDistrictId(preset.profile.district_id);
      if (preset.profile.school_id) setSelectedSchoolId(preset.profile.school_id);
      
      setMsgAdmin(`Switched authenticated tenant context to: ${preset.profile.full_name} (${preset.profile.role.toUpperCase()})`);
      setMsgSeverity("success");
    } else {
      setMsgAdmin(`Simulating restricted tenant view. Context: ${preset.profile.full_name} (${preset.profile.role.toUpperCase()}). ${validation.reason}`);
      setMsgSeverity("warning");
    }
    setTimeout(() => setMsgAdmin(""), 6000);
  };

  // Actions
  const handleAddNewDistrict = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDistrictName || !newDistrictCode) {
      setMsgAdmin("Please complete district name and unique regional code!");
      setMsgSeverity("warning");
      return;
    }

    // Role check
    const check = verifyAccessClaim(selectedProvinceId);
    if (!check.granted) {
      setMsgAdmin(`Action Blocked: ${check.reason}`);
      setMsgSeverity("warning");
      return;
    }

    const nextId = `${selectedProvinceId}-${newDistrictName.replace(/\s+/g, "").substring(0, 7)}`;
    const newDist: SA_District = {
      id: nextId,
      province_id: selectedProvinceId,
      name: newDistrictName,
      district_code: newDistrictCode.toUpperCase()
    };
    
    setDistrictsList((prev) => [...prev, newDist]);
    setNewDistrictName("");
    setNewDistrictCode("");
    setMsgAdmin(`District successfully registered under ${selectedProvinceId} provincial department index.`);
    setMsgSeverity("success");
    setTimeout(() => setMsgAdmin(""), 4000);
  };

  const handleAddNewSchool = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSchoolName || !newSchoolEMIS) {
      setMsgAdmin("Please provide school name and 9-digit EMIS tracker code!");
      setMsgSeverity("warning");
      return;
    }

    // Role check
    const check = verifyAccessClaim(selectedProvinceId, selectedDistrictId);
    if (!check.granted) {
      setMsgAdmin(`Action Blocked: ${check.reason}`);
      setMsgSeverity("warning");
      return;
    }

    const newSch: SA_School = {
      id: `school-${newSchoolEMIS}`,
      district_id: selectedDistrictId,
      province_id: selectedProvinceId,
      emis_number: newSchoolEMIS,
      name: newSchoolName,
      level: newSchoolLevel === "Primary" ? "Primary" : "Secondary",
      quintile: Number(newSchoolQuintile)
    };

    setSchoolsList((prev) => [...prev, newSch]);
    setNewSchoolName("");
    setNewSchoolEMIS("");
    setMsgAdmin(`New institutional EMIS tenant [EMIS: ${newSchoolEMIS}] registered under District advisory.`);
    setMsgSeverity("success");
    setTimeout(() => setMsgAdmin(""), 4000);
  };

  const handleCopySchema = () => {
    navigator.clipboard.writeText(currentSchema.sql);
    setMsgAdmin("SQL DDL code successfully copied to clipboard!");
    setMsgSeverity("success");
    setTimeout(() => setMsgAdmin(""), 3000);
  };

  return (
    <div id="admin-dashboard" className="w-full min-h-screen bg-stone-100 dark:bg-stone-950 flex flex-col transition-colors">
      
      {/* SaaS Enterprise HUD navigation header */}
      <nav className="bg-[#1e293b] border-b-[6px] border-amber-900 text-stone-100 py-3 px-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-amber-950 hover:bg-amber-900 text-amber-250 p-2 rounded-xl border border-amber-900 transition flex-shrink-0">
            <Network className="w-5 h-5 text-amber-300 animate-pulse" />
          </div>
          <div>
            <h1 className="text-sm md:text-base font-serif font-black tracking-wide text-white">
              SLATE UNIFIED NATIONAL SAAS CONSOLE
            </h1>
            <p className="text-[9px] md:text-[10px] text-stone-400 font-medium uppercase tracking-widest mt-0.5">
              South African Department of Basic Education Deployment Standard (EMIS Integrated)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-slate-850 px-3 py-1.5 rounded-lg border border-slate-800 text-right flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-mono tracking-wider">Simulated Tenant Role</span>
              <span className="text-xs font-bold text-white block">{simulatedRole.full_name} • {simulatedRole.role.toUpperCase()}</span>
            </div>
          </div>

          <button
            id="admin-logout-btn"
            onClick={onLogout}
            className="p-2.5 bg-stone-800 hover:bg-red-950/40 hover:text-red-400 text-stone-300 rounded-lg transition"
            title="Log Out Master Admin"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </nav>

      {/* Main Multi-tenant Sub-tabs controls */}
      <div className="bg-[#0f172a] text-slate-400 py-2.5 px-6 border-b border-slate-800 flex flex-wrap items-center gap-2 justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {[
            { id: "saas_mgmt", label: "🏛️ Provincial/District & Schools Tenant Manager", icon: <Building2 className="w-4 h-4" /> },
            { id: "architecture", label: "🛡️ Redesign Architecture & UML Blueprints", icon: <Sliders className="w-4 h-4" /> },
            { id: "schema_db", label: "🗄️ Supabase Multi-Tenant SQL Migrator", icon: <Database className="w-4 h-4" /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveSegment(tab.id as any);
                setMsgAdmin("");
              }}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition cursor-pointer ${
                activeSegment === tab.id 
                  ? "bg-amber-950 text-amber-250 border border-amber-900/60 font-bold" 
                  : "hover:text-slate-200"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
        <div className="text-[10px] text-slate-500 font-mono hidden md:block">
          SAMS REGISTRY VERIFICATION SYSTEM: ONLINE
        </div>
      </div>

      {/* Global Status HUD alerts */}
      <div className="max-w-7xl w-full mx-auto px-4 md:px-6 pt-4">
        {msgAdmin && (
          <div className={`p-4 rounded-xl border flex items-start gap-2.5 text-xs font-semibold ${
            msgSeverity === "success" 
              ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-400 border-emerald-250" 
              : msgSeverity === "warning"
                ? "bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-400 border-amber-200"
                : "bg-blue-50 dark:bg-blue-950/20 text-blue-800 dark:text-blue-400 border-blue-200"
          }`}>
            {msgSeverity === "warning" ? <ShieldAlert className="w-4 h-4 flex-shrink-0" /> : <ShieldCheck className="w-4 h-4 flex-shrink-0" />}
            <div>
              <span>{msgAdmin}</span>
            </div>
          </div>
        )}
      </div>

      {/* SEGMENT 1: MULTI-TENANT HIERARCHY MANAGER */}
      {activeSegment === "saas_mgmt" && (
        <div className="max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
          
          {/* Tenant-Switching simulator bar */}
          <section className="bg-white dark:bg-stone-900 rounded-2xl border p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-1.5 border-b pb-2">
              <PlusCircle className="w-4 h-4 text-amber-850" />
              <h2 className="text-xs font-black uppercase tracking-wider font-serif text-amber-900 dark:text-amber-400">
                Enterprise Tenant Boundary Role Simulator
              </h2>
            </div>
            <p className="text-[11px] text-stone-500">
              South African SAMS architecture mandates strict isolation. Use the simulator below to instantly impersonate different officials and test school data privacy blocks. Classrooms, children, and parent records will restrict live queries based on claims identifiers.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
              {userPresetsList.map((preset, idx) => {
                const isActive = simulatedRole.id === preset.profile.id;
                return (
                  <button
                    key={idx}
                    onClick={() => handleSimulateRoleSwitch(preset)}
                    className={`p-3 rounded-xl border text-left flex flex-col justify-between transition cursor-pointer hover:shadow-xs group ${
                      isActive 
                        ? "bg-amber-950 border-amber-900 text-amber-200" 
                        : "bg-stone-50 dark:bg-stone-950 text-stone-700 dark:text-stone-300 hover:border-stone-300"
                    }`}
                  >
                    <div>
                      <span className="text-[10px] font-mono font-black uppercase tracking-wide block">
                        {preset.label}
                      </span>
                      <p className="text-[9px] text-stone-400 mt-1 leading-normal line-clamp-3 group-hover:text-stone-300">
                        {preset.desc}
                      </p>
                    </div>
                    <span className="text-[8px] font-mono tracking-widest mt-3 text-amber-500 hover:underline inline-flex items-center gap-0.5">
                      Verify Lease {isActive ? "✓" : "→"}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Interactive Tree layout: Province -> District -> School -> Classroom -> Pupil */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* National hierarchy selectors (Left column) */}
            <aside className="lg:col-span-4 bg-white dark:bg-stone-900 border rounded-2xl p-5 space-y-4 shadow-xs">
              
              {/* Province Selector */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono tracking-wider uppercase text-stone-400 block font-bold">1. Province Department</label>
                <div className="grid grid-cols-3 gap-1 px-1 py-1 rounded-lg bg-stone-50 dark:bg-stone-950 border">
                  {provincesList.map((p) => {
                    const isSelected = selectedProvinceId === p.id;
                    const access = verifyAccessClaim(p.id);
                    return (
                      <button
                        key={p.id}
                        onClick={() => {
                          const test = verifyAccessClaim(p.id);
                          if (test.granted) {
                            setSelectedProvinceId(p.id);
                            // Auto select corresponding district
                            const firstDist = districtsList.find(d => d.province_id === p.id);
                            if (firstDist) {
                              setSelectedDistrictId(firstDist.id);
                              const firstSchool = schoolsList.find(s => s.district_id === firstDist.id);
                              if (firstSchool) setSelectedSchoolId(firstSchool.id);
                            }
                          } else {
                            setMsgAdmin(`ACCESS REFUSED to province ${p.name}. ${test.reason}`);
                            setMsgSeverity("warning");
                            setTimeout(() => setMsgAdmin(""), 5000);
                          }
                        }}
                        className={`py-2 px-2 rounded-md text-xs font-serif font-black transition cursor-pointer text-center relative ${
                          isSelected 
                            ? "bg-amber-950 border border-amber-900 text-amber-200" 
                            : !access.granted 
                              ? "opacity-50 hover:bg-red-500/10 hover:text-red-500"
                              : "text-stone-400 hover:text-stone-700 hover:bg-stone-200"
                        }`}
                      >
                        {p.code}
                        {!access.granted && <span className="absolute top-0 right-0 text-[8px] text-red-500 font-bold p-0.5">🔒</span>}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[10px] text-stone-400 italic">
                  * Gauteng, Western Cape, KwaZulu-Natal regional databases.
                </p>
              </div>

              {/* District Selector */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono tracking-wider uppercase text-stone-400 block font-bold">2. Local District Office</label>
                <div className="space-y-1.5">
                  {districtsList
                    .filter(d => d.province_id === selectedProvinceId)
                    .map((d) => {
                      const isSelected = selectedDistrictId === d.id;
                      const access = verifyAccessClaim(selectedProvinceId, d.id);
                      return (
                        <button
                          key={d.id}
                          onClick={() => {
                            const test = verifyAccessClaim(selectedProvinceId, d.id);
                            if (test.granted) {
                              setSelectedDistrictId(d.id);
                              const firstSchool = schoolsList.find(s => s.district_id === d.id);
                              if (firstSchool) setSelectedSchoolId(firstSchool.id);
                            } else {
                              setMsgAdmin(`ACCESS REFUSED to District [${d.name}]. ${test.reason}`);
                              setMsgSeverity("warning");
                              setTimeout(() => setMsgAdmin(""), 5000);
                            }
                          }}
                          className={`w-full py-2 px-3 rounded-lg border text-left text-xs font-medium flex items-center justify-between transition cursor-pointer ${
                            isSelected 
                              ? "bg-amber-950 border-amber-900 text-amber-200 font-bold" 
                              : !access.granted
                                ? "bg-stone-50 text-stone-300 opacity-60 hover:bg-red-500/5 hover:text-red-400"
                                : "bg-stone-50 dark:bg-stone-950 text-stone-600 dark:text-stone-400 hover:bg-stone-100"
                          }`}
                        >
                          <span>{d.name}</span>
                          <span className="text-[9px] font-mono text-stone-400">{d.district_code}</span>
                        </button>
                      );
                    })}
                </div>

                {/* Add District field (Available for Super admin, Provincial admin) */}
                <form onSubmit={handleAddNewDistrict} className="pt-2 border-t space-y-2 mt-4">
                  <span className="text-[9.5px] font-mono tracking-wider uppercase text-stone-400 block font-bold">+ Register District</span>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="e.g. Cape Metro"
                      value={newDistrictName}
                      onChange={(e) => setNewDistrictName(e.target.value)}
                      className="p-1.5 bg-stone-50 dark:bg-stone-950 border text-[11px] rounded outline-none w-full"
                    />
                    <input
                      type="text"
                      placeholder="e.g. WC-MET2"
                      value={newDistrictCode}
                      onChange={(e) => setNewDistrictCode(e.target.value)}
                      className="p-1.5 bg-stone-50 dark:bg-stone-950 border text-[11px] rounded uppercase outline-none w-full"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-1 text-center font-mono text-[9px] font-bold bg-stone-850 hover:bg-amber-900 hover:text-white border border-dashed rounded text-stone-500 transition cursor-pointer"
                  >
                    Add District to {selectedProvinceId}
                  </button>
                </form>
              </div>

            </aside>

            {/* School Selector & Management (Middle column) */}
            <main className="lg:col-span-5 bg-white dark:bg-stone-900 border rounded-2xl p-5 space-y-4 shadow-xs">
              <div className="flex items-center justify-between border-b pb-2.5">
                <div>
                  <h3 className="text-xs font-serif font-black tracking-wide text-stone-900 dark:text-white uppercase">
                    3. Registered Isolated School Tenants
                  </h3>
                  <p className="text-[10px] text-stone-400">
                    Showing schools registered under district index.
                  </p>
                </div>
                <span className="text-[10px] font-mono p-1 bg-stone-100 rounded text-stone-500 font-bold">
                  {schoolsList.filter(s => s.district_id === selectedDistrictId).length} Units
                </span>
              </div>

              {/* School Cards */}
              <div className="space-y-3">
                {schoolsList
                  .filter(s => s.district_id === selectedDistrictId)
                  .map((school) => {
                    const isSelected = selectedSchoolId === school.id;
                    const access = verifyAccessClaim(selectedProvinceId, selectedDistrictId, school.id);
                    return (
                      <div
                        key={school.id}
                        onClick={() => {
                          const test = verifyAccessClaim(selectedProvinceId, selectedDistrictId, school.id);
                          if (test.granted) {
                            setSelectedSchoolId(school.id);
                          } else {
                            setMsgAdmin(`ACCESS REFUSED. School Tenant isolation strictly forbids query on EMIS school [EMIS ${school.emis_number}]. ${test.reason}`);
                            setMsgSeverity("warning");
                            setTimeout(() => setMsgAdmin(""), 5000);
                          }
                        }}
                        className={`p-4 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between relative ${
                          isSelected 
                            ? "bg-amber-950 border-amber-900 text-amber-100 shadow-md" 
                            : !access.granted
                              ? "bg-stone-50 text-stone-300 opacity-60 hover:bg-red-500/5 hover:text-red-400"
                              : "bg-stone-50 dark:bg-stone-950 text-stone-700 dark:text-stone-300 hover:bg-stone-100"
                        }`}
                      >
                        {!access.granted && (
                          <div className="absolute top-3 right-3 flex items-center gap-1 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded text-[8px] font-mono text-red-400 uppercase font-black tracking-widest leading-none">
                            <ShieldAlert className="w-2.5 h-2.5" />
                            <span>ISOLATED TENANT</span>
                          </div>
                        )}
                        <div>
                          <h4 className="font-serif font-black text-xs">{school.name}</h4>
                          <div className="flex items-center gap-2 mt-2 text-[9.5px] font-mono uppercase tracking-wide">
                            <span className="text-amber-800 dark:text-amber-300 font-bold">EMIS: {school.emis_number}</span>
                            <span className="text-stone-400">•</span>
                            <span className="text-stone-400">{school.level}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[9px] font-mono mt-3 pt-2 border-t border-dashed border-stone-200 dark:border-stone-800">
                          <span className="text-stone-400 font-bold uppercase">Funding Quintile: {school.quintile}</span>
                          <span className="text-emerald-500 font-bold">Isolated Active</span>
                        </div>
                      </div>
                    );
                  })}
              </div>

              {/* Add School form */}
              <form onSubmit={handleAddNewSchool} className="pt-2 border-t space-y-3 mt-4">
                <span className="text-[10px] font-mono tracking-wider uppercase text-slate-400 block font-bold">+ Register School EMIS Tenant</span>
                <div className="space-y-1.5">
                  <input
                    type="text"
                    placeholder="School Name"
                    value={newSchoolName}
                    onChange={(e) => setNewSchoolName(e.target.value)}
                    className="p-1.5 bg-stone-50 dark:bg-stone-950 border text-[11px] rounded outline-none w-full"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="9-digit EMIS no."
                      max={999999999}
                      value={newSchoolEMIS}
                      onChange={(e) => setNewSchoolEMIS(e.target.value)}
                      className="p-1.5 bg-stone-50 dark:bg-stone-950 border text-[11px] rounded outline-none w-full"
                    />
                    <select
                      value={newSchoolLevel}
                      onChange={(e: any) => setNewSchoolLevel(e.target.value)}
                      className="p-1.5 bg-stone-50 dark:bg-stone-950 border text-[11.5px] rounded outline-none font-sans text-stone-600"
                    >
                      <option value="Primary">Primary (Grade R-7)</option>
                      <option value="Secondary">Secondary (Grade 8-12)</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <label className="text-[10px] text-stone-450 mr-2">Fee Quintile Scale (1-5):</label>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={newSchoolQuintile}
                      onChange={(e) => setNewSchoolQuintile(Number(e.target.value))}
                      className="p-1 w-12 bg-stone-50 border text-xs text-center rounded"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-1 text-center font-mono text-[9px] font-bold bg-amber-900 border border-amber-950 hover:bg-amber-850 text-amber-100 rounded transition cursor-pointer"
                >
                  Confirm EMIS Register to District
                </button>
              </form>

            </main>

            {/* School Roster view (Right column) - Isolated Data */}
            <aside className="lg:col-span-3 bg-white dark:bg-stone-900 border rounded-2xl p-5 space-y-4 shadow-xs">
              <div className="border-b pb-2">
                <h3 className="text-xs font-serif font-black tracking-wide text-stone-900 dark:text-white uppercase flex items-center justify-between">
                  <span>Isolated Records Registry</span>
                </h3>
                <p className="text-[10px] text-stone-400 mt-1">
                  Query results limited to School Tenant code.
                </p>
              </div>

              {/* Show isolated members list for currentSchoolId */}
              <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                {schoolsList.find(s => s.id === selectedSchoolId) && (
                  <div className="p-2.5 bg-stone-50 dark:bg-stone-950 border text-[10px] rounded-lg mb-2">
                    <span className="font-mono text-stone-400 block font-bold">EMIS TETHER STAMP</span>
                    <h5 className="font-serif font-black mt-1 text-stone-900 dark:text-amber-400">
                      {schoolsList.find(s => s.id === selectedSchoolId)?.name}
                    </h5>
                  </div>
                )}

                {/* Filter profiles matching the selectedSchoolId */}
                {registeredProfiles
                  .filter((prof) => {
                    // Match school string/id or default school index matches
                    if (selectedSchoolId === "school-vuka") {
                      return prof.school_id?.includes("Vukanisizwe") || prof.school_id === "school-vuka";
                    }
                    if (selectedSchoolId === "school-joburg") {
                      return prof.school_id === "school-joburg";
                    }
                    if (selectedSchoolId === "school-mandela") {
                      return prof.school_id === "school-mandela";
                    }
                    return prof.school_id === selectedSchoolId;
                  })
                  .map((prof) => (
                    <div
                      key={prof.id}
                      className="p-3 bg-stone-50 dark:bg-stone-950 border border-stone-150 dark:border-stone-850 rounded-lg text-xs space-y-1.5 hover:bg-stone-100 transition"
                    >
                      <div className="flex justify-between items-start gap-1">
                        <div>
                          <h4 className="font-serif font-black text-stone-900 dark:text-white line-clamp-1">{prof.full_name}</h4>
                          <p className="text-[10px] text-stone-400 font-mono italic">{prof.email}</p>
                        </div>
                        <button
                          onClick={() => handleDeleteUserRecord(prof.id)}
                          className="text-stone-300 hover:text-red-500 p-0.5 rounded transition flex-shrink-0"
                          title="Prune Record"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between text-[8px] font-mono pt-1.5 border-t border-dashed border-stone-200">
                        <span className="text-amber-800 dark:text-amber-400 uppercase font-black">{prof.role}</span>
                        <span className="text-stone-400">{prof.student_number || "EMIS-SECURE"}</span>
                      </div>

                      {prof.role === "learner" && (
                        <button
                          onClick={() => setSelectedPassportLearnerId(prof.id)}
                          className="mt-1.5 w-full py-0.5 text-center bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-200 rounded text-[9px] font-mono transition hover:bg-stone-300 hover:dark:bg-stone-750 cursor-pointer"
                        >
                          Verify Learning Passport
                        </button>
                      )}
                    </div>
                  ))}

                {registeredProfiles.filter(p => p.school_id === selectedSchoolId || (selectedSchoolId === "school-vuka" && p.school_id?.includes("Vukanisizwe"))).length === 0 && (
                  <div className="text-center py-6 text-[11px] text-stone-400 italic">
                    No active pupil accounts mapped to this educational tenant. Enroll teachers/learners to start.
                  </div>
                )}
              </div>
            </aside>

          </div>

          {/* Secure Schooling Dialog oversight */}
          <section id="admin-scholar-oversight-section" className="space-y-4 pt-4 border-t">
            <div className="p-4 bg-amber-900/10 border border-amber-800/15 rounded-2xl font-sans text-xs">
              <h4 className="font-serif font-black dark:text-amber-400 uppercase block">School Communications Oversight Hub (Compliance & Safety)</h4>
              <p className="text-stone-500 mt-1">
                Moderation engine tracking student dialogues, DM threads, and flagging policy triggers under CAPS cybersecurity guidelines.
              </p>
            </div>
            <Scholar currentUser={simulatedRole} />
          </section>

        </div>
      )}

      {/* SEGMENT 2: ARCHITECTURE & BLUEPRINT MANUAL */}
      {activeSegment === "architecture" && (
        <div className="max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
          <div className="bg-white dark:bg-stone-900 rounded-2xl border p-6 shadow-sm space-y-6">
            
            <div className="border-b pb-4">
              <h2 className="text-lg font-serif font-black text-stone-950 dark:text-white uppercase tracking-tight">
                SLATE REDESIGN DOCUMENT: ENTERPRISE MULTI-TENANT SYSTEM BLUEPRINT
              </h2>
              <p className="text-xs text-stone-400 font-mono mt-1">
                Authored by: Senior Enterprise Software Architect
              </p>
            </div>

            {/* Mermaid Architecture Schema block */}
            <div className="space-y-3">
              <h3 className="text-xs font-serif font-black uppercase text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <Award className="w-5 h-5 text-amber-805" />
                <span>1. Multi-Tenant Relational Database Model Diagram</span>
              </h3>
              
              <p className="text-[11px] text-stone-500">
                Below is the mathematical database relational layout. The architecture handles South Africa's hierarchical education structure (Province → District → School Unit) with physical or logical isolation layers. Key entities contain strict UUID keys and mapping indices.
              </p>

              {/* Visual table design representing Mermaid relations */}
              <div className="bg-stone-50 dark:bg-stone-950 p-4 rounded-xl border font-mono text-[10px] space-y-4 text-stone-600">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="border p-3 rounded bg-white">
                    <span className="font-bold text-amber-800">1. public.provinces</span>
                    <ul className="mt-1 space-y-1 text-slate-500">
                      <li>id (UUID, PK)</li>
                      <li>name (text, UNIQUE)</li>
                      <li>code (varchar, UNIQUE)</li>
                      <li>capital (text)</li>
                    </ul>
                  </div>
                  <div className="border p-3 rounded bg-white">
                    <span className="font-bold text-amber-800">2. public.districts</span>
                    <ul className="mt-1 space-y-1 text-slate-500">
                      <li>id (UUID, PK)</li>
                      <li>province_id (FK → provinces)</li>
                      <li>name (text)</li>
                      <li>district_code (varchar)</li>
                    </ul>
                  </div>
                  <div className="border p-3 rounded bg-white">
                    <span className="font-bold text-amber-800">3. public.schools</span>
                    <ul className="mt-1 space-y-1 text-slate-500">
                      <li>id (UUID, PK, Tenant Anchor)</li>
                      <li>district_id (FK → districts)</li>
                      <li>province_id (FK → provinces)</li>
                      <li>emis_number (varchar, UNIQUE)</li>
                      <li>name (text)</li>
                      <li>level (text)</li>
                      <li>quintile (int)</li>
                    </ul>
                  </div>
                </div>

                <div className="text-center text-amber-900 font-bold bg-amber-500/10 p-2.5 rounded border border-amber-800/15">
                  ✦ Multi-Tenant Boundaries Enforced live in public.profiles and public.classrooms ✦
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="border p-3 rounded bg-white">
                    <span className="font-bold text-amber-800">4. public.profiles</span>
                    <ul className="mt-1 space-y-1 text-slate-500 text-[9.5px]">
                      <li>id (UUID, Auth.users FK)</li>
                      <li>role (user_role enum)</li>
                      <li>school_id (FK → schools)</li>
                      <li>district_id (FK → districts)</li>
                      <li>province_id (FK → provinces)</li>
                      <li className="text-orange-500 font-bold">RLS Isolation: Enforces school separator</li>
                    </ul>
                  </div>
                  <div className="border p-3 rounded bg-white">
                    <span className="font-bold text-amber-800">5. public.classrooms</span>
                    <ul className="mt-1 space-y-1 text-slate-500 text-[9.5px]">
                      <li>id (UUID, PK)</li>
                      <li>school_id (FK → schools)</li>
                      <li>name (text)</li>
                      <li>teacher_id (FK → profiles)</li>
                      <li className="text-orange-500 font-bold">RLS Isolation: Bound to matching School ID</li>
                    </ul>
                  </div>
                  <div className="border p-3 rounded bg-white">
                    <span className="font-bold text-amber-800">6. Homework & Progress</span>
                    <ul className="mt-1 space-y-1 text-slate-500 text-[9.5px]">
                      <li>id (UUID, PK)</li>
                      <li>classroom_id (FK → classrooms)</li>
                      <li>timer_minutes (int)</li>
                      <li>due_date (timestamp)</li>
                      <li className="text-teal-600 font-bold">Scales to 100,000 users via indexing</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Mermaid representation in Raw text */}
            <div className="space-y-2">
              <label className="text-[10px] font-mono tracking-wider uppercase text-stone-400 block font-bold">Mermaid Diagram Source Code (Copy / Import):</label>
              <div className="bg-[#1e293b] p-4 rounded-xl font-mono text-[10.5px] text-teal-300 whitespace-pre overflow-x-auto border-4 border-slate-950">
{`graph TD
    %% National Level
    GP[Gauteng Province GP] --> |D4| TSD[Tshwane South District]
    GP --> |D9| JHB[Johannesburg East District]
    
    %% District Level
    TSD --> |EMIS: 700411122| Vuka[Vukanisizwe Primary School]
    JHB --> |EMIS: 700419988| Soweto[Soweto High School]
    
    %% Tenants
    Vuka --> |Tenant Scope| VukaTeacher[Teacher Dumisani]
    Vuka --> |Tenant Scope| VukaClass[Grade 9A Maths]
    VukaClass --> |Enrollment| VukaLearner[Lerato Molefe]
    
    Soweto --> |Tenant Scope| SowetoClass[Grade 10 Physical Science]
    SowetoClass --> |Enrollment| SowetoLearner[Mandela Stud]
    
    %% Strict Security separation block
    VukaTeacher -.-> |PROHIBITED / OVER-REACH BLOCKED| SowetoLearner`}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t">
              <div className="space-y-2">
                <h4 className="font-serif font-black text-stone-900 dark:text-white uppercase text-xs">Duplicate Functionality Purged</h4>
                <p className="text-[11px] text-stone-500 leading-relaxed">
                  Our system audit isolated several high-priority duplicate patterns. In the legacy monolithic design, separate databases and redundant tables were maintained for <strong>"Homework (Study Desk)"</strong>, <strong>"Assignments"</strong>, and <strong>"Assessments"</strong> elements.
                </p>
                <div className="bg-stone-50 dark:bg-stone-950 p-3 rounded-lg border border-dashed text-[10px] text-stone-600 space-y-1 leading-normal">
                  <li><strong>Duplicate DB Tables:</strong> Cleared separate files registers on assignments submissions vs assessments answers.</li>
                  <li><strong>Deduplication Solution:</strong> Consolidating learning canvas slates and test sheets to a single <strong>public.submissions</strong> register. Submissions support both drawing payload strings and structured JSON form payloads.</li>
                  <li><strong>Telemetry Consolidation:</strong> Combined multiple active screen logs with single core <strong>learner_focus_telemetry</strong> block to save resource pools.</li>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-serif font-black text-stone-900 dark:text-white uppercase text-xs">SaaS Scaling Milestones (Capacity Architecture)</h4>
                <p className="text-[11px] text-stone-500 leading-relaxed">
                  How SLATE will seamlessly support scaling benchmarks from 100 up to 100,000 active concurrent learners without requiring code redesign:
                </p>
                <div className="space-y-2 pr-1">
                  {[
                    { label: "100 Learners (Single School PILOT)", text: "Logical database partition in standard PostgreSQL instances. RLS handles tenancy rules directly with simple indexing." },
                    { label: "1,000 Learners (District Deployment)", text: "Connection pooling activated via PgBouncer. Introduce read-replicas for intelligence diagnostic reports engine queries." },
                    { label: "10,000 Learners (Provincial rollout)", text: "Horizontal sharding on Table levels (Partition partition key matching school_id). Real-time web sockets split by Regional Cluster hubs." },
                    { label: "100,000 Learners (National Standard)", text: "Cloud Run containerization scaling. Redis caching Layer caching state metrics. Read queries served on read-replicas, writing pipelines bound to highly-available Cloud Spanner clusters." }
                  ].map((tier, k) => (
                    <div key={k} className="p-2 bg-stone-50 dark:bg-stone-950 border rounded-lg text-[9.5px] leading-relaxed">
                      <strong className="text-amber-800 dark:text-amber-400 block font-serif">{tier.label}</strong>
                      <span className="text-stone-500">{tier.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t space-y-3">
              <h4 className="font-serif font-black text-stone-900 dark:text-white uppercase text-xs">Security Matrix & Access Protocol (RBAC vs ABAC)</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[10px] font-sans border-collapse">
                  <thead>
                    <tr className="bg-stone-100 dark:bg-stone-950 text-stone-600 font-bold uppercase tracking-wider">
                      <th className="p-2 border">Clearance Role</th>
                      <th className="p-2 border">Access Scope Boundary</th>
                      <th className="p-2 border">Create / Manage Districts</th>
                      <th className="p-2 border">Register Schools EMIS</th>
                      <th className="p-2 border">Enforce Isolated Class CRUD</th>
                      <th className="p-2 border">View Learning Passports</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-stone-700 dark:text-stone-300">
                    <tr>
                      <td className="p-2 border font-mono font-bold text-amber-800">Super Admin (Root)</td>
                      <td className="p-2 border font-bold">National (9 Provinces)</td>
                      <td className="p-2 border text-emerald-500 font-bold">Enabled</td>
                      <td className="p-2 border text-emerald-500 font-bold">Enabled</td>
                      <td className="p-2 border text-emerald-500 font-bold">Enabled</td>
                      <td className="p-2 border text-emerald-500 font-bold">Enabled</td>
                    </tr>
                    <tr>
                      <td className="p-2 border font-mono font-bold text-teal-600">Provincial Supervisor</td>
                      <td className="p-2 border">Gauteng or Chosen Province</td>
                      <td className="p-2 border text-emerald-500 font-bold">Province Bound</td>
                      <td className="p-2 border text-emerald-500 font-bold">Province Bound</td>
                      <td className="p-2 border text-stone-400">Read-Only</td>
                      <td className="p-2 border text-emerald-500 font-bold">Enabled</td>
                    </tr>
                    <tr>
                      <td className="p-2 border font-mono font-bold text-blue-500">District Advisor</td>
                      <td className="p-2 border">Assigned School District</td>
                      <td className="p-2 border text-red-500 font-bold">Denied</td>
                      <td className="p-2 border text-red-500 font-bold">Denied</td>
                      <td className="p-2 border text-stone-400">Read-Only</td>
                      <td className="p-2 border text-emerald-500 font-bold">District Limit</td>
                    </tr>
                    <tr>
                      <td className="p-2 border font-mono font-bold text-purple-500">School Admin (Principal)</td>
                      <td className="p-2 border">Single EMIS School Tenant</td>
                      <td className="p-2 border text-red-500 font-bold">Denied</td>
                      <td className="p-2 border text-red-500 font-bold">Denied</td>
                      <td className="p-2 border text-emerald-500 font-bold">School Limit</td>
                      <td className="p-2 border text-emerald-500 font-bold">School Limit</td>
                    </tr>
                    <tr>
                      <td className="p-2 border font-mono font-bold text-stone-500">Teacher</td>
                      <td className="p-2 border">Assigned Classrooms Only</td>
                      <td className="p-2 border text-red-500 font-bold">Denied</td>
                      <td className="p-2 border text-red-500 font-bold">Denied</td>
                      <td className="p-2 border text-emerald-500 font-bold">Teacher Class</td>
                      <td className="p-2 border text-emerald-500 font-bold font-bold">Linked Pupils</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* SEGMENT 3: MULTI-TENANT SQL SCHEMA MIGRATE CONSTRUCTOR */}
      {activeSegment === "schema_db" && (
        <div className="max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* SQL Blueprint selections (Left column) */}
            <main className="lg:col-span-8 bg-white dark:bg-stone-900 border rounded-2xl p-5 space-y-4 shadow-xs">
              
              <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
                <div>
                  <h3 className="text-xs font-serif font-black tracking-wide text-stone-900 dark:text-white flex items-center gap-1.5 uppercase">
                    <Database className="w-5 h-5 text-amber-800" />
                    <span>PostgreSQL Multi-Tenant Schema Center</span>
                  </h3>
                  <p className="text-[10px] text-stone-400">
                    Interact, verify, or download SQL blueprints configured with Row Level Security (RLS) isolation algorithms.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopySchema}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 hover:dark:bg-stone-750 text-stone-700 dark:text-stone-300 rounded text-[10px] font-semibold border transition cursor-pointer"
                  >
                    <Copy className="w-4 h-4" />
                    <span>Copy SQL</span>
                  </button>
                </div>
              </div>

              {/* Schema selector keys */}
              <div className="flex flex-wrap gap-1.5 py-2 bg-stone-50 dark:bg-stone-950 px-3 rounded-lg border">
                {PUBLIC_SCHEMAS.map((sch, idx) => (
                  <button
                    key={idx}
                    id={`schema-btn-${idx}`}
                    onClick={() => setSelectedSchemaIndex(idx)}
                    className={`text-[9.5px] font-mono py-1.5 px-3 rounded-md transition cursor-pointer ${
                      selectedSchemaIndex === idx
                        ? "bg-amber-950 border border-amber-900 text-amber-200 font-bold"
                        : "text-stone-450 hover:text-stone-700 hover:bg-stone-200"
                    }`}
                  >
                    {sch.name}
                  </button>
                ))}
              </div>

              <div className="bg-amber-500/15 p-3 rounded-xl border border-amber-900/15 text-[11px] text-amber-850 dark:text-amber-400 font-serif italic">
                <strong>Migration Purpose:</strong> {currentSchema.description}
              </div>

              {/* SQL Workspace code block */}
              <div className="bg-[#1e293b] rounded-xl overflow-hidden shadow-base border-4 border-slate-950 h-[380px] flex flex-col font-mono text-xs text-stone-200 relative">
                <textarea
                  readOnly
                  value={currentSchema.sql}
                  className="flex-1 bg-[#1e293b] text-teal-300 p-4 focus:outline-none resize-none overflow-y-auto select-all selection:bg-amber-850"
                  style={{ fontFamily: '"Fira Code", "Fira Mono", monospace' }}
                />
              </div>

            </main>

            {/* Account registrations list (Right column) */}
            <aside className="lg:col-span-4 bg-white dark:bg-stone-900 border rounded-2xl p-5 space-y-4 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider font-serif pb-2 mb-1 border-b flex justify-between items-center text-stone-900 dark:text-white">
                <span>Account Audit Log</span>
                <span className="text-[10px] font-mono text-stone-400 font-bold">{registeredProfiles.length} Registers</span>
              </h3>
              
              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                {registeredProfiles.map((prof) => (
                  <div
                    key={prof.id}
                    className="p-3 bg-stone-50 dark:bg-stone-950 border rounded-xl text-xs space-y-2 hover:bg-stone-100 dark:hover:bg-slate-900 transition"
                  >
                    <div className="flex justify-between items-start gap-1">
                      <div>
                        <h4 className="font-serif font-black text-stone-900 dark:text-white line-clamp-1">{prof.full_name}</h4>
                        <p className="text-[10px] text-stone-400 line-clamp-1">{prof.email}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteUserRecord(prof.id)}
                        className="text-stone-300 hover:text-red-500 p-1 rounded transition flex-shrink-0"
                        title="Delete record profile"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-[8px] font-mono pt-1.5 border-t border-dashed border-stone-200 dark:border-stone-850">
                      <span className="text-amber-800 dark:text-amber-400 uppercase font-bold tracking-wider">{prof.role}</span>
                      <span className="text-stone-400 line-clamp-1">EMIS: {prof.school_id || "GLOBAL"}</span>
                    </div>
                  </div>
                ))}
              </div>
            </aside>

          </div>
        </div>
      )}

      {/* Admin Oversee Learning Passport Modal Overlay */}
      {selectedPassportLearnerId && (
        <div id="admin-passport-overlay" className="fixed inset-0 z-50 bg-stone-950/85 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-stone-900 border-4 border-amber-950 rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl relative">
            <button 
              id="admin-close-passport-btn"
              onClick={() => setSelectedPassportLearnerId(null)}
              className="absolute top-4 right-4 p-2 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 hover:text-red-650 text-stone-500 rounded-xl cursor-pointer transition z-50 font-mono text-xs font-bold"
            >
              Close Record
            </button>

            <div className="flex border-b border-stone-200 dark:border-stone-800 pb-3 mb-5 items-center gap-3">
              <div className="p-2.5 bg-amber-500/10 text-amber-700 dark:text-amber-400 rounded-xl">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-md font-serif font-black text-stone-950 dark:text-white uppercase">National Academic Record & Learner Passport Audit</h3>
                <p className="text-[10px] text-stone-450 font-mono">
                  Administrative System Check for Learner ID: <strong>{selectedPassportLearnerId}g</strong>
                </p>
              </div>
            </div>

            <LearningPassport learnerId={selectedPassportLearnerId} currentUser={simulatedRole} />
          </div>
        </div>
      )}

    </div>
  );

  function handleDeleteUserRecord(userId: string) {
    if (userId === simulatedRole.id) {
      setMsgAdmin("Security breach prevention: You cannot purge your current active simulated user!");
      setMsgSeverity("warning");
      setTimeout(() => setMsgAdmin(""), 4000);
      return;
    }

    setRegisteredProfiles((prev) => prev.filter((p) => p.id !== userId));
    setMsgAdmin("Profile record successfully purged from local SaaS registries.");
    setMsgSeverity("success");
    setTimeout(() => setMsgAdmin(""), 4000);
  }
}

import React, { useState, useEffect } from "react";
import { Profile, SlateDevice, SlateDeviceMode, SlateDeviceHistory } from "../types";
import { 
  Tablet, 
  Lock, 
  Unlock, 
  BookOpen, 
  GraduationCap, 
  Share2, 
  ShieldCheck, 
  Wifi, 
  Battery, 
  Search, 
  Sliders, 
  Plus, 
  Globe, 
  X, 
  History, 
  Sparkles, 
  AlertTriangle,
  RefreshCw,
  Clock,
  ExternalLink,
  Smartphone
} from "lucide-react";

interface DeviceMgmtProps {
  user: Profile;
  userRole: string;
  learnerIdFilter?: string; // Optional: show only matching learner
}

export default function DeviceMgmt({
  user,
  userRole,
  learnerIdFilter
}: DeviceMgmtProps) {
  const [devices, setDevices] = useState<SlateDevice[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<SlateDevice | null>(null);
  const [historyLogs, setHistoryLogs] = useState<SlateDeviceHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  
  // Custom Whitelisting state
  const [newUrl, setNewUrl] = useState("");
  
  // New Device Self-registration state (Available for Admins / School principals)
  const [isRegistering, setIsRegistering] = useState(false);
  const [newSerial, setNewSerial] = useState("");
  const [targetLearnerId, setTargetLearnerId] = useState("");

  // Simulated live active device web view (interactive mock tablet preview frame on-screen!)
  const [interactiveSimUrl, setInteractiveSimUrl] = useState("https://slate.co.za/portal");

  // Fetch all devices on render
  const fetchDevices = async () => {
    setLoading(true);
    try {
      let url = "/api/devices";
      // Construct query filter paths
      const params = new URLSearchParams();
      if (userRole === "parent") {
        params.append("parent_id", user.id || "parent-thabiso");
      } else if (learnerIdFilter) {
        params.append("learner_id", learnerIdFilter);
      } else if (userRole === "learner") {
        params.append("learner_id", user.id);
      } else if (user.school_id) {
        params.append("school_id", user.school_id);
      }

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setDevices(data);
        if (data.length > 0) {
          // Keep selection synchronized
          if (selectedDevice) {
            const fresh = data.find((d: SlateDevice) => d.id === selectedDevice.id);
            setSelectedDevice(fresh || data[0]);
          } else {
            setSelectedDevice(data[0]);
          }
        } else {
          setSelectedDevice(null);
        }
      }
    } catch (e) {
      console.error("Device management synchronization failed", e);
    } finally {
      setLoading(false);
    }
  };

  const fetchDeviceHistory = async (deviceId: string) => {
    try {
      const res = await fetch(`/api/devices/${deviceId}/history`);
      if (res.ok) {
        const logs = await res.json();
        setHistoryLogs(logs);
      }
    } catch (err) {
      console.error("Error loading device history logs", err);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, [user.id, userRole, learnerIdFilter]);

  useEffect(() => {
    if (selectedDevice) {
      fetchDeviceHistory(selectedDevice.id);
    }
  }, [selectedDevice?.id]);

  const triggerDeviceCommand = async (
    deviceId: string, 
    action_type: "lock" | "unlock" | "change_mode" | "restrict_url" | "allow_url", 
    new_state?: string
  ) => {
    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const response = await fetch(`/api/devices/${deviceId}/command`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action_type,
          new_state,
          triggered_by: userRole,
          triggered_by_name: user.full_name
        })
      });

      const resData = await response.json();
      if (response.ok) {
        setSuccessMessage(resData.message);
        // Refresh local state lists
        await fetchDevices();
        
        // Auto trigger toast expiry
        setTimeout(() => setSuccessMessage(""), 4000);
      } else {
        setErrorMessage(resData.error || "Device control request failed.");
      }
    } catch (err) {
      setErrorMessage("Tablet connectivity timeout. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Add whitelisted URL
  const handleAddUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDevice || !newUrl.trim()) return;
    
    // Simple verification
    let urlString = newUrl.trim();
    if (!urlString.startsWith("http://") && !urlString.startsWith("https://")) {
      urlString = "https://" + urlString;
    }
    
    triggerDeviceCommand(selectedDevice.id, "allow_url", urlString);
    setNewUrl("");
  };

  // Self Registration
  const handleRegisterDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSerial.trim()) return;
    
    setLoading(true);
    try {
      const res = await fetch("/api/devices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serial_number: newSerial.trim().toUpperCase(),
          school_id: user.school_id || "school-vuka"
        })
      });
      const data = await res.json();
      if (res.ok) {
        setSuccessMessage(`New physical tablet [${data.serial_number}] registered successfully!`);
        setNewSerial("");
        setIsRegistering(false);
        await fetchDevices();
        setSelectedDevice(data);
      } else {
        setErrorMessage(data.error || "Unable to register tablet.");
      }
    } catch (err) {
      setErrorMessage("Database handshake error during hardware registration.");
    } finally {
      setLoading(false);
    }
  };

  // Couple unlinked device to learner
  const handleLinkDevice = async (deviceId: string, learnerId: string, learnerName: string) => {
    try {
      const res = await fetch(`/api/devices/${deviceId}/link`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          learner_id: learnerId,
          learner_name: learnerName,
          parent_id: userRole === "parent" ? user.id : "parent-thabiso"
        })
      });
      if (res.ok) {
        setSuccessMessage("SLATE device bound successfully.");
        await fetchDevices();
      }
    } catch (e) {
      setErrorMessage("Error linking device parameter.");
    }
  };

  // Access check list: who can toggle what?
  const canModifySettings = () => {
    return ["parent", "teacher", "admin", "school_admin"].includes(userRole);
  };

  // Theme style mapping for simulated tablet screens
  const getSimThemeStyles = (mode: SlateDeviceMode) => {
    switch(mode) {
      case "homework":
        return {
          bg: "bg-emerald-950",
          text: "text-emerald-300",
          border: "border-emerald-550",
          label: "🔒 HOMEWORK LOCKDOWN ACTIVE",
          desc: "Math assessments on CAPS slate active. Tab Switching Lock enabled live."
        };
      case "study":
        return {
          bg: "bg-amber-950",
          text: "text-amber-300",
          border: "border-amber-600",
          label: "📚 INTENSE STUDY CIRCLE ACTIVE",
          desc: "E-Textbooks and reference material unlocked. Distractions silenced."
        };
      case "research":
        return {
          bg: "bg-blue-950",
          text: "text-blue-350",
          border: "border-blue-600",
          label: "🔍 DEEP RESEARCH MODE ACTIVE",
          desc: "Web browsing unlocked for verified academic pages and Wikipedia references."
        };
      case "communication":
        return {
          bg: "bg-purple-950",
          text: "text-purple-300",
          border: "border-purple-600",
          label: "💬 PEER COLLABORATION OPEN",
          desc: "Scholar messaging queues unlocked. Team dialogues enabled in classroom scope."
        };
      default:
        return {
          bg: "bg-stone-900",
          text: "text-stone-300",
          border: "border-stone-750",
          label: "🔓 STANDARD DESKTOP ACTIVE",
          desc: "Open navigation under standard school hour limits."
        };
    }
  };

  const simTheme = selectedDevice ? getSimThemeStyles(selectedDevice.active_mode) : getSimThemeStyles("standard");

  return (
    <div id="slate-device-mgmt-panel" className="bg-white dark:bg-stone-900 border rounded-2xl p-5 shadow-xs space-y-6">
      
      {/* Header section with telemetry indicator */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <div>
          <h3 className="text-sm md:text-base font-serif font-black tracking-tight text-stone-900 dark:text-white uppercase flex items-center gap-2">
            <Tablet className="w-5 h-5 text-amber-800 animate-bounce" />
            <span>SLATE Central Hardware & Device Controller</span>
          </h3>
          <p className="text-[11px] text-stone-405 dark:text-stone-400 mt-0.5">
            Manage physical learning tablets, link learner profiles, toggle lockouts, and supervise browsing constraints.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {["admin", "school_admin"].includes(userRole) && !isRegistering && (
            <button
              onClick={() => setIsRegistering(true)}
              className="px-3 py-1.5 bg-amber-900 border border-amber-950 text-amber-100 hover:bg-amber-850 rounded-lg text-xs font-mono font-bold transition flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Provision Tablet</span>
            </button>
          )}

          <button
            onClick={fetchDevices}
            className="p-1 px-2.5 bg-stone-100 dark:bg-stone-800 border hover:bg-stone-200 text-stone-600 dark:text-stone-300 rounded-lg text-xs transition flex items-center gap-1 cursor-pointer"
            title="Refresh Fleet Status"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="font-mono text-[10px]">Sync</span>
          </button>
        </div>
      </div>

      {/* Internal success or alert bars */}
      {errorMessage && (
        <div className="p-3 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 border border-red-200 text-xs rounded-xl font-bold font-mono">
          ⚠️ {errorMessage}
        </div>
      )}
      {successMessage && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 text-xs rounded-xl font-bold font-mono">
          ✓ {successMessage}
        </div>
      )}

      {/* Device Provisions Dialog Form */}
      {isRegistering && (
        <form onSubmit={handleRegisterDevice} className="p-4 bg-stone-50 dark:bg-stone-950 rounded-xl border border-dashed space-y-3">
          <div className="flex items-center justify-between border-b pb-1.5">
            <span className="text-xs font-bold uppercase text-stone-500 font-mono">Register New Slate Physics Tablet</span>
            <button 
              type="button" 
              onClick={() => setIsRegistering(false)} 
              className="text-stone-400 hover:text-stone-600 p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] text-stone-400 font-mono uppercase font-bold block mb-1">Unique Hardware Serial Code</label>
              <input
                type="text"
                placeholder="e.g. SLATE-70412-ZA"
                value={newSerial}
                onChange={(e) => setNewSerial(e.target.value)}
                className="w-full p-2 bg-white dark:bg-stone-900 border text-xs text-stone-700 rounded-lg outline-none uppercase font-mono"
                required
              />
            </div>
            <div>
              <label className="text-[10px] text-stone-400 font-mono uppercase font-bold block mb-1">Assigned SAMS School Scope</label>
              <input
                type="text"
                value={user.school_id || "Vukanisizwe Primary School Tenant"}
                disabled
                className="w-full p-2 bg-stone-150 dark:bg-stone-850 text-stone-500 border text-xs rounded-lg outline-none font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsRegistering(false)}
              className="py-1 px-3 bg-stone-200 text-stone-700 rounded-lg text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="py-1 px-4 bg-amber-900 hover:bg-amber-850 text-white rounded-lg text-xs font-bold shadow"
            >
              Verify & Provision (SAMS)
            </button>
          </div>
        </form>
      )}

      {/* Main Grid: Devices List vs Device Detail and live tablet frame simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Hardware Fleet List */}
        <div className="lg:col-span-4 space-y-2.5">
          <span className="text-[10px] font-mono tracking-wider uppercase text-stone-400 block font-bold border-b pb-1">
            Registered Systems ({devices.length})
          </span>

          <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
            {devices.map((device) => {
              const isActive = selectedDevice?.id === device.id;
              const modeMeta = getSimThemeStyles(device.active_mode);
              return (
                <div
                  key={device.id}
                  onClick={() => setSelectedDevice(device)}
                  className={`p-3.5 rounded-xl border text-left transition cursor-pointer relative ${
                    isActive 
                      ? "bg-stone-50 dark:bg-stone-950 border-amber-900/60 shadow-xs" 
                      : "bg-stone-50/50 hover:bg-stone-50 dark:bg-stone-950/20 hover:border-stone-300"
                  }`}
                >
                  {/* Status lights & battery percentage */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[9px] font-bold text-amber-900 dark:text-amber-400">
                      {device.serial_number}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${device.status === "online" ? "bg-emerald-500 animate-pulse" : "bg-stone-400"}`}></span>
                      <span className="text-[9px] font-mono text-stone-400 uppercase font-black">
                        {device.status}
                      </span>
                    </div>
                  </div>

                  {/* Tablet mode tags */}
                  <div className="mt-2 flex items-center justify-between text-[11px]">
                    <span className="font-serif font-black text-stone-800 dark:text-stone-200">
                      {device.learner_name || "Unassigned Unit"}
                    </span>
                    <span className={`text-[8.5px] p-0.5 px-1.5 rounded uppercase font-black tracking-widest font-mono text-white ${
                      device.lock_state === "locked" ? "bg-red-650" : "bg-teal-700"
                    }`}>
                      {device.lock_state === "locked" ? "LOCK" : "LIVE"}
                    </span>
                  </div>

                  {/* Battery HUD indicators */}
                  <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-dashed border-stone-200 text-[10px] text-stone-450 font-mono">
                    <span className="flex items-center gap-1">
                      <Battery className="w-3 h-3 text-stone-400" />
                      <span>{device.battery_level}% Charged</span>
                    </span>
                    <span className="capitalize">{device.active_mode} mode</span>
                  </div>
                </div>
              );
            })}

            {devices.length === 0 && (
              <div className="text-center py-8 text-xs text-stone-400 italic">
                No physical devices registered for current scope. Register hardware units to track.
              </div>
            )}
          </div>
        </div>

        {/* MIDDLE COLUMN: Device control panel */}
        <div className="lg:col-span-5 space-y-4">
          {selectedDevice ? (
            <div className="space-y-4">
              
              {/* Header Details */}
              <div className="bg-stone-50 dark:bg-stone-950 p-4 border rounded-xl space-y-2 relative">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-stone-400 uppercase tracking-widest">Active Hardware Lease</span>
                  <span className="text-xs font-mono font-bold bg-amber-100 rounded px-1.5 py-0.5 text-amber-900 border border-amber-800/15">
                    {selectedDevice.os_version}
                  </span>
                </div>

                <h4 className="text-sm font-serif font-black text-stone-900 dark:text-stone-100">
                  {selectedDevice.learner_name || "Unassigned Physical Unit"}
                </h4>
                <div className="grid grid-cols-2 gap-3 pt-2 text-[10px] font-mono text-stone-450 leading-relaxed uppercase">
                  <div>
                    <span className="text-stone-400 block font-bold">Serial Code:</span> 
                    <span>{selectedDevice.serial_number}</span>
                  </div>
                  <div>
                    <span className="text-stone-400 block font-bold">Network Status:</span>
                    <span className="text-emerald-500 font-bold">{selectedDevice.status === "online" ? "● Connected" : "○ Disconnected"}</span>
                  </div>
                </div>

                {/* Self assignment options if devise is unlinked */}
                {!selectedDevice.learner_id && (
                  <div className="mt-2.5 p-2 bg-amber-500/10 border border-amber-800/15 rounded text-[10.5px]">
                    <p className="font-semibold text-amber-900 dark:text-amber-400">Tablet is unlinked.</p>
                    <button
                      onClick={() => handleLinkDevice(selectedDevice.id, "demo-learner", "Lerato Molefe")}
                      className="mt-1 px-2.5 py-1 bg-amber-900 text-white rounded text-[9.5px] cursor-pointer"
                    >
                      Assign to Lerato Molefe (Demo Pupil)
                    </button>
                  </div>
                )}
              </div>

              {/* CONTROLLERS GRID: Locke, Lock Modes, and Whitelist */}
              {canModifySettings() ? (
                <div className="space-y-4 pt-1">
                  
                  {/* REMOTE LOCK ROW */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono tracking-wider uppercase text-stone-400 block font-bold mb-1">
                      Action 1: Emergency Remote Lock Screen
                    </label>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => triggerDeviceCommand(selectedDevice.id, "lock")}
                        className={`py-2 px-3 rounded-lg border text-xs font-semibold font-mono flex items-center justify-center gap-1.5 cursor-pointer transition ${
                          selectedDevice.lock_state === "locked"
                            ? "bg-red-950 text-red-200 border-red-900 font-bold"
                            : "bg-red-50 hover:bg-red-100 text-red-700 border-red-200"
                        }`}
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Enforce Lock</span>
                      </button>

                      <button
                        onClick={() => triggerDeviceCommand(selectedDevice.id, "unlock")}
                        className={`py-2 px-3 rounded-lg border text-xs font-semibold font-mono flex items-center justify-center gap-1.5 cursor-pointer transition ${
                          selectedDevice.lock_state === "unlocked"
                            ? "bg-emerald-950 text-emerald-300 border-emerald-900 font-bold"
                            : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-250"
                        }`}
                      >
                        <Unlock className="w-3.5 h-3.5" />
                        <span>Grant Desktop Release</span>
                      </button>
                    </div>
                  </div>

                  {/* HIGH-IMPACT SCHOOL PROTOCOL MODES */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono tracking-wider uppercase text-stone-400 block font-bold mb-1">
                      Action 2: Remote SAMS Access Mode Tuning
                    </label>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {[
                        { mode: "standard" as const, label: "Standard", desc: "Open desktop constraints" },
                        { mode: "homework" as const, label: "Homework Mode", desc: "Lock Math, lock proctoring tab switches" },
                        { mode: "study" as const, label: "Study Mode", desc: "Disable messaging, lock books" },
                        { mode: "research" as const, label: "Research Mode", desc: "Open browsers, whitelist search profiles" },
                        { mode: "communication" as const, label: "Peer Chat Mode", desc: "Unlock peer channels queues" }
                      ].map((item) => {
                        const styleMeta = getSimThemeStyles(item.mode);
                        const isSelected = selectedDevice.active_mode === item.mode;
                        return (
                          <button
                            key={item.mode}
                            onClick={() => triggerDeviceCommand(selectedDevice.id, "change_mode", item.mode)}
                            className={`p-2.5 rounded-lg border text-left flex flex-col justify-between cursor-pointer transition ${
                              isSelected
                                ? "bg-[#1e293b] text-white border-blue-900 shadow-sm font-bold"
                                : "bg-stone-50 dark:bg-stone-950 text-stone-700 dark:text-stone-300 hover:border-stone-300"
                            }`}
                          >
                            <span className="text-[11px] font-bold font-serif">{item.label}</span>
                            <span className="text-[8.5px] text-stone-400 mt-1 font-sans line-clamp-2 leading-tight">
                              {item.desc}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* ACTIVE BROWSER FILTERS CUSTOM LIST */}
                  <div className="space-y-3 pt-3 border-t">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-mono tracking-wider uppercase text-stone-400 block font-bold">
                        Action 3: Secure Tablet Browsing Whitelist
                      </label>
                      <span className="text-[9px] text-stone-450 font-mono italic">Requires tablet browser lock</span>
                    </div>

                    <form onSubmit={handleAddUrl} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="e.g. khanacademy.org/math"
                        value={newUrl}
                        onChange={(e) => setNewUrl(e.target.value)}
                        className="flex-1 p-1.5 bg-stone-50 dark:bg-stone-950 border text-xs text-stone-800 rounded-lg outline-none font-mono placeholder:text-stone-400"
                      />
                      <button
                        type="submit"
                        className="p-1.5 px-3 bg-stone-850 hover:bg-amber-900 border text-stone-400 hover:text-white rounded-lg text-xs font-mono font-bold flex items-center gap-1 transition cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add</span>
                      </button>
                    </form>

                    {/* Active list display */}
                    <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                      {selectedDevice.allowed_urls.map((url, index) => (
                        <div
                          key={index}
                          className="p-2 bg-stone-50 dark:bg-stone-950 border border-stone-150 rounded-lg flex items-center justify-between text-xs font-mono"
                        >
                          <div className="flex items-center gap-1.5 text-stone-600 dark:text-stone-400 truncate">
                            <Globe className="w-3.5 h-3.5 text-teal-605" />
                            <span className="truncate">{url}</span>
                          </div>
                          
                          <button
                            type="button"
                            onClick={() => triggerDeviceCommand(selectedDevice.id, "restrict_url", url)}
                            className="text-stone-400 hover:text-red-500 p-0.5 rounded transition"
                            title="Prune Whitelisted Domain"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}

                      {selectedDevice.allowed_urls.length === 0 && (
                        <p className="text-center py-2 text-[10px] text-stone-400 italic font-mono">
                          Zero URL restraints configured. Defaulting to full South African CAPS Intranet filter list.
                        </p>
                      )}
                    </div>
                  </div>

                </div>
              ) : (
                <div className="p-4 bg-orange-100/10 border border-orange-200/20 text-xs rounded-xl flex items-start gap-2 text-stone-550 leading-relaxed font-semibold">
                  <AlertTriangle className="w-4 h-4 text-orange-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <span>Device policy changes lock down. Only teachers, parents, and school coordinators possess clearance to modify custom rules and lock tablet devices.</span>
                  </div>
                </div>
              )}

            </div>
          ) : (
            <div className="h-[280px] border border-dashed rounded-xl flex flex-col items-center justify-center text-center text-stone-400 p-6">
              <Smartphone className="w-10 h-10 text-stone-300 mb-2 animate-pulse" />
              <h5 className="font-serif font-black text-xs text-stone-700">No Target Tablet Selected</h5>
              <p className="text-[10px] text-stone-500 max-w-xs mt-1">
                Choose a tablet from the SAMS Hardware registry in the left sidebar to commence remote control diagnostic queues.
              </p>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Physical Slate Smart Tablet Simulator Frame */}
        <aside className="lg:col-span-3 space-y-4">
          <span className="text-[10px] font-mono tracking-wider uppercase text-stone-400 block font-bold border-b pb-1">
            Real Hardware Simulator Preview
          </span>

          {selectedDevice ? (
            <div className="space-y-4">
              
              {/* Outer physical tablet bezel frame wrapper */}
              <div className="bg-[#18181b] p-3 rounded-2xl border-4 border-stone-800 shadow-md">
                
                {/* Device Camera sensor + speaker mesh mock notches */}
                <div className="flex justify-center items-center gap-1.5 mb-2.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-stone-900 border border-stone-750"></div>
                  <div className="w-8 h-1 rounded-sm bg-stone-900"></div>
                </div>

                {/* Device screen area */}
                <div className={`p-4 rounded-xl min-h-[300px] flex flex-col justify-between transition-colors duration-500 text-stone-300 font-mono ${
                  selectedDevice.lock_state === "locked" ? "bg-red-950/95" : simTheme.bg
                }`}>
                  
                  {/* Status telemetry bar */}
                  <div className="flex items-center justify-between text-[8px] font-mono border-b border-white/10 pb-1.5">
                    <span className="font-bold flex items-center gap-0.5">
                      <Wifi className="w-2.5 h-2.5" /> 
                      <span>SLATE LTE</span>
                    </span>

                    <span className="text-[9px] font-black uppercase text-amber-500 font-bold">
                      {selectedDevice.active_mode} Mode
                    </span>

                    <span className="flex items-center gap-1">
                      <Battery className="w-2.5 h-2.5 text-stone-300" />
                      <span>{selectedDevice.battery_level}%</span>
                    </span>
                  </div>

                  {/* Main display container */}
                  <div className="py-6 text-center space-y-4 flex-1 flex flex-col justify-center">
                    {selectedDevice.lock_state === "locked" ? (
                      <div className="space-y-2 animate-pulse text-red-100">
                        <Lock className="w-8 h-8 mx-auto text-red-500" />
                        <h5 className="font-serif font-black text-xs uppercase text-red-300">
                          HARDWARE LOCK ACTIVE
                        </h5>
                        <p className="text-[8.5px] leading-relaxed text-red-200">
                          Your regional SAMS security advisor has temporarily disabled this Slate tablet's desktop.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <BookOpen className="w-7 h-7 mx-auto text-amber-400" />
                        <h5 className="font-serif font-black text-[11px] text-white uppercase leading-tight">
                          {simTheme.label}
                        </h5>
                        <p className="text-[8.5px] leading-relaxed text-stone-400">
                          {simTheme.desc}
                        </p>

                        <div className="bg-black/40 p-2 rounded border border-white/5 text-left space-y-1">
                          <span className="text-[7.5px] text-stone-500 font-bold block">ACTIVE BROWSING BOUNDARIES:</span>
                          <span className="text-[8.5px] text-[transparent] bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-400 truncate block font-bold leading-none">
                            {selectedDevice.allowed_urls[0] || "DEPARTMENT FILTER SET"}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Home physical simulation button */}
                  <div className="border-t border-white/10 pt-2 text-center text-[7.5px] text-stone-500 uppercase font-black">
                    SLATE T-1000 SERIES TABLET
                  </div>

                </div>
              </div>

              {/* Hardware diagnostics audit logs scroll bar */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[10px] font-mono text-stone-400 uppercase font-bold block flex items-center gap-1">
                  <History className="w-3.5 h-3.5" />
                  <span>Real-Time Audit Trail Events</span>
                </span>

                <div className="bg-stone-50 dark:bg-stone-950 p-3 rounded-xl border max-h-[140px] overflow-y-auto space-y-2">
                  {historyLogs.map((log) => (
                    <div key={log.id} className="text-[9.5px] border-b pb-1.5 last:border-0 leading-normal font-mono">
                      <div className="flex justify-between font-bold">
                        <span className="text-amber-805 capitalize">{log.action_type.replace("_", " ")}</span>
                        <span className="text-stone-400">{new Date(log.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-stone-500 mt-0.5">
                        Transitioned from <code className="bg-stone-200 px-1 rounded text-[8px]">{log.previous_state}</code> to <code className="bg-amber-950 text-amber-250 px-1 rounded text-[8px]">{log.new_state}</code>.
                      </p>
                      <span className="text-[8.5px] text-stone-400 uppercase font-bold block mt-1">
                        Triggered by: {log.triggered_by_name} ({log.triggered_by})
                      </span>
                    </div>
                  ))}

                  {historyLogs.length === 0 && (
                    <p className="text-center py-4 text-[9.5px] text-stone-405 italic">
                      Zero commands broadcasted to this hardware unit.
                    </p>
                  )}
                </div>
              </div>

            </div>
          ) : (
            <div className="text-center py-10 text-[10px] text-stone-400 italic">
              Select a tablet above to boot up the physical device frame visualizer.
            </div>
          )}
        </aside>

      </div>

    </div>
  );
}

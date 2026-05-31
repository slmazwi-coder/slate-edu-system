import React, { useState, useEffect, useRef } from "react";
import { Profile } from "../types";
import { 
  Send, 
  MessageSquare, 
  Shield, 
  AlertTriangle, 
  Trash2, 
  Flag, 
  Plus, 
  Volume2, 
  Users, 
  BookOpen, 
  CheckCircle, 
  X, 
  Lock, 
  Sparkles,
  Info,
  Calendar,
  LockKeyhole
} from "lucide-react";

interface ScholarProps {
  currentUser: Profile;
  homeworkIdContext?: string; // Optional context to open specific homework discussions
}

interface Channel {
  id: string;
  name: string;
  type: "announcements" | "class_group" | "subject_group" | "club" | "homework_discussion" | "direct";
  allowed_roles: string[];
  created_by: string;
  description: string;
  classroom_id?: string;
  subject_name?: string;
  homework_id?: string;
}

interface Message {
  id: string;
  channel_id: string;
  sender_id: string;
  sender_name: string;
  sender_role: string;
  sender_avatar?: string;
  content: string;
  created_at: string;
  moderation_status: "active" | "flagged" | "deleted_by_mod";
}

export default function Scholar({ currentUser, homeworkIdContext }: ScholarProps) {
  // Navigation states
  const [channels, setChannels] = useState<Channel[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentFilter, setCurrentFilter] = useState<string>("all");
  
  // Message composition
  const [inputText, setInputText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [moderationMessage, setModerationMessage] = useState<string | null>(null);
  
  // Create channel form modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newChannelName, setNewChannelName] = useState("");
  const [newChannelType, setNewChannelType] = useState<"class_group" | "subject_group" | "club" | "homework_discussion">("club");
  const [newChannelDesc, setNewChannelDesc] = useState("");
  const [newChannelRoles, setNewChannelRoles] = useState<string[]>(["learner", "teacher", "admin"]);

  // Moderation Desk states (Educators / Admins)
  const isModerator = currentUser.role === "teacher" || currentUser.role === "admin";
  const [moderationTab, setModerationTab] = useState<"chat" | "desk">("chat");
  const [flaggedMessages, setFlaggedMessages] = useState<Message[]>([]);
  const [moderatedWords, setModeratedWords] = useState<string[]>([]);
  const [newFlaggedWord, setNewFlaggedWord] = useState("");

  // Direct messaging dynamic target picker modal
  const [isDMModalOpen, setIsDMModalOpen] = useState(false);
  const [availableUsers, setAvailableUsers] = useState<Profile[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  // Refs
  const messageEndRef = useRef<HTMLDivElement>(null);

  // Load initial data
  useEffect(() => {
    fetchChannels();
    if (isModerator) {
      fetchFlaggedMessages();
      fetchModeratedWords();
    }
    fetchDirectory();
  }, [currentUser]);

  // Handle specific homework context redirection on mount
  useEffect(() => {
    if (homeworkIdContext && channels.length > 0) {
      const hwChan = channels.find(c => c.homework_id === homeworkIdContext);
      if (hwChan) {
        setSelectedChannel(hwChan);
      }
    }
  }, [homeworkIdContext, channels]);

  // Load messages whenever selected channel changes
  useEffect(() => {
    if (selectedChannel) {
      fetchMessages(selectedChannel.id);
    } else {
      setMessages([]);
    }
  }, [selectedChannel]);

  // Scroll to bottom on updates
  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchChannels = async () => {
    try {
      const res = await fetch(`/api/scholar/channels?role=${currentUser.role}`);
      if (res.ok) {
        const data = await res.json();
        setChannels(data.channels || []);
        // Set default channel
        if (data.channels && data.channels.length > 0 && !selectedChannel) {
          // Prefer high school announcements in defaults
          const defaultCh = data.channels.find((c: any) => c.type === "announcements") || data.channels[0];
          setSelectedChannel(defaultCh);
        }
      }
    } catch (err) {
      console.error("Error loaded channels:", err);
    }
  };

  const fetchMessages = async (channelId: string) => {
    try {
      const res = await fetch(`/api/scholar/messages?channel_id=${channelId}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error("Error loading messages:", err);
    }
  };

  const fetchFlaggedMessages = async () => {
    try {
      const res = await fetch(`/api/scholar/moderation/flagged`);
      if (res.ok) {
        const data = await res.json();
        setFlaggedMessages(data.messages || []);
      }
    } catch (err) {
      console.error("Error loading flagged messages:", err);
    }
  };

  const fetchModeratedWords = async () => {
    try {
      const res = await fetch(`/api/scholar/moderation/words`);
      if (res.ok) {
        const data = await res.json();
        setModeratedWords(data.words || []);
      }
    } catch (err) {
      console.error("Error loaded words:", err);
    }
  };

  const fetchDirectory = async () => {
    try {
      const res = await fetch("/api/learners");
      let learners: Profile[] = [];
      if (res.ok) {
        const list = await res.json();
        // Pack as profiles
        learners = list.map((l: any) => ({
          id: l.id,
          full_name: l.name,
          email: l.email,
          role: "learner" as const,
          student_number: l.student_number || "PUPIL"
        }));
      }

      // Add default mock teachers and administrators
      const staticStaff: Profile[] = [
        {
          id: "demo-teacher",
          full_name: "Dumisani Ndlovu",
          email: "dumisani.teacher@slate.co.za",
          role: "teacher" as const,
          subject_specialties: ["Mathematics", "Natural Sciences"],
          created_at: new Date().toISOString()
        },
        {
          id: "demo-admin",
          full_name: "Siyabonga Khumalo",
          email: "siyabonga.admin@slate.co.za",
          role: "admin" as const,
          created_at: new Date().toISOString()
        },
        {
          id: "parent-thabiso",
          full_name: "Thabiso Khumalo",
          email: "thabiso.parent@slate.co.za",
          role: "parent" as const,
          phone_number: "+27 82 455 1290",
          created_at: new Date().toISOString()
        }
      ];

      setAvailableUsers([...learners, ...staticStaff].filter(u => u.id !== currentUser.id));
    } catch (err) {
      console.error("Error loaded directory:", err);
    }
  };

  // Dispatch a messaging post
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !selectedChannel || isSubmitting) return;

    setIsSubmitting(true);
    setModerationMessage(null);

    const messagePayload = {
      channel_id: selectedChannel.id,
      sender_id: currentUser.id,
      sender_name: currentUser.full_name,
      sender_role: currentUser.role,
      sender_avatar: currentUser.avatar_url || (currentUser.role === "teacher" 
        ? "https://images.unsplash.com/photo-1544717305-2782549b5136?w=150" 
        : currentUser.role === "admin" 
          ? "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150"
          : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150"),
      content: inputText
    };

    try {
      const res = await fetch("/api/scholar/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(messagePayload)
      });

      if (res.ok) {
        const data = await res.json();
        // If flagged by automated scanner
        if (data.flagged) {
          setModerationMessage(data.note || "Automated cyber-safety flag triggered.");
        }
        setInputText("");
        fetchMessages(selectedChannel.id);
        if (isModerator) {
          fetchFlaggedMessages();
        }
      }
    } catch (err) {
      console.error("Failed sending msg:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Flag message manually
  const flagMessage = async (msgId: string) => {
    const reason = prompt("State your core concern (e.g. Inappropriate Language, Bullying, Academic Dishonesty):");
    if (reason === null) return; // cancel

    try {
      const res = await fetch(`/api/scholar/messages/${msgId}/flag`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ flagged_by: currentUser.full_name, reason: reason || "General review requested" })
      });

      if (res.ok) {
        alert("Thank you! Under cyber-safety policies, this message has been sequestered and reported to school educators for active moderation.");
        if (selectedChannel) {
          fetchMessages(selectedChannel.id);
        }
        if (isModerator) {
          fetchFlaggedMessages();
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Moderate flag active action
  const moderateMessageAction = async (msgId: string, status: "active" | "deleted_by_mod", remarks: string) => {
    try {
      const res = await fetch(`/api/scholar/messages/${msgId}/moderate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, remarks })
      });

      if (res.ok) {
        fetchFlaggedMessages();
        if (selectedChannel) {
          fetchMessages(selectedChannel.id);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Create channel handling
  const handleCreateChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChannelName.trim()) return;

    try {
      const payload = {
        name: newChannelName,
        type: newChannelType,
        description: newChannelDesc || `SLATE Academic forum for ${newChannelName}`,
        allowed_roles: newChannelRoles,
        created_by: currentUser.id
      };

      const res = await fetch("/api/scholar/channels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        setIsCreateModalOpen(false);
        setNewChannelName("");
        setNewChannelDesc("");
        fetchChannels();
        setSelectedChannel(data.channel);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Create or load Direct Message thread
  const startDirectMessage = async (targetUser: Profile) => {
    // DM channel keys are standard: "dm-[smallerId]-[largerId]"
    const sortedIds = [currentUser.id, targetUser.id].sort();
    const dmChannelId = `dm-${sortedIds[0]}-${sortedIds[1]}`;

    // Check if the channel already exists in current lists
    const existing = channels.find(c => c.id === dmChannelId);
    if (existing) {
      setSelectedChannel(existing);
      setIsDMModalOpen(false);
      return;
    }

    // Otherwise create the channel representation
    try {
      const payload = {
        name: `👤 ${currentUser.full_name} & ${targetUser.full_name} (DM)`,
        type: "direct",
        description: "Approved private school correspondence corridor.",
        allowed_roles: [currentUser.role, targetUser.role],
        created_by: "system",
        channelIdOverride: dmChannelId // Our backend will generate
      };

      const res = await fetch("/api/scholar/channels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          // Let client and backend sync
          id: dmChannelId
        })
      });

      if (res.ok) {
        fetchChannels();
        setIsDMModalOpen(false);
        // Set manual representation so state can select immediately
        const createdChannel: Channel = {
          id: dmChannelId,
          name: `👤 DM with ${targetUser.full_name}`,
          type: "direct",
          allowed_roles: [currentUser.role, targetUser.role],
          created_by: "system",
          description: "Approved private school correspondence corridor."
        };
        setSelectedChannel(createdChannel);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Forbidden words lists management
  const addForbiddenWord = async () => {
    if (!newFlaggedWord.trim()) return;
    try {
      const res = await fetch(`/api/scholar/moderation/words`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word: newFlaggedWord })
      });
      if (res.ok) {
        setNewFlaggedWord("");
        fetchModeratedWords();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const removeForbiddenWord = async (word: string) => {
    try {
      const res = await fetch(`/api/scholar/moderation/words/${word}`, {
        method: "DELETE"
      });
      if (res.ok) {
        fetchModeratedWords();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Filter channels based on tab selections
  const filteredChannels = channels.filter(c => {
    if (currentFilter === "all") return true;
    if (currentFilter === "announcements") return c.type === "announcements";
    if (currentFilter === "class_groups") return c.type === "class_group";
    if (currentFilter === "subject_groups") return c.type === "subject_group";
    if (currentFilter === "clubs") return c.type === "club";
    if (currentFilter === "homework_discussions") return c.type === "homework_discussion";
    if (currentFilter === "directs") return c.type === "direct";
    return true;
  });

  // Check if announcements are blocked for pupils/parents typing
  const isMessagePostingBlocked = selectedChannel?.type === "announcements" && !isModerator;

  // Search filter directory lookup
  const sortedDirectory = availableUsers.filter(u => 
    u.full_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div id="scholar-communication-hub" className="bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded-2xl shadow-lg flex flex-col h-[70vh] overflow-hidden">
      
      {/* Title & Hub Controls bar */}
      <header className="bg-amber-900 border-b border-amber-950 px-5 py-4 text-amber-50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-950 rounded-xl text-amber-300">
            <MessageSquare className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-sm font-serif font-black tracking-wider uppercase leading-none">Scholar Communications Dashboard</h2>
            <p className="text-[10px] text-amber-200 mt-1 font-mono">
              Secure, Structured, Approved School Loop • All conversations are logged & audited
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isModerator && (
            <div className="bg-amber-950/45 border border-amber-800/40 p-0.5 rounded-lg flex items-center text-xs">
              <button
                id="scholar-toggle-chat-btn"
                onClick={() => setModerationTab("chat")}
                className={`px-3 py-1.5 rounded-md font-mono font-bold leading-none uppercase transition text-[10px] cursor-pointer ${
                  moderationTab === "chat" 
                    ? "bg-amber-800 text-amber-100 shadow-sm" 
                    : "text-amber-300 hover:text-white"
                }`}
              >
                School Chat
              </button>
              <button
                id="scholar-toggle-mod-btn"
                onClick={() => setModerationTab("desk")}
                className={`px-3 py-1.5 rounded-md font-mono font-bold leading-none uppercase transition text-[10px] flex items-center gap-1.5 cursor-pointer ${
                  moderationTab === "desk" 
                    ? "bg-red-900 text-red-100 shadow-sm border border-red-950" 
                    : "text-amber-300 hover:text-white"
                }`}
              >
                <Shield className="w-3 h-3" />
                Moderation Desk
                {flaggedMessages.length > 0 && (
                  <span className="w-2 h-2 bg-red-500 rounded-full animate-ping" />
                )}
              </button>
            </div>
          )}

          <div className="bg-amber-955 px-2.5 py-1 rounded font-mono font-black text-[9.5px] uppercase tracking-widest text-amber-200 bg-amber-950/60 border border-amber-800/30">
            {currentUser.role}
          </div>
        </div>
      </header>

      {/* Main Grid View Switcher */}
      {moderationTab === "desk" && isModerator ? (
        
        /* 🛡️ MODERATION AND CONTROL PANEL (EDUCATORS & SCHOOL ADMINS ONLY) */
        <div className="flex-1 overflow-y-auto p-6 bg-stone-50 dark:bg-stone-900 grid grid-cols-1 md:grid-cols-12 gap-6">
          <section className="col-span-8 space-y-6">
            <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-850 pb-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                <h3 className="text-xs font-serif font-black dark:text-white uppercase">Awaiting Active Auditing Logs ({flaggedMessages.length})</h3>
              </div>
              <span className="text-[10px] font-mono text-stone-500 uppercase">Under Gauteng Cyber-Safety Directives</span>
            </div>

            {flaggedMessages.length === 0 ? (
              <div className="bg-stone-100 dark:bg-stone-950 text-stone-500 rounded-xl p-8 border border-stone-200 dark:border-stone-850 text-center text-xs space-y-2">
                <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto" />
                <h4 className="font-bold text-stone-700 dark:text-stone-300">Clean Records Sheet</h4>
                <p className="text-[11px]">All school messages comply with standard cybersecurity and pedagogical rules.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {flaggedMessages.map((msg) => (
                  <div key={msg.id} className="bg-white dark:bg-stone-950 border-2 border-red-950/20 rounded-xl p-4 space-y-3 shadow-xs">
                    <div className="flex justify-between items-center text-[10px] font-mono text-stone-500 pb-1 border-b border-stone-105 dark:border-stone-850">
                      <div>
                        Sent by: <strong className="capitalize text-stone-750 dark:text-stone-200">{msg.sender_name}</strong> ({msg.sender_role})
                      </div>
                      <span className="text-amber-800">Flagged State</span>
                    </div>

                    <p className="text-xs text-stone-800 dark:text-stone-200 bg-red-500/5 p-2 rounded-lg font-sans border border-red-500/10 italic">
                      "{msg.content}"
                    </p>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[9.5px] font-mono text-stone-400">Timestamp: {new Date(msg.created_at).toLocaleString()}</span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {{
                            const rem = prompt("State reason for deletion (e.g. Offensive terms, Bullying):");
                            moderateMessageAction(msg.id, "deleted_by_mod", rem || "Cyber-safety compliance override.");
                          }}}
                          className="px-2.5 py-1 bg-red-950 border border-red-900 hover:bg-red-900 text-red-200 text-[10px] uppercase font-mono font-black rounded-lg transition"
                        >
                          Delete Content
                        </button>
                        <button
                          onClick={() => moderateMessageAction(msg.id, "active", "")}
                          className="px-2.5 py-1 bg-stone-200 dark:bg-stone-850 border border-stone-350 hover:bg-stone-300 text-stone-700 dark:text-stone-300 text-[10px] uppercase font-mono font-black rounded-lg transition"
                        >
                          Dismiss Flag
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Core Word Filters Lists Management */}
          <aside className="col-span-4 space-y-4">
            <div className="bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded-xl p-4 space-y-3 shadow-xs">
              <div className="flex items-center gap-2 border-b border-stone-100 dark:border-stone-850 pb-2">
                <Shield className="w-4 h-4 text-amber-700 font-bold" />
                <h4 className="text-xs font-serif font-black dark:text-white uppercase leading-none">Automated Filter List</h4>
              </div>
              <p className="text-[10px] text-stone-500 leading-relaxed font-sans">
                Messages containing these terms are automatically sequestered, flagged, and cause proctor warnings on active study panels.
              </p>

              <div className="space-y-1 mt-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newFlaggedWord}
                    onChange={(e) => setNewFlaggedWord(e.target.value)}
                    placeholder="New forbidden word..."
                    className="flex-1 px-2 py-1 border border-stone-300 dark:border-stone-800 text-[11px] font-mono rounded-md bg-stone-50 dark:bg-stone-900 dark:text-white focus:outline-hidden"
                  />
                  <button
                    onClick={addForbiddenWord}
                    className="p-1 px-2.5 bg-amber-900 hover:bg-amber-800 text-amber-100 rounded-md text-xs font-bold font-mono"
                  >
                    Add
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-3 max-h-40 overflow-y-auto pt-2">
                  {moderatedWords.map((word) => (
                    <span 
                      key={word}
                      className="px-2 py-0.5 bg-stone-100 dark:bg-stone-850 border border-stone-300 dark:border-stone-850 text-[10px] font-mono text-stone-605 dark:text-stone-300 flex items-center gap-1 rounded-sm uppercase font-bold"
                    >
                      {word}
                      <button 
                        onClick={() => removeForbiddenWord(word)}
                        className="text-red-500 hover:text-red-700 font-bold ml-1 cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>

      ) : (

        /* 💬 CHAT BOARD SYSTEM VIEW */
        <div className="flex-1 flex overflow-hidden">
          
          {/* Side channels selectors sidebar (left) */}
          <aside className="w-64 border-r border-stone-200 dark:border-stone-850 bg-stone-100 dark:bg-stone-900/60 flex flex-col">
            
            {/* Filter buttons selector */}
            <div className="p-3 border-b border-stone-200 dark:border-stone-850 space-y-2 bg-white dark:bg-stone-950">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-widest">Forums & Groups</span>
                {isModerator && (
                  <button
                    id="scholar-create-channel-btn"
                    onClick={() => setIsCreateModalOpen(true)}
                    className="p-1 text-amber-800 hover:text-amber-950 hover:bg-stone-100 rounded-md transition cursor-pointer"
                    title="Setup Approved School Group"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Grid filter selectors */}
              <div className="grid grid-cols-2 gap-1 text-[9px] font-mono uppercase font-black text-center">
                <button
                  onClick={() => setCurrentFilter("all")}
                  className={`py-1 px-1 rounded-md transition border cursor-pointer ${
                    currentFilter === "all" 
                      ? "bg-amber-900 border-amber-950 text-amber-100" 
                      : "bg-stone-100 dark:bg-stone-900 text-stone-500 border-stone-200 dark:border-stone-850"
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setCurrentFilter("announcements")}
                  className={`py-1 px-1 rounded-md transition border cursor-pointer ${
                    currentFilter === "announcements" 
                      ? "bg-amber-900 border-amber-950 text-amber-100" 
                      : "bg-stone-100 dark:bg-stone-900 text-stone-500 border-stone-200 dark:border-stone-850"
                  }`}
                >
                  Announce
                </button>
                <button
                  onClick={() => setCurrentFilter("class_groups")}
                  className={`py-1 px-1 rounded-md transition border cursor-pointer ${
                    currentFilter === "class_groups" 
                      ? "bg-amber-900 border-amber-950 text-amber-100" 
                      : "bg-stone-100 dark:bg-stone-900 text-stone-500 border-stone-200 dark:border-stone-850"
                  }`}
                >
                  Classes
                </button>
                <button
                  onClick={() => setCurrentFilter("clubs")}
                  className={`py-1 px-1 rounded-md transition border cursor-pointer ${
                    currentFilter === "clubs" 
                      ? "bg-amber-900 border-amber-950 text-amber-100" 
                      : "bg-stone-100 dark:bg-stone-900 text-stone-500 border-stone-200 dark:border-stone-850"
                  }`}
                >
                  Clubs
                </button>
              </div>

              <button
                id="scholar-open-dm-modal-btn"
                onClick={() => setIsDMModalOpen(true)}
                className="w-full mt-1.5 py-1 text-center bg-stone-900 hover:bg-stone-800 text-stone-200 rounded text-[9.5px] font-mono tracking-wide uppercase font-black transition cursor-pointer"
              >
                👤 Direct Message corridor
              </button>
            </div>

            {/* Channels Lists */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {filteredChannels.length === 0 ? (
                <div className="p-4 text-center text-[10px] text-stone-400 font-mono italic">
                  No structures available.
                </div>
              ) : (
                filteredChannels.map((chan) => {
                  const isSelected = selectedChannel?.id === chan.id;
                  return (
                    <button
                      key={chan.id}
                      onClick={() => setSelectedChannel(chan)}
                      className={`w-full text-left px-3 py-2 rounded-xl transition flex flex-col cursor-pointer ${
                        isSelected 
                          ? "bg-amber-900) bg-amber-950/10 border border-amber-800/20 text-amber-900 dark:text-amber-200 font-bold" 
                          : "text-stone-605 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-800/40"
                      }`}
                    >
                      <span className="text-xs font-serif break-words leading-tight">{chan.name}</span>
                      <span className="text-[8px] font-mono uppercase text-stone-400 mt-0.5 tracking-wider">
                        {chan.type.replace("_", " ")}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* Active dialogue workspace (right) */}
          <section className="flex-1 bg-white dark:bg-stone-950 flex flex-col overflow-hidden">
            
            {/* Header info */}
            {selectedChannel ? (
              <>
                <div className="px-5 py-3 border-b border-stone-200 dark:border-stone-850 bg-stone-50 dark:bg-stone-900/40 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-xs font-serif font-black dark:text-white uppercase flex items-center gap-1.5">
                      {selectedChannel.name}
                      {selectedChannel.type === "announcements" && <Lock className="w-3 h-3 text-red-500" />}
                    </h3>
                    <p className="text-[10.5px] text-stone-500 font-sans mt-0.5 leading-none">
                      {selectedChannel.description}
                    </p>
                  </div>

                  {selectedChannel.type === "homework_discussion" && (
                    <div className="bg-[#38bdf8]/10 text-sky-850 dark:text-sky-300 border border-sky-450/20 px-2.5 py-1 rounded font-mono font-black text-[9.5px] tracking-wider uppercase leading-none">
                      Linked to active tasks progress tracker
                    </div>
                  )}

                  {selectedChannel.type === "announcements" && (
                    <div className="bg-red-500/10 text-red-700 dark:text-red-300 border border-red-500/10 px-2.5 py-1 rounded font-mono font-black text-[9.5px] tracking-wider uppercase leading-none flex items-center gap-1">
                      <LockKeyhole className="w-2.5 h-2.5" /> Broadcast-Only
                    </div>
                  )}
                </div>

                {/* Messages ledger container */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                  {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-2">
                      <div className="p-3 bg-amber-500/5 text-amber-700 dark:text-amber-400 rounded-2xl">
                        <MessageSquare className="w-8 h-8" />
                      </div>
                      <h4 className="text-xs font-serif font-black text-stone-800 dark:text-stone-200 uppercase leading-none">No communications recorded yet</h4>
                      <p className="text-[10px] text-stone-400 max-w-sm">
                        This is a closed school channel. Submit your queries, peer study logs, or notes under educator proctors check.
                      </p>
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const isSelf = msg.sender_id === currentUser.id;
                      const isGradedFaculty = msg.sender_role === "teacher" || msg.sender_role === "admin";
                      const isFlagged = msg.moderation_status === "flagged";

                      return (
                        <div 
                          key={msg.id} 
                          className={`flex items-start gap-3 max-w-[85%] ${
                            isSelf ? "ml-auto flex-row-reverse" : "mr-auto"
                          }`}
                        >
                          {/* Avatar icon */}
                          <img 
                            src={msg.sender_avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150"} 
                            alt="Avatar" 
                            className="w-8 h-8 rounded-full border border-stone-300 dark:border-stone-850 object-cover flex-shrink-0"
                            referrerPolicy="no-referrer"
                          />

                          <div className="space-y-1 text-left">
                            <div className={`flex items-center gap-1.5 font-mono ${isSelf ? "justify-end" : ""}`}>
                              <span className="text-[10px] font-bold text-stone-750 dark:text-stone-300 capitalize">
                                {msg.sender_name}
                              </span>
                              
                              {/* Distinct Role Badges under approved structure guidelines */}
                              <span className={`text-[8px] font-black uppercase px-1 rounded-sm leading-none ${
                                msg.sender_role === "teacher" 
                                  ? "bg-amber-900 text-amber-50" 
                                  : msg.sender_role === "admin" 
                                    ? "bg-red-950 text-red-100 border border-red-900" 
                                    : msg.sender_role === "parent" 
                                      ? "bg-purple-900 text-purple-100" 
                                      : "bg-stone-200 dark:bg-stone-800 text-stone-605 dark:text-stone-400"
                              }`}>
                                {msg.sender_role}
                              </span>

                              <span className="text-[8px] text-stone-400">
                                {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>

                            {/* Main speech bubbles */}
                            <div className={`p-3 rounded-2xl text-xs leading-relaxed break-words font-sans relative group ${
                              isSelf 
                                ? "bg-amber-950 text-amber-100 rounded-tr-none" 
                                : isGradedFaculty
                                  ? "bg-stone-100 dark:bg-stone-900 border-l-4 border-amber-800 dark:text-white rounded-tl-none shadow-xs"
                                  : "bg-stone-105/90 bg-stone-200/30 dark:bg-stone-900/60 text-stone-800 dark:text-stone-300 rounded-tl-none"
                            }`}>
                              {isFlagged ? (
                                <span className="flex items-center gap-1.5 text-stone-400 italic">
                                  <AlertTriangle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
                                  [Content under active school cyber-safety review]
                                </span>
                              ) : (
                                msg.content
                              )}

                              {/* Action controls under cybersecurity rules */}
                              {!isSelf && (
                                <div className="absolute right-2 -bottom-2 hidden group-hover:flex items-center gap-1 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 px-1.5 py-0.5 rounded-md shadow-xs">
                                  <button
                                    onClick={() => flagMessage(msg.id)}
                                    className="p-1 hover:bg-stone-100 dark:hover:bg-stone-750 text-stone-500 hover:text-red-500 transition rounded-md"
                                    title="Report inappropriate context"
                                  >
                                    <Flag className="w-3 h-3" />
                                  </button>

                                  {isModerator && (
                                    <button
                                      onClick={() => {
                                        const note = prompt("Specify deletion reason note:");
                                        moderateMessageAction(msg.id, "deleted_by_mod", note || "Moderator Override.");
                                      }}
                                      className="p-1 hover:bg-stone-100 dark:hover:bg-stone-750 text-stone-500 hover:text-red-500 transition rounded-md"
                                      title="educator delete override"
                                    >
                                      <Trash2 className="w-3 h-3 text-red-500" />
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messageEndRef} />
                </div>

                {/* Cyber safety messages/warnings banner */}
                {moderationMessage && (
                  <div className="mx-5 mb-2 bg-yellow-500/10 border border-yellow-850/20 px-3 py-2 rounded-xl text-yellow-800 dark:text-yellow-400 text-[10.5px] font-mono flex items-center justify-between gap-3 leading-none">
                    <span className="flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-yellow-500 flex-shrink-0 animate-bounce" />
                      {moderationMessage}
                    </span>
                    <button 
                      onClick={() => setModerationMessage(null)}
                      className="text-stone-500 hover:text-stone-800 font-bold"
                    >
                      ×
                    </button>
                  </div>
                )}

                {/* Message input field bar */}
                <div className="p-4 border-t border-stone-200 dark:border-stone-850 bg-stone-50 dark:bg-stone-900/35">
                  {isMessagePostingBlocked ? (
                    <div className="bg-stone-105 bg-stone-200/25 dark:bg-stone-900 border border-stone-250 dark:border-stone-850 p-3 rounded-xl flex items-center gap-3 text-stone-500 text-xs">
                      <Lock className="w-4 h-4 text-stone-400 flex-shrink-0" />
                      <p className="leading-snug">
                        Announcements channel is read-only for pupils and guardians to keep school directives clear.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleSendMessage} className="flex gap-2.5">
                      <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder={selectedChannel.type === "direct" ? "Type private correspondence message..." : `Send a message to ${selectedChannel.name}...`}
                        className="flex-1 px-4 py-2.5 border border-stone-300 dark:border-stone-800 rounded-xl bg-white dark:bg-stone-950 text-xs dark:text-white focus:outline-hidden focus:border-amber-900"
                        disabled={isSubmitting}
                      />
                      <button
                        type="submit"
                        disabled={isSubmitting || !inputText.trim()}
                        className="px-4 py-2.5 bg-amber-900 hover:bg-amber-850 text-amber-100 rounded-xl font-bold transition flex items-center gap-1 text-xs cursor-pointer disabled:opacity-50"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send</span>
                      </button>
                    </form>
                  )}
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-4">
                <div className="p-4 bg-stone-100 dark:bg-stone-900 rounded-full text-stone-400">
                  <MessageSquare className="w-10 h-10" />
                </div>
                <div>
                  <h4 className="text-sm font-serif font-black dark:text-white uppercase leading-none">Choose Channel Profile</h4>
                  <p className="text-[11px] text-stone-400 mt-2 max-w-sm">
                    Select a high school study group, club, announcements list, or open a DM channel on approved school spaces.
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* MODAL: DIRECT MESSAGING VISITOR PICKER */}
      {isDMModalOpen && (
        <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-stone-900 border-4 border-amber-950 max-w-lg w-full rounded-2xl p-6 shadow-2xl relative">
            <button 
              onClick={() => setIsDMModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 hover:bg-stone-105 dark:hover:bg-stone-800 text-stone-500 hover:text-stone-850 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 border-b border-stone-200 dark:border-stone-800 pb-3 mb-4">
              <div className="p-2 bg-stone-100 dark:bg-stone-950 rounded-xl text-stone-700 dark:text-stone-300">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-serif font-black dark:text-white uppercase leading-none">Find Member Directory</h3>
                <p className="text-[10px] text-stone-500 mt-1 font-mono">
                  Approved staff list, parents, and classmates logs. No unsolicited accounts can be requested.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {/* Directory search input */}
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by full name or academic role..."
                className="w-full px-3 py-2 border border-stone-300 dark:border-stone-800 rounded-xl bg-stone-50 dark:bg-stone-950 text-xs dark:text-white focus:outline-hidden"
              />

              {/* Members directories lists */}
              <div className="max-h-60 overflow-y-auto space-y-1 pr-1">
                {sortedDirectory.length === 0 ? (
                  <div className="text-center py-6 text-xs text-stone-400 font-mono italic">
                    No results found in approved lists.
                  </div>
                ) : (
                  sortedDirectory.map((user) => (
                    <button
                      key={user.id}
                      onClick={() => startDirectMessage(user)}
                      className="w-full text-left p-2.5 rounded-xl transition hover:bg-stone-200/50 dark:hover:bg-stone-850 flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-stone-300 dark:bg-stone-800 text-[10px] font-mono uppercase text-stone-600 dark:text-stone-300 flex items-center justify-center font-bold">
                          {user.full_name.substring(0, 2)}
                        </div>
                        <div>
                          <h4 className="text-xs font-bold dark:text-white leading-none">{user.full_name}</h4>
                          <span className="text-[10px] text-stone-400 mt-1 block">{user.email}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[8px] font-black uppercase tracking-wider font-mono px-2 py-0.5 bg-amber-900/10 text-amber-800 dark:text-amber-300 rounded">
                          {user.role}
                        </span>
                        <span className="text-[10px] text-stone-400">→</span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: APPROVED FORUM GROUP INITIALIZATION */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form onSubmit={handleCreateChannel} className="bg-white dark:bg-stone-900 border-4 border-amber-950 max-w-lg w-full rounded-2xl p-6 shadow-2xl space-y-4 relative">
            <button 
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 hover:bg-stone-105 dark:hover:bg-stone-800 text-stone-500 hover:text-stone-850 rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 border-b border-stone-200 dark:border-stone-800 pb-3">
              <div className="p-2 bg-amber-500/10 text-amber-700 dark:text-amber-400 rounded-xl">
                <Plus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-serif font-black dark:text-white uppercase leading-none font-bold">Setup Approved Structure</h3>
                <p className="text-[10px] text-stone-550 dark:text-stone-405 text-stone-500 mt-1 font-mono">
                  Authorized educators/admins can instantiate strict CAPS discussion environments.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex flex-col gap-1 text-left">
                <label className="text-[10px] font-mono font-bold text-stone-400 uppercase">Forum Group Name</label>
                <input
                  type="text"
                  required
                  value={newChannelName}
                  onChange={(e) => setNewChannelName(e.target.value)}
                  placeholder="e.g. ♟️ Chess Pioneers Club or Grade 9 Science Projects"
                  className="px-3 py-2 border border-stone-305 dark:border-stone-850 rounded-xl text-xs bg-stone-50 dark:bg-stone-950 dark:text-white focus:outline-hidden"
                />
              </div>

              <div className="flex flex-col gap-1 text-left font-sans">
                <label className="text-[10px] font-mono font-bold text-stone-400 uppercase">Forum Topic Stream Category</label>
                <select
                  value={newChannelType}
                  onChange={(e) => setNewChannelType(e.target.value as any)}
                  className="px-3 py-2 border border-stone-305 dark:border-stone-850 rounded-xl text-xs bg-stone-50 dark:bg-stone-950 dark:text-white focus:outline-hidden"
                >
                  <option value="class_group">Class Circle Integration</option>
                  <option value="subject_group">Subject Broad-learning Channel</option>
                  <option value="club">Recreational/Co-curricular Club</option>
                  <option value="homework_discussion">Active Homework Discussion</option>
                </select>
              </div>

              <div className="flex flex-col gap-1 text-left">
                <label className="text-[10px] font-mono font-bold text-stone-400 uppercase">Aesthetic Description Overview</label>
                <input
                  type="text"
                  value={newChannelDesc}
                  onChange={(e) => setNewChannelDesc(e.target.value)}
                  placeholder="e.g. Practicing algorithmic puzzles and logical formulations together"
                  className="px-3 py-2 border border-stone-305 dark:border-stone-850 text-xs rounded-xl bg-stone-50 dark:bg-stone-950 dark:text-white focus:outline-hidden"
                />
              </div>

              <div className="flex flex-col gap-1 text-left font-sans text-xs">
                <span className="text-[10px] font-mono font-bold text-stone-400 uppercase block mb-1">Permited Roles Layout</span>
                <div className="flex flex-wrap gap-4 pt-1 font-mono text-[10.5px]">
                  {["learner", "teacher", "parent", "admin"].map((role) => {
                    const active = newChannelRoles.includes(role);
                    return (
                      <label key={role} className="flex items-center gap-1.5 cursor-pointer capitalize">
                        <input
                          type="checkbox"
                          checked={active}
                          onChange={() => {
                            if (active) {
                              setNewChannelRoles(newChannelRoles.filter(r => r !== role));
                            } else {
                              setNewChannelRoles([...newChannelRoles, role]);
                            }
                          }}
                          className="rounded border-stone-300 dark:border-stone-800 bg-stone-50 text-amber-900 cursor-pointer"
                        />
                        <span>{role}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-amber-900 hover:bg-amber-850 text-amber-100 rounded-xl font-bold font-mono uppercase tracking-wider text-xs transition cursor-pointer"
            >
              Verify & Instantiate Workspace Group
            </button>
          </form>
        </div>
      )}

    </div>
  );
}

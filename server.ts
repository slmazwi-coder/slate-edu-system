import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Centralized mock data storage representing backend database state
let dbClassrooms = [
  {
    id: "class-1",
    name: "Grade 9A Mathematics",
    grade: "Grade 9 (CAPS)",
    teacher_id: "demo-teacher",
    teacher_name: "Dumisani Ndlovu",
    invite_code: "MATH9A",
    created_at: new Date(Date.now() - 3600000 * 24 * 10).toISOString()
  },
  {
    id: "class-2",
    name: "Grade 8C Natural Sciences",
    grade: "Grade 8 (CAPS)",
    teacher_id: "demo-teacher",
    teacher_name: "Dumisani Ndlovu",
    invite_code: "SCI8C",
    created_at: new Date(Date.now() - 3600000 * 24 * 8).toISOString()
  }
];

let dbAssignments = [
  {
    id: "assign-1",
    classroom_id: "class-1",
    classroom_name: "Grade 9A Mathematics",
    title: "Ratios and Proportions Study Canvas",
    description: "Draw on the slate drawing board to explain fractions sequentially. Subdivide a circle into exactly 4 equal parts and write down the corresponding fractions under standard algebra rules. Be precise with lines.",
    due_date: "2026-06-15",
    max_score: 100,
    created_at: new Date(Date.now() - 3600000 * 48).toISOString()
  },
  {
    id: "assign-2",
    classroom_id: "class-2",
    classroom_name: "Grade 8C Natural Sciences",
    title: "Bohr Diagrams & Atomic Structures",
    description: "Draw a simple atomic model showing neutrons, protons, and oxygen electrons. Label the rings clearly using colored chalk pixels on the writing slate board.",
    due_date: "2026-06-20",
    max_score: 50,
    created_at: new Date(Date.now() - 3600000 * 24).toISOString()
  }
];

let dbSubmissions: any[] = [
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
    submitted_at: new Date(Date.now() - 3600000 * 3).toISOString(),
    graded_at: new Date(Date.now() - 3600000 * 2).toISOString()
  }
];

let dbHomeworkList = [
  {
    id: "hw-1",
    classroom_id: "class-1",
    title: "Algebraic Formulas & BODMAS Order",
    description: "Solve the 5 fractional equations. Ensure you write algebraic divisions row by row on your drawing slate.",
    timer_minutes: 30,
    due_date: "2026-06-10T23:59:59Z",
    max_score: 50,
    auto_reminder_enabled: true,
    created_at: new Date(Date.now() - 3600500 * 10).toISOString(),
    open_time: "18:00",
    close_time: "22:00",
    browser_tab_lock: true,
    browser_camera_lock: false
  },
  {
    id: "hw-2",
    classroom_id: "class-2",
    title: "Matter & Materials: Atoms and Compounds",
    description: "Review chemistry milestones. Sketch the nuclear structures of oxygen, nitrogen, and helium.",
    timer_minutes: 45,
    due_date: "2026-06-25T23:59:59Z",
    max_score: 80,
    auto_reminder_enabled: true,
    created_at: new Date(Date.now() - 3600505 * 12).toISOString(),
    open_time: "06:00",
    close_time: "23:59",
    browser_tab_lock: false,
    browser_camera_lock: false
  }
];

let dbHomeworkProgress: any[] = [
  {
    id: "prog-1",
    homework_id: "hw-1",
    learner_id: "demo-learner",
    learner_name: "Lerato Molefe",
    status: "in_progress",
    seconds_spent: 340,
    auto_reminder_sent: false,
    tab_warnings: 1,
    proctoring_alerts: ["Tab switched once during active study session"]
  },
  {
    id: "prog-2",
    homework_id: "hw-2",
    learner_id: "demo-learner",
    learner_name: "Lerato Molefe",
    status: "not_started",
    seconds_spent: 0,
    auto_reminder_sent: false,
    tab_warnings: 0,
    proctoring_alerts: []
  },
  {
    id: "prog-3",
    homework_id: "hw-1",
    learner_id: "demo-learner-sibling",
    learner_name: "Sipho Molefe",
    status: "completed",
    seconds_spent: 1200,
    auto_reminder_sent: false,
    tab_warnings: 3,
    proctoring_alerts: ["Multiple window loss warning triggers during algebraic exam session"]
  }
];

let dbAssessmentsList = [
  {
    id: "ass-1",
    classroom_id: "class-1",
    title: "Module 1 Assessment: Equations & Factorization",
    instructions: "Answer all equations. You will receive real-time automated score evaluation and pedagogical feedback upon submit.",
    is_mock_exam: false,
    timer_minutes: 15,
    created_at: new Date(Date.now() - 3600000 * 48).toISOString(),
    open_time: "08:00",
    close_time: "22:00",
    browser_tab_lock: true,
    browser_camera_lock: false
  },
  {
    id: "exam-1",
    classroom_id: "class-1",
    title: "National Senior Certificate (CAPS) Pilot Mock Exam",
    instructions: "Official mathematics timed mock exam. Do not navigate away from the window. Answer all units of algebra and geometries. Tab lockdown runs live.",
    is_mock_exam: true,
    timer_minutes: 40,
    created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
    open_time: "14:00",
    close_time: "23:59",
    browser_tab_lock: true,
    browser_camera_lock: true
  }
];

let dbQuestionsList = [
  {
    id: "q-1",
    assessment_id: "ass-1",
    type: "multiple_choice",
    question_text: "Which of the following represents the correct factorized state of x² - 9?",
    options: ["(x - 3)(x - 3)", "(x + 3)(x - 3)", "(x + 9)(x - 1)", "(x + 3)(x + 3)"],
    correct_answer: "(x + 3)(x - 3)",
    max_marks: 5
  },
  {
    id: "q-2",
    assessment_id: "ass-1",
    type: "short_answer",
    question_text: "Solve for y in the basic equation: 2y + 8 = 20",
    correct_answer: "6",
    max_marks: 5
  },
  {
    id: "q-3",
    assessment_id: "ass-1",
    type: "essay",
    question_text: "Briefly explain why we must maintain balance on both sides of an algebraic equation when applying operations.",
    max_marks: 10
  },
  {
    id: "mq-1",
    assessment_id: "exam-1",
    type: "multiple_choice",
    question_text: "Calculate 15% of R1200 according to South African standard tax formulas.",
    options: ["R120", "R150", "R180", "R200"],
    correct_answer: "R180",
    max_marks: 10
  },
  {
    id: "mq-2",
    assessment_id: "exam-1",
    type: "short_answer",
    question_text: "Specify the value of the hypotenuse if the relative sides of a right-angled triangle are 3cm and 4cm.",
    correct_answer: "5",
    max_marks: 15
  },
  {
    id: "mq-3",
    assessment_id: "exam-1",
    type: "essay",
    question_text: "Compare and contrast the mathematical differences between direct proportions and inverse proportions using realistic CAPS syllabus market examples.",
    max_marks: 25
  }
];

let dbAssessmentResponses = [
  {
    id: "res-1",
    assessment_id: "ass-1",
    learner_id: "demo-learner",
    learner_name: "Lerato Molefe",
    answers: {
      "q-1": "(x + 3)(x - 3)",
      "q-2": "6",
      "q-3": "We must perform the exact operations to maintain the logical truth value equivalency."
    },
    status: "graded",
    total_score: 18,
    feedback: "Spectacular factorization logic. Keep up the flawless math precision!",
    submitted_at: new Date(Date.now() - 3600000 * 2).toISOString()
  }
];

// List of enrolled learners
let dbLearners = [
  { id: "demo-learner", name: "Lerato Molefe", email: "lerato.learner@slate.co.za", student_number: "SL-90412", grade: "Grade 9", active_streak: 5, stars: 12, completed_tasks: 8, enrolled_classes: ["class-1", "class-2"] },
  { id: "demo-learner-sibling", name: "Sipho Molefe", email: "sipho.student@slate.co.za", student_number: "SL-88415", grade: "Grade 8", active_streak: 4, stars: 9, completed_tasks: 6, enrolled_classes: ["class-2"] },
  { id: "student-jabu", name: "Jabu Ndlovu", email: "jabu.ndlovu@slate.co.za", student_number: "SL-91122", grade: "Grade 9", active_streak: 2, stars: 4, completed_tasks: 3, enrolled_classes: ["class-1"] },
  { id: "student-amina", name: "Amina Bester", email: "amina.b@slate.co.za", student_number: "SL-90234", grade: "Grade 9", active_streak: 7, stars: 15, completed_tasks: 9, enrolled_classes: ["class-1"] }
];

// Scholar Communication System Mock Database Schema
let dbScholarChannels = [
  {
    id: "ann-primary",
    name: "📢 High School Announcements",
    type: "announcements",
    allowed_roles: ["admin", "teacher", "parent", "learner"],
    created_by: "system",
    description: "Official updates for the academic year. Read-only for learners and parents."
  },
  {
    id: "class-1-group",
    name: "👥 Grade 9A Math Study Circle",
    type: "class_group",
    classroom_id: "class-1",
    allowed_roles: ["admin", "teacher", "learner"],
    created_by: "demo-teacher",
    description: "Collaborative equations practice and study logs."
  },
  {
    id: "subject-sci-group",
    name: "🔬 Natural Sciences Exploration",
    type: "subject_group",
    subject_name: "Natural Sciences",
    allowed_roles: ["admin", "teacher", "learner", "parent"],
    created_by: "demo-teacher",
    description: "Bohr atomic structure and molecular chemistry notes."
  },
  {
    id: "club-chess",
    name: "♟️ Slate Chess Pioneers",
    type: "club",
    allowed_roles: ["admin", "teacher", "learner"],
    created_by: "demo-admin",
    description: "Tactical positioning, practice records, and tourney announcements."
  },
  {
    id: "club-coding",
    name: "💻 NextGen Tech Club",
    type: "club",
    allowed_roles: ["admin", "teacher", "learner"],
    created_by: "demo-admin",
    description: "Digital slates, algorithms, and logic puzzles."
  },
  {
    id: "hw-disc-hw-1",
    name: "📚 Homework: BODMAS & Algebra",
    type: "homework_discussion",
    homework_id: "hw-1",
    allowed_roles: ["admin", "teacher", "learner"],
    created_by: "demo-teacher",
    description: "Discussions specifically tied to algebraic formulas homework."
  }
];

let dbScholarMessages = [
  {
    id: "msg-s1",
    channel_id: "ann-primary",
    sender_id: "demo-teacher",
    sender_name: "Dumisani Ndlovu",
    sender_role: "teacher",
    sender_avatar: "https://images.unsplash.com/photo-1544717205-2782549b5136?w=150",
    content: "Notice: The CAPS Timed Algebra Assessment has been released. Please navigate to your Exam Proctoring environment to commence. Standard BODMAS policies enforce tab-lockdown.",
    created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
    moderation_status: "active"
  },
  {
    id: "msg-s2",
    channel_id: "class-1-group",
    sender_id: "demo-teacher",
    sender_name: "Dumisani Ndlovu",
    sender_role: "teacher",
    sender_avatar: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=150",
    content: "Welcome everyone to our Grade 9A Math Study Circle. Feel free to raise questions on algebraic formulas or fractions here.",
    created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
    moderation_status: "active"
  },
  {
    id: "msg-s3",
    channel_id: "class-1-group",
    sender_id: "student-jabu",
    sender_name: "Jabu Ndlovu",
    sender_role: "learner",
    sender_avatar: "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=150",
    content: "Sir, when factoring x² - 9, do we always use the difference of squares rule? I wrote (x+3)(x-3) on my draw board and it was graded correct.",
    created_at: new Date(Date.now() - 3600000 * 23).toISOString(),
    moderation_status: "active"
  },
  {
    id: "msg-s4",
    channel_id: "class-1-group",
    sender_id: "demo-learner",
    sender_name: "Lerato Molefe",
    sender_role: "learner",
    sender_avatar: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=150",
    content: "Yes Jabu! Because it is (x)² - (3)², which expands precisely to (x - 3)(x + 3). Let's wait for Mr. Ndlovu to confirm.",
    created_at: new Date(Date.now() - 3600000 * 22.5).toISOString(),
    moderation_status: "active"
  },
  {
    id: "msg-s5",
    channel_id: "class-1-group",
    sender_id: "demo-teacher",
    sender_name: "Dumisani Ndlovu",
    sender_role: "teacher",
    sender_avatar: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=150",
    content: "Lerato is 100% correct! Great collaborative work. Beautiful explanation.",
    created_at: new Date(Date.now() - 3600000 * 22).toISOString(),
    moderation_status: "active"
  },
  {
    id: "msg-s6",
    channel_id: "dm-demo-learner-demo-teacher",
    sender_id: "demo-learner",
    sender_name: "Lerato Molefe",
    sender_role: "learner",
    sender_avatar: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=150",
    content: "Hello Mr. Ndlovu, I was practicing on the slate and noticed the proctoring tab warning. I got 1 warning because I opened my formula pdf is that fine?",
    created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
    moderation_status: "active"
  },
  {
    id: "msg-s7",
    channel_id: "dm-demo-learner-demo-teacher",
    sender_id: "demo-teacher",
    sender_name: "Dumisani Ndlovu",
    sender_role: "teacher",
    sender_avatar: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=150",
    content: "Thanks for raising this, Lerato. Since it's a model session it's fine, but during formal examinations, tab-switching triggers flags. Please memorize formulas ahead of time.",
    created_at: new Date(Date.now() - 3600000 * 11).toISOString(),
    moderation_status: "active"
  },
  {
    id: "msg-s8",
    channel_id: "dm-demo-teacher-parent-thabiso",
    sender_id: "demo-teacher",
    sender_name: "Dumisani Ndlovu",
    sender_role: "teacher",
    sender_avatar: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=150",
    content: "Dear parents, Sipho has been making fantastic strides in Natural Sciences ecology! But his mathematics homework could use a bit more support. Keep supporting him at home with division operations.",
    created_at: new Date(Date.now() - 3600000 * 18).toISOString(),
    moderation_status: "active"
  }
];

let dbScholarFlaggedWords = ["cheat", "hacked", "leak", "stupid", "idiot", "nonsense", "useless", "trash", "hate", "dumb", "fuck", "shit"];

let dbSlateDevices = [
  {
    id: "device-1",
    learner_id: "demo-learner",
    learner_name: "Lerato Molefe",
    parent_id: "parent-thabiso",
    school_id: "school-vuka",
    serial_number: "SLATE-90412-ZA",
    battery_level: 84,
    os_version: "SLATE-OS v2.4 (Android 14)",
    status: "online",
    lock_state: "unlocked",
    active_mode: "standard",
    allowed_urls: ["https://education.gov.za", "https://slate.co.za", "https://wikipedia.org"],
    restricted_apps: ["Tiktok", "Instagram", "Facebook", "Snapchat"],
    last_ping: new Date().toISOString()
  },
  {
    id: "device-2",
    learner_id: "demo-learner-sibling",
    learner_name: "Sipho Molefe",
    parent_id: "parent-thabiso",
    school_id: "school-vuka",
    serial_number: "SLATE-88415-ZA",
    battery_level: 42,
    os_version: "SLATE-OS v2.4 (Android 14)",
    status: "online",
    lock_state: "locked",
    active_mode: "homework",
    allowed_urls: ["https://education.gov.za", "https://slate.co.za"],
    restricted_apps: ["Tiktok", "Instagram", "Facebook", "Snapchat", "Youtube Games"],
    last_ping: new Date().toISOString()
  },
  {
    id: "device-3",
    learner_id: "student-jabu",
    learner_name: "Jabu Ndlovu",
    parent_id: "parent-jabu",
    school_id: "school-vuka",
    serial_number: "SLATE-91122-ZA",
    battery_level: 91,
    os_version: "SLATE-OS v2.3 (Android 13)",
    status: "online",
    lock_state: "unlocked",
    active_mode: "study",
    allowed_urls: ["https://education.gov.za", "https://slate.co.za", "https://khanacademy.org"],
    restricted_apps: ["Tiktok", "Instagram"],
    last_ping: new Date().toISOString()
  },
  {
    id: "device-4",
    learner_id: "student-amina",
    learner_name: "Amina Bester",
    parent_id: null,
    school_id: "school-vuka",
    serial_number: "SLATE-90234-ZA",
    battery_level: 68,
    os_version: "SLATE-OS v2.4 (Android 14)",
    status: "offline",
    lock_state: "unlocked",
    active_mode: "standard",
    allowed_urls: ["https://khanacademy.org"],
    restricted_apps: ["Tiktok", "Instagram"],
    last_ping: new Date(Date.now() - 3600000 * 4).toISOString()
  }
];

let dbSlateDeviceHistory = [
  {
    id: "log-1",
    device_id: "device-2",
    triggered_by: "parent",
    triggered_by_name: "Thabiso Khumalo",
    action_type: "change_mode",
    previous_state: "standard",
    new_state: "homework",
    timestamp: new Date(Date.now() - 1800000).toISOString()
  },
  {
    id: "log-2",
    device_id: "device-2",
    triggered_by: "parent",
    triggered_by_name: "Thabiso Khumalo",
    action_type: "lock",
    previous_state: "unlocked",
    new_state: "locked",
    timestamp: new Date(Date.now() - 600000).toISOString()
  }
];

/**
 * Lazy initialization of GoogleGenAI client to avoid startup crashes if key is omitted.
 */
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === "MY_GEMINI_API_KEY" || key.trim() === "") {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for body parsing
  app.use(express.json());

  // API Endpoints
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // ==========================================
  // SYNCED PORTALS CRUD ENDPOINTS FOR SLATE
  // ==========================================

  // 1. Classroom Management
  app.get("/api/classrooms", (req, res) => {
    res.json(dbClassrooms);
  });

  app.post("/api/classrooms", (req, res) => {
    const { name, grade, teacher_id, invite_code } = req.body;
    if (!name || !grade || !teacher_id) {
       res.status(400).json({ error: "Missing required classroom parameters." });
       return;
    }
    const newClassroom = {
      id: `class-${Math.random().toString(36).substring(2, 11)}`,
      name,
      grade,
      teacher_id,
      teacher_name: "Dumisani Ndlovu",
      invite_code: invite_code || Math.random().toString(36).substring(2, 8).toUpperCase(),
      created_at: new Date().toISOString()
    };
    dbClassrooms.push(newClassroom);
    res.status(201).json(newClassroom);
  });

  // 2. Learner Management & Roster list
  app.get("/api/classrooms/:classId/learners", (req, res) => {
    const { classId } = req.params;
    const enrolled = dbLearners.filter(l => l.enrolled_classes.includes(classId));
    res.json(enrolled);
  });

  app.get("/api/learners", (req, res) => {
    res.json(dbLearners);
  });

  // 3. Assignments (Drawing canvas outlines)
  app.get("/api/assignments", (req, res) => {
    res.json(dbAssignments);
  });

  app.post("/api/assignments", (req, res) => {
    const { classroom_id, title, description, due_date, max_score } = req.body;
    if (!classroom_id || !title || !description) {
       res.status(400).json({ error: "Missing classroom_id, title, or description." });
       return;
    }
    const classroom = dbClassrooms.find(c => c.id === classroom_id);
    const newAssignment = {
      id: `assign-${Math.random().toString(36).substring(2, 11)}`,
      classroom_id,
      classroom_name: classroom ? classroom.name : "Slate Classroom",
      title,
      description,
      due_date: due_date || "2026-06-15",
      max_score: Number(max_score) || 100,
      created_at: new Date().toISOString()
    };
    dbAssignments.push(newAssignment);
    res.status(201).json(newAssignment);
  });

  // 4. Homework with Open/Close timings scheduling & proctoring flags
  app.get("/api/homework", (req, res) => {
    res.json(dbHomeworkList);
  });

  app.post("/api/homework", (req, res) => {
    const { 
      classroom_id, 
      title, 
      description, 
      timer_minutes, 
      due_date, 
      max_score, 
      auto_reminder_enabled, 
      open_time, 
      close_time, 
      browser_tab_lock, 
      browser_camera_lock 
    } = req.body;

    if (!classroom_id || !title || !description) {
       res.status(400).json({ error: "Missing classroom_id, title, or description." });
       return;
    }

    const newHw = {
      id: `hw-${Math.random().toString(36).substring(2, 11)}`,
      classroom_id,
      title,
      description,
      timer_minutes: Number(timer_minutes) || 30,
      due_date: due_date || new Date(Date.now() + 3600000 * 24 * 7).toISOString(),
      max_score: Number(max_score) || 50,
      auto_reminder_enabled: !!auto_reminder_enabled,
      created_at: new Date().toISOString(),
      open_time: open_time || "18:00",
      close_time: close_time || "22:00",
      browser_tab_lock: !!browser_tab_lock,
      browser_camera_lock: !!browser_camera_lock
    };
    dbHomeworkList.push(newHw);

    // Bootstrap progress rows for learners in this classroom
    const enrolledStudents = dbLearners.filter(s => s.enrolled_classes.includes(classroom_id));
    enrolledStudents.forEach(st => {
      const exists = dbHomeworkProgress.find(p => p.homework_id === newHw.id && p.learner_id === st.id);
      if (!exists) {
        dbHomeworkProgress.push({
          id: `prog-${Math.random().toString(36).substring(2, 11)}`,
          homework_id: newHw.id,
          learner_id: st.id,
          learner_name: st.name,
          status: "not_started" as const,
          seconds_spent: 0,
          auto_reminder_sent: false,
          tab_warnings: 0,
          proctoring_alerts: []
        });
      }
    });

    res.status(201).json(newHw);
  });

  // Homework Tracker progress endpoints
  app.get("/api/homework-progress", (req, res) => {
    res.json(dbHomeworkProgress);
  });

  app.post("/api/homework-progress", (req, res) => {
    const { homework_id, learner_id, status, seconds_spent, tab_warnings, proctoring_alert } = req.body;
    if (!homework_id || !learner_id) {
       res.status(400).json({ error: "Missing homework_id or learner_id parameters." });
       return;
    }

    let prog = dbHomeworkProgress.find(p => p.homework_id === homework_id && p.learner_id === learner_id);
    if (!prog) {
      const student = dbLearners.find(l => l.id === learner_id);
      prog = {
        id: `prog-${Math.random().toString(36).substring(2, 11)}`,
        homework_id,
        learner_id,
        learner_name: student ? student.name : "Learner",
        status: status || "not_started",
        seconds_spent: Number(seconds_spent) || 0,
        auto_reminder_sent: false,
        tab_warnings: Number(tab_warnings) || 0,
        proctoring_alerts: proctoring_alert ? [proctoring_alert] : []
      };
      dbHomeworkProgress.push(prog);
    } else {
      if (status) prog.status = status;
      if (seconds_spent !== undefined) prog.seconds_spent = Number(seconds_spent);
      if (tab_warnings !== undefined) prog.tab_warnings = Number(tab_warnings);
      if (proctoring_alert) {
        if (!prog.proctoring_alerts) prog.proctoring_alerts = [];
        if (!prog.proctoring_alerts.includes(proctoring_alert)) {
          prog.proctoring_alerts.push(proctoring_alert);
        }
      }
      if (status === "completed" && !prog.completed_at) {
        prog.completed_at = new Date().toISOString();
      }
    }
    res.json(prog);
  });

  // 5. Assessments & Timed Mock Exams Manager
  app.get("/api/assessments", (req, res) => {
    res.json(dbAssessmentsList);
  });

  app.post("/api/assessments", (req, res) => {
    const { 
      classroom_id, 
      title, 
      instructions, 
      is_mock_exam, 
      timer_minutes, 
      open_time, 
      close_time, 
      browser_tab_lock, 
      browser_camera_lock, 
      questions 
    } = req.body;

    if (!classroom_id || !title) {
       res.status(400).json({ error: "Missing classroom_id or assessment title." });
       return;
    }

    const newAss = {
      id: (is_mock_exam ? "exam-" : "ass-") + Math.random().toString(36).substring(2, 11),
      classroom_id,
      title,
      instructions: instructions || "",
      is_mock_exam: !!is_mock_exam,
      timer_minutes: Number(timer_minutes) || 15,
      created_at: new Date().toISOString(),
      open_time: open_time || "18:00",
      close_time: close_time || "22:00",
      browser_tab_lock: browser_tab_lock === undefined ? true : !!browser_tab_lock,
      browser_camera_lock: !!browser_camera_lock
    };
    dbAssessmentsList.push(newAss);

    // If initial questions lists are passed with setup payload
    if (questions && Array.isArray(questions)) {
      questions.forEach((q: any) => {
        dbQuestionsList.push({
          id: `q-${Math.random().toString(36).substring(2, 11)}`,
          assessment_id: newAss.id,
          type: q.type || "essay",
          question_text: q.question_text || "",
          options: q.options || undefined,
          correct_answer: q.correct_answer || undefined,
          max_marks: Number(q.max_marks) || 5
        });
      });
    }

    res.status(201).json(newAss);
  });

  // Questions Database get
  app.get("/api/questions", (req, res) => {
    res.json(dbQuestionsList);
  });

  // Post new question directly to an existing assessment
  app.post("/api/questions", (req, res) => {
    const { assessment_id, type, question_text, options, correct_answer, max_marks } = req.body;
    if (!assessment_id || !question_text) {
      res.status(400).json({ error: "Missing assessment_id or question characteristics text." });
      return;
    }
    const newQ = {
      id: `q-${Math.random().toString(36).substring(2, 11)}`,
      assessment_id,
      type: type || "essay",
      question_text,
      options,
      correct_answer,
      max_marks: Number(max_marks) || 5
    };
    dbQuestionsList.push(newQ);
    res.status(201).json(newQ);
  });

  // 6. Submissions & Grading Markings
  app.get("/api/submissions", (req, res) => {
    res.json(dbSubmissions);
  });

  app.post("/api/submissions", (req, res) => {
    const { assignment_id, learner_id, content, drawing_base64 } = req.body;
    if (!assignment_id || !learner_id) {
       res.status(400).json({ error: "Missing assignment_id or learner_id." });
       return;
    }
    const assignment = dbAssignments.find(a => a.id === assignment_id);
    const learner = dbLearners.find(l => l.id === learner_id);

    // Check if duplicate submission exists
    const existingIndex = dbSubmissions.findIndex(s => s.assignment_id === assignment_id && s.learner_id === learner_id);
    const nextSub = {
      id: existingIndex >= 0 ? dbSubmissions[existingIndex].id : `sub-${Math.random().toString(36).substring(2, 11)}`,
      assignment_id,
      assignment_title: assignment ? assignment.title : "Lesson Homework Workbook",
      learner_id,
      learner_name: learner ? learner.name : "Learner Name",
      content: content || "Drawing submission via virtual blackboard.",
      drawing_base64: drawing_base64 || "",
      status: "pending" as const,
      submitted_at: new Date().toISOString()
    };

    if (existingIndex >= 0) {
      dbSubmissions[existingIndex] = nextSub;
    } else {
      dbSubmissions.push(nextSub);
    }
    res.status(201).json(nextSub);
  });

  // Educator marking workbook notes
  app.post("/api/submissions/:id/mark", (req, res) => {
    const { id } = req.params;
    const { score, feedback } = req.body;
    const sub = dbSubmissions.find(s => s.id === id);
    if (!sub) {
       res.status(404).json({ error: "Submission log not located on files register." });
       return;
    }
    sub.status = "graded";
    sub.score = Number(score);
    sub.feedback = feedback || "";
    sub.graded_at = new Date().toISOString();
    res.json(sub);
  });

  // 7. Assessment Responses & Auto-marking results
  app.get("/api/assessment-responses", (req, res) => {
    res.json(dbAssessmentResponses);
  });

  app.post("/api/assessment-responses", (req, res) => {
    const { assessment_id, learner_id, answers } = req.body;
    if (!assessment_id || !learner_id || !answers) {
       res.status(400).json({ error: "Missing assessment_id, learner_id or student answers sheet." });
       return;
    }

    const questions = dbQuestionsList.filter(q => q.assessment_id === assessment_id);
    const student = dbLearners.find(l => l.id === learner_id);

    let earnedMarks = 0;
    let maxMarks = 0;

    questions.forEach((q) => {
      maxMarks += q.max_marks;
      const studentAns = (answers[q.id] || "").trim().toLowerCase();
      const correctAns = (q.correct_answer || "").trim().toLowerCase();

      if (q.type === "multiple_choice") {
        if (studentAns === correctAns) earnedMarks += q.max_marks;
      } else if (q.type === "short_answer") {
        if (studentAns && correctAns && (studentAns.includes(correctAns) || correctAns.includes(studentAns))) {
          earnedMarks += q.max_marks;
        }
      } else {
        // Essay grading credits length of words
        const wordsCount = studentAns.split(/\s+/).filter(Boolean).length;
        const scoreAward = Math.min(q.max_marks, Math.round(wordsCount / 5));
        earnedMarks += scoreAward;
      }
    });

    const percent = maxMarks > 0 ? Math.round((earnedMarks / maxMarks) * 100) : 100;
    let feedback = `Automated CAPS Evaluators scored: ${earnedMarks} of ${maxMarks} marks (${percent}%). `;
    if (percent >= 80) {
      feedback += "Incredible result! Flawless knowledge of core curriculum milestones.";
    } else if (percent >= 50) {
      feedback += "Satisfactory comprehension. Continue practicing slate diagrams and review topic tutoring dialogues.";
    } else {
      feedback += "Review needed. Re-read lesson outlines or consult your teacher tutor panels.";
    }

    const nextResponse = {
      id: `res-${Math.random().toString(36).substring(2, 11)}`,
      assessment_id,
      learner_id,
      learner_name: student ? student.name : "Learner Port",
      answers,
      status: "graded" as const,
      total_score: earnedMarks,
      feedback,
      submitted_at: new Date().toISOString()
    };

    dbAssessmentResponses.push(nextResponse);
    res.status(201).json(nextResponse);
  });

  // 8. Performance Reports and Aggregations (Class Analytics Engine!)
  app.get("/api/reports/analytics", (req, res) => {
    const { classId } = req.query;
    if (!classId) {
       res.status(400).json({ error: "Missing classroom classId string parameter." });
       return;
    }

    const classroom = dbClassrooms.find(c => c.id === classId);
    if (!classroom) {
      res.status(404).json({ error: "Classroom not found." });
      return;
    }

    const classAssignments = dbAssignments.filter(a => a.classroom_id === classId);
    const homeworks = dbHomeworkList.filter(h => h.classroom_id === classId);
    const assessments = dbAssessmentsList.filter(a => a.classroom_id === classId);
    const studentsEnrolled = dbLearners.filter(s => s.enrolled_classes.includes(classId as string));

    // Grade submissions scoring pct
    let totalScoreEnrolled = 0;
    let countedScores = 0;
    dbSubmissions.forEach(sub => {
      const isRelated = classAssignments.some(assign => assign.id === sub.assignment_id);
      if (isRelated && sub.status === "graded" && sub.score !== undefined) {
        totalScoreEnrolled += sub.score;
        countedScores++;
      }
    });
    const avgAssignmentScorePct = countedScores > 0 ? Math.round(totalScoreEnrolled / countedScores) : 82;

    // Average Assessment scores
    let totalAssScore = 0;
    let countedAss = 0;
    dbAssessmentResponses.forEach(resKey => {
      const isRelated = assessments.some(a => a.id === resKey.assessment_id);
      if (isRelated && resKey.total_score !== undefined) {
        totalAssScore += resKey.total_score;
        countedAss++;
      }
    });
    const avgAssessmentScorePct = countedAss > 0 ? Math.round((totalAssScore / (countedAss * 20)) * 100) : 75;

    // Homework Completions Rates
    let completedHwCount = 0;
    let totalHwProgressCount = 0;
    dbHomeworkProgress.forEach(prog => {
      const isRelated = homeworks.some(hw => hw.id === prog.homework_id);
      if (isRelated) {
        totalHwProgressCount++;
        if (prog.status === "completed") {
           completedHwCount++;
        }
      }
    });
    const homeworkCompletionRate = totalHwProgressCount > 0 ? Math.round((completedHwCount / totalHwProgressCount) * 100) : 80;

    // Proctoring Alerts Log switches
    let proctoringAlertsList: any[] = [];
    dbHomeworkProgress.forEach(prog => {
      const isRelated = homeworks.some(hw => hw.id === prog.homework_id);
      if (isRelated && (prog.tab_warnings || 0) > 0) {
        proctoringAlertsList.push({
          student_id: prog.learner_id,
          student_name: prog.learner_name,
          homework_title: homeworks.find(h => h.id === prog.homework_id)?.title || "Scheduled Homework",
          warnings_count: prog.tab_warnings || 0,
          alerts: prog.proctoring_alerts || ["Flipped viewport focal constraints"]
        });
      }
    });

    // Score distribution A, B, C, D, F
    const grades = { A: 0, B: 0, C: 0, D: 0, F: 0 };
    dbSubmissions.forEach(sub => {
      const isRelated = classAssignments.some(assign => assign.id === sub.assignment_id);
      if (isRelated && sub.status === "graded" && sub.score !== undefined) {
        const pct = sub.score;
        if (pct >= 85) grades.A++;
        else if (pct >= 70) grades.B++;
        else if (pct >= 50) grades.C++;
        else if (pct >= 40) grades.D++;
        else grades.F++;
      }
    });
    // Fallback if pristine
    if (grades.A === 0 && grades.B === 0 && grades.C === 0) {
       grades.A = 2;
       grades.B = 1;
       grades.C = 1;
    }

    // Build Student Roster records with grades
    const studentsRoster = studentsEnrolled.map(s => {
      const hwAttempts = dbHomeworkProgress.filter(p => p.learner_id === s.id && homeworks.some(hw => hw.id === p.homework_id));
      const subAttempts = dbSubmissions.filter(sub => sub.learner_id === s.id && classAssignments.some(assign => assign.id === sub.assignment_id));
      const gradedAvg = subAttempts.filter(x => x.status === "graded");
      
      return {
        id: s.id,
        name: s.name,
        student_number: s.student_number || "PUPIL-SLATE",
        streak: s.active_streak || 0,
        stars: s.stars || 0,
        completed_hw: hwAttempts.filter(p => p.status === "completed").length,
        total_hw: homeworks.length,
        graded_assignments_avg: gradedAvg.length > 0 
          ? Math.round(gradedAvg.reduce((acc, c) => acc + (c.score || 0), 0) / gradedAvg.length) 
          : null
      };
    });

    res.json({
      classroom_name: classroom.name,
      classroom_grade: classroom.grade,
      students_count: studentsEnrolled.length,
      assignments_count: classAssignments.length,
      homeworks_count: homeworks.length,
      assessments_count: assessments.length,
      avg_assignment_score_pct: avgAssignmentScorePct,
      avg_assessment_score_pct: avgAssessmentScorePct,
      homework_completion_rate: homeworkCompletionRate,
      proctoring_alerts_count: proctoringAlertsList.reduce((acc, c) => acc + c.warnings_count, 0),
      proctoring_alerts: proctoringAlertsList,
      grades_distribution: grades,
      students_roster: studentsRoster
    });
  });

  // POST notify parent
  app.post("/api/parent/notify", (req, res) => {
    const { parent_id, title, message, severity, learner_id } = req.body;
    const newAlert = {
      id: `alert-${Math.random().toString(36).substring(2, 7)}`,
      learner_id: learner_id || "demo-learner",
      title: title || "Progress Update Alert",
      message: message || "Educator has updated progression metrics.",
      severity: severity || "info",
      is_read: false,
      created_at: new Date().toISOString()
    };
    simulatedAlerts.push(newAlert);
    res.json({ success: true, alert: newAlert });
  });

  // ==========================================
  // SCHOLAR SCHOOL COMMUNICATIONS PORTAL API
  // ==========================================

  // Get all communication channels
  app.get("/api/scholar/channels", (req, res) => {
    const { role, userId } = req.query;

    // Filter channels based on allowed roles
    let channels = dbScholarChannels;
    if (role) {
      channels = dbScholarChannels.filter(ch => ch.allowed_roles.includes(role as string));
    }

    res.json({ success: true, channels });
  });

  // Create customized school communication channel
  app.post("/api/scholar/channels", (req, res) => {
    const { name, type, allowed_roles, created_by, description, classroom_id, subject_name, homework_id } = req.body;

    if (!name || !type) {
      res.status(400).json({ error: "Missing required channel parametres: name or type." });
      return;
    }

    const newChannel = {
      id: `${type}-${Math.random().toString(36).substring(2, 9)}`,
      name,
      type,
      allowed_roles: allowed_roles || ["admin", "teacher", "learner"],
      created_by: created_by || "system",
      description: description || "Approved school forum.",
      classroom_id,
      subject_name,
      homework_id
    };

    dbScholarChannels.push(newChannel);
    res.status(201).json({ success: true, channel: newChannel });
  });

  // Fetch messages from a specific channel
  app.get("/api/scholar/messages", (req, res) => {
    const { channel_id } = req.query;

    if (!channel_id) {
      res.status(400).json({ error: "Missing channel_id query parameter." });
      return;
    }

    // Filter messages for this channel
    // Also include dynamic DM channels
    const messages = dbScholarMessages.filter(msg => msg.channel_id === channel_id);
    res.json({ success: true, messages });
  });

  // Post message with automated content moderation & cyber security scanner
  app.post("/api/scholar/messages", (req, res) => {
    const { channel_id, sender_id, sender_name, sender_role, sender_avatar, content } = req.body;

    if (!channel_id || !sender_id || !content) {
      res.status(400).json({ error: "Missing required message parameters: channel_id, sender_id, and content." });
      return;
    }

    // Check content against toxic/malicious words filter
    const wordsInMessage = content.toLowerCase().split(/\s+/);
    const containsFlaggedWord = wordsInMessage.some((w: string) => {
      // Clean word from punctuation
      const cleanWord = w.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");
      return dbScholarFlaggedWords.includes(cleanWord);
    });

    const isFlagged = containsFlaggedWord;
    const moderationStatus = isFlagged ? "flagged" : "active";

    const newMessage = {
      id: `msg-${Math.random().toString(36).substring(2, 9)}`,
      channel_id,
      sender_id,
      sender_name: sender_name || "Anonymous Member",
      sender_role: sender_role || "learner",
      sender_avatar: sender_avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150",
      content,
      created_at: new Date().toISOString(),
      moderation_status: moderationStatus
    };

    dbScholarMessages.push(newMessage);

    // If flagged, automatically trigger notification alerts to warn parent/teacher/admin proctors
    if (isFlagged) {
      const warningTitle = "Cyber-Safety Flag Raised";
      const warningMsg = `Pupil: '${sender_name}' sent a flagged word/message in channel. Standard cyber-safety moderation is applied. Audit required.`;

      // Sim alerts database notify
      simulatedAlerts.push({
        id: `alert-${Math.random().toString(36).substring(2, 7)}`,
        learner_id: sender_role === "learner" ? sender_id : "demo-learner",
        title: warningTitle,
        message: warningMsg,
        severity: "warning",
        is_read: false,
        created_at: new Date().toISOString()
      });
    }

    res.status(201).json({ 
      success: true, 
      message: newMessage, 
      flagged: isFlagged,
      note: isFlagged ? "Automated moderation flagged this content based on cyber-safety guidelines." : null
    });
  });

  // Flag message manually by a learner, parent, or educator
  app.post("/api/scholar/messages/:messageId/flag", (req, res) => {
    const { messageId } = req.params;
    const { flagged_by, reason } = req.body;

    const msgObj = dbScholarMessages.find(m => m.id === messageId);
    if (!msgObj) {
      res.status(404).json({ error: "Message not located." });
      return;
    }

    msgObj.moderation_status = "flagged";
    
    // Add warning alert
    simulatedAlerts.push({
      id: `alert-${Math.random().toString(36).substring(2, 7)}`,
      learner_id: msgObj.sender_role === "learner" ? msgObj.sender_id : "demo-learner",
      title: "Content Reported by User",
      message: `Message '${msgObj.content.substring(0, 30)}...' flagged by ${flagged_by || "user"}. Reason: ${reason || "Unspecified criticism"}`,
      severity: "warning",
      is_read: false,
      created_at: new Date().toISOString()
    });

    res.json({ success: true, message: msgObj });
  });

  // Moderation action (Educator & Admin only!)
  app.post("/api/scholar/messages/:messageId/moderate", (req, res) => {
    const { messageId } = req.params;
    const { status, remarks } = req.body; // status: "active" (approved) or "deleted_by_mod"

    if (!status) {
      res.status(400).json({ error: "Missing required body parameter: status" });
      return;
    }

    const msgObj = dbScholarMessages.find(m => m.id === messageId);
    if (!msgObj) {
      res.status(404).json({ error: "Message not located." });
      return;
    }

    msgObj.moderation_status = status;

    if (status === "deleted_by_mod") {
      msgObj.content = `[Content Deleted by School Moderator - Reason: ${remarks || "Academic Guidelines Violation"}]`;
    } else if (status === "active") {
      // Re-enable/approve if accidental
    }

    res.json({ success: true, message: msgObj });
  });

  // Get flagged messages lists
  app.get("/api/scholar/moderation/flagged", (req, res) => {
    const flagged = dbScholarMessages.filter(m => m.moderation_status === "flagged");
    res.json({ success: true, messages: flagged });
  });

  // Get blocked and toxic words
  app.get("/api/scholar/moderation/words", (req, res) => {
    res.json({ success: true, words: dbScholarFlaggedWords });
  });

  // Put / Add a new word to forbidden lists
  app.post("/api/scholar/moderation/words", (req, res) => {
    const { word } = req.body;
    if (!word) {
      res.status(400).json({ error: "Word argument required." });
      return;
    }
    const clean = word.toLowerCase().trim();
    if (!dbScholarFlaggedWords.includes(clean)) {
      dbScholarFlaggedWords.push(clean);
    }
    res.json({ success: true, words: dbScholarFlaggedWords });
  });

  // Delete word from forbidden lists
  app.delete("/api/scholar/moderation/words/:word", (req, res) => {
    const { word } = req.params;
    dbScholarFlaggedWords = dbScholarFlaggedWords.filter(w => w !== word.toLowerCase());
    res.json({ success: true, words: dbScholarFlaggedWords });
  });

  // ==================================================
  // 📚 SLATE LEARNING INTELLIGENCE ENGINE BACKEND DATA
  // ==================================================
  let dbLearningIntelligenceTelemetry: any[] = [
    {
      id: "intel-demo-learner",
      learner_id: "demo-learner",
      learner_name: "Lerato Molefe",
      subject: "Mathematics",
      last_updated: new Date().toISOString(),
      overall_retries: 2,
      overall_mistake_patterns: ["BODMAS Operator Prioritization Slip", "Fractions Division Inversion Misunderstanding"],
      questions_performance: {
        "q-1": {
          question_id: "q-1",
          question_text: "Which of the following represents the correct factorized state of x² - 9?",
          time_spent_seconds: 45,
          retry_count: 0,
          mistake_pattern: "",
          is_correct: true,
          score_earned: 5
        },
        "q-2": {
          question_id: "q-2",
          question_text: "Solve for y in the basic equation: 2y + 8 = 20",
          time_spent_seconds: 145,
          retry_count: 2,
          mistake_pattern: "BODMAS Operator Prioritization Slip",
          is_correct: true,
          score_earned: 5
        }
      },
      homework_behaviors: {
        "hw-1": {
          homework_id: "hw-1",
          homework_title: "Algebraic Formulas & BODMAS Order",
          seconds_spent: 340,
          tab_switching_warnings: 1,
          completed_on_time: true,
          attempt_count: 1,
          status: "in_progress"
        }
      }
    },
    {
      id: "intel-demo-learner-sci",
      learner_id: "demo-learner",
      learner_name: "Lerato Molefe",
      subject: "Natural Sciences",
      last_updated: new Date().toISOString(),
      overall_retries: 1,
      overall_mistake_patterns: ["Electron Shell Capacity Boundary Slip"],
      questions_performance: {
        "q-sci-1": {
          question_id: "q-sci-1",
          question_text: "Which subatomic particle carries a negative electrical charge?",
          time_spent_seconds: 32,
          retry_count: 1,
          mistake_pattern: "Electron Shell Capacity Boundary Slip",
          is_correct: true,
          score_earned: 5
        }
      },
      homework_behaviors: {
        "hw-2": {
          homework_id: "hw-2",
          homework_title: "Matter & Materials: Atoms and Compounds",
          seconds_spent: 840,
          tab_switching_warnings: 0,
          completed_on_time: true,
          attempt_count: 1,
          status: "completed"
        }
      }
    },
    {
      id: "intel-sibling",
      learner_id: "demo-learner-sibling",
      learner_name: "Sipho Molefe",
      subject: "Mathematics",
      last_updated: new Date().toISOString(),
      overall_retries: 5,
      overall_mistake_patterns: ["Algebraic Sign Multiplications confusion", "Bypassing intermediate formulation rows"],
      questions_performance: {
        "q-1": {
          question_id: "q-1",
          question_text: "Which of the following represents the correct factorized state of x² - 9?",
          time_spent_seconds: 220,
          retry_count: 3,
          mistake_pattern: "Algebraic Sign Multiplications confusion",
          is_correct: false,
          score_earned: 0
        }
      },
      homework_behaviors: {
        "hw-1": {
          homework_id: "hw-1",
          homework_title: "Algebraic Formulas & BODMAS Order",
          seconds_spent: 1200,
          tab_switching_warnings: 3,
          completed_on_time: true,
          attempt_count: 2,
          status: "completed"
        }
      }
    }
  ];

  let dbLearningIntelligenceInsights: any[] = [];

  // Placeholder AI service helper for future OpenAI integration
  async function getOpenAIResponsePlaceholder(promptText: string): Promise<string | null> {
    const key = process.env.OPENAI_API_KEY;
    if (!key || key === "MY_OPENAI_API_KEY" || key.trim() === "") {
      return null;
    }
    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${key}`
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: "You are the SLATE Learning Intelligence Engine analysis proctor." },
            { role: "user", content: promptText }
          ],
          temperature: 0.7
        })
      });
      if (response.ok) {
        const data = await response.json();
        return data.choices?.[0]?.message?.content || null;
      }
    } catch (err) {
      console.error("OpenAI placeholder execution failed:", err);
    }
    return null;
  }

  // Get learning intelligence telemetry metrics for a pupil
  app.get("/api/intelligence/telemetry", (req, res) => {
    const { learner_id, subject } = req.query;
    if (!learner_id) {
      res.status(400).json({ error: "Missing required learner_id query string." });
      return;
    }

    const sub = (subject as string) || "Mathematics";
    let match = dbLearningIntelligenceTelemetry.find(t => t.learner_id === learner_id && t.subject.toLowerCase() === sub.toLowerCase());

    if (!match) {
      const learnerObj = dbLearners.find(l => l.id === learner_id);
      match = {
        id: `intel-${Math.random().toString(36).substring(2, 9)}`,
        learner_id,
        learner_name: learnerObj ? learnerObj.name : "New Pupil",
        subject: sub,
        last_updated: new Date().toISOString(),
        overall_retries: 0,
        overall_mistake_patterns: [],
        questions_performance: {},
        homework_behaviors: {}
      };
      dbLearningIntelligenceTelemetry.push(match);
    }

    res.json({ success: true, telemetry: match });
  });

  // Track time spent, retries and mistakes per assessment question
  app.post("/api/intelligence/telemetry/track-question", (req, res) => {
    const { learner_id, subject, question_id, question_text, time_spent_seconds, is_correct, score_earned, mistake_pattern, retry_count } = req.body;

    if (!learner_id || !question_id) {
      res.status(400).json({ error: "Missing required fields: learner_id and question_id." });
      return;
    }

    const sub = subject || "Mathematics";
    let match = dbLearningIntelligenceTelemetry.find(t => t.learner_id === learner_id && t.subject.toLowerCase() === sub.toLowerCase());

    if (!match) {
      const learnerObj = dbLearners.find(l => l.id === learner_id);
      match = {
        id: `intel-${Math.random().toString(36).substring(2, 9)}`,
        learner_id,
        learner_name: learnerObj ? learnerObj.name : "New Pupil",
        subject: sub,
        last_updated: new Date().toISOString(),
        overall_retries: 0,
        overall_mistake_patterns: [],
        questions_performance: {},
        homework_behaviors: {}
      };
      dbLearningIntelligenceTelemetry.push(match);
    }

    const alreadyTracked = match.questions_performance[question_id];
    const originalRetries = alreadyTracked ? alreadyTracked.retry_count : 0;
    
    // Accumulate retries
    const addedRetries = Number(retry_count) || (alreadyTracked ? 1 : 0);

    match.questions_performance[question_id] = {
      question_id,
      question_text: question_text || alreadyTracked?.question_text || "Lesson Quiz Unit",
      time_spent_seconds: (alreadyTracked ? alreadyTracked.time_spent_seconds : 0) + (Number(time_spent_seconds) || 0),
      retry_count: originalRetries + addedRetries,
      mistake_pattern: mistake_pattern || alreadyTracked?.mistake_pattern || "",
      is_correct: !!is_correct,
      score_earned: Number(score_earned) || 0
    };

    if (addedRetries > 0) {
      match.overall_retries += addedRetries;
    }

    if (mistake_pattern && !match.overall_mistake_patterns.includes(mistake_pattern)) {
      match.overall_mistake_patterns.push(mistake_pattern);
    }

    match.last_updated = new Date().toISOString();
    res.json({ success: true, telemetry: match });
  });

  // Track general homework execution habits & tab switching alerts
  app.post("/api/intelligence/telemetry/track-homework", (req, res) => {
    const { learner_id, subject, homework_id, homework_title, seconds_spent, tab_switching_warnings, completed_on_time, attempt_count, status } = req.body;

    if (!learner_id || !homework_id) {
       res.status(400).json({ error: "Missing required fields: learner_id and homework_id." });
       return;
    }

    const sub = subject || "Mathematics";
    let match = dbLearningIntelligenceTelemetry.find(t => t.learner_id === learner_id && t.subject.toLowerCase() === sub.toLowerCase());

    if (!match) {
      const learnerObj = dbLearners.find(l => l.id === learner_id);
      match = {
        id: `intel-${Math.random().toString(36).substring(2, 9)}`,
        learner_id,
        learner_name: learnerObj ? learnerObj.name : "New Pupil",
        subject: sub,
        last_updated: new Date().toISOString(),
        overall_retries: 0,
        overall_mistake_patterns: [],
        questions_performance: {},
        homework_behaviors: {}
      };
      dbLearningIntelligenceTelemetry.push(match);
    }

    const existing = match.homework_behaviors[homework_id];
    match.homework_behaviors[homework_id] = {
      homework_id,
      homework_title: homework_title || existing?.homework_title || "School Worksheet",
      seconds_spent: (existing ? existing.seconds_spent : 0) + (Number(seconds_spent) || 0),
      tab_switching_warnings: (existing ? existing.tab_switching_warnings : 0) + (Number(tab_switching_warnings) || 0),
      completed_on_time: completed_on_time !== undefined ? !!completed_on_time : (existing ? existing.completed_on_time : true),
      attempt_count: (existing ? existing.attempt_count : 0) + (Number(attempt_count) || 1),
      status: status || existing?.status || "in_progress"
    };

    match.last_updated = new Date().toISOString();
    res.json({ success: true, telemetry: match });
  });

  // Central synthesis endpoint generating the analytics, recommendations, guides and 3 context insights
  app.post("/api/intelligence/generate-insights", async (req, res) => {
    const { learner_id, subject } = req.body;

    if (!learner_id) {
      res.status(400).json({ error: "learner_id is required." });
      return;
    }

    const sub = subject || "Mathematics";
    let telemetry = dbLearningIntelligenceTelemetry.find(t => t.learner_id === learner_id && t.subject.toLowerCase() === sub.toLowerCase());

    if (!telemetry) {
      const learnerObj = dbLearners.find(l => l.id === learner_id);
      telemetry = {
        id: `intel-${Math.random().toString(36).substring(2, 9)}`,
        learner_id,
        learner_name: learnerObj ? learnerObj.name : "New Pupil",
        subject: sub,
        last_updated: new Date().toISOString(),
        overall_retries: 0,
        overall_mistake_patterns: [],
        questions_performance: {},
        homework_behaviors: {}
      };
      dbLearningIntelligenceTelemetry.push(telemetry);
    }

    const promptText = `
      You are the SLATE Learning Intelligence Engine analysis proctor.
      YOUR CRITICAL INSTRUCTION: YOU MUST NOT DIRECTLY COMPLETE HOMEWORK OR ANSWER EXAM QUESTIONS FOR THE STUDENT.

      Synthesize learning insights for:
      1. Teachers (Pedagogical analysis, proctoring/academic integrity trends)
      2. Parents (Support recommendations, status summary alerts)
      3. Learners (Empowering feedback, retry mastery analysis)

      Subject: ${telemetry.subject}
      Learner Name: ${telemetry.learner_name}
      Overall Retries: ${telemetry.overall_retries}
      Mistake Patterns: ${JSON.stringify(telemetry.overall_mistake_patterns)}
      Questions Performance Logs: ${JSON.stringify(Object.values(telemetry.questions_performance))}
      Homework Behaviours checklist: ${JSON.stringify(Object.values(telemetry.homework_behaviors))}

      Return a JSON body matching this shape:
      {
        "learner_name": "${telemetry.learner_name}",
        "subject": "${telemetry.subject}",
        "strengths": ["Array of 3 strength strings"],
        "weaknesses": ["Array of 3 concept weakness strings"],
        "learning_recommendations": ["Array of 3 specific recommendations"],
        "revision_recommendations": ["Array of 3 revision exercises"],
        "study_plans": ["Day 1 plan line", "Day 2 plan line", "Day 3 plan line"],
        "learner_insights": "Direct note to the child. No answers. High motivation. Discuss retry stamina.",
        "teacher_insights": "Detailed pedagogical proctor stats. Mention tab switches, pattern of mistakes, and CAPS mastery level.",
        "parent_insights": "Easy to digest layperson summary. Highlight the window switches warning count to keep focus track."
      }
    `;

    // 1. Try OpenAI placeholder integration
    const openaiResp = await getOpenAIResponsePlaceholder(promptText);
    if (openaiResp) {
      try {
        const parsed = JSON.parse(openaiResp.replace(/```json/g, "").replace(/```/g, "").trim());
        const finalObj = { ...parsed, source: "openai", generated_at: new Date().toISOString(), learner_id };
        dbLearningIntelligenceInsights = dbLearningIntelligenceInsights.filter(i => !(i.learner_id === learner_id && i.subject === sub));
        dbLearningIntelligenceInsights.push(finalObj);
        res.json({ success: true, insights: finalObj });
        return;
      } catch (e) {
        console.warn("Failed to parse OpenAI JSON output, pursuing fallback:", e);
      }
    }

    // 2. Try Gemini client
    const client = getGeminiClient();
    if (client) {
      try {
        const response = await client.models.generateContent({
          model: "gemini-3.5-flash",
          contents: promptText,
          config: {
            responseMimeType: "application/json",
            temperature: 0.7,
          }
        });
        const text = response.text;
        if (text) {
          const parsed = JSON.parse(text);
          const finalObj = { ...parsed, source: "gemini", generated_at: new Date().toISOString(), learner_id };
          dbLearningIntelligenceInsights = dbLearningIntelligenceInsights.filter(i => !(i.learner_id === learner_id && i.subject === sub));
          dbLearningIntelligenceInsights.push(finalObj);
          res.json({ success: true, insights: finalObj });
          return;
        }
      } catch (err) {
        console.error("Gemini insights generator failed, executing fallback:", err);
      }
    }

    // 3. Robust offline fallback simulator
    const isMath = sub.toLowerCase().includes("math");
    const strengths = isMath
      ? ["Excellent algebraic factorization recall", "Fractions visual division mastery", "Stamina to retry complex expressions"]
      : ["Exciting atom modeling structure placement", "Accurate particle charges differentiation", "Systematic chemical compounds labeling"];
      
    const weaknesses = [];
    if (telemetry.overall_mistake_patterns && telemetry.overall_mistake_patterns.length > 0) {
      telemetry.overall_mistake_patterns.forEach((pat: string) => weaknesses.push(pat));
    }
    if (weaknesses.length === 0) {
      weaknesses.push(isMath ? "BODMAS procedural ordering slip" : "Proportional electron shells overflow controls");
      weaknesses.push(isMath ? "Evaluating complex negative integers" : "Chemical diagram element margins spacing");
    }
    if (weaknesses.length < 3) {
      weaknesses.push("Managing timed context stress thresholds");
    }

    const learning_recommendations = isMath
      ? [
          "Redraw algebraic balance rows step-by-step on the virtual Slate.",
          "Activate the BODMAS interactive tutor bot to test formula priorities.",
          "Earn the 'Algebraic Wizard' passport badge with zero tab-switching alarms."
        ]
      : [
          "Practice Bohr cell rings configuration on the Slate sketch layout.",
          "Engage in interactive tutor discussions explaining electron bounds.",
          "Check the CAPS guide on elemental bonds chemistry benchmarks."
        ];

    const revision_recommendations = isMath
      ? [
          "Work out page 45 Factorization Exercises on traditional CAPS worksheets.",
          "Set a personal 20-minute timer and solve 5 short division problems.",
          "Run a peer trial review in the High School Scholar Math Study Circle."
        ]
      : [
          "Map nuclear models for Carbon and Nitrogen elements using colored pins.",
          "Answer Grade 8 chemistry questions with focus timer active.",
          "Collaborate with classmates on Bohr sketches inside club channels."
        ];

    const study_plans = [
      "Day 1: Spend 15 minutes reviewing incorrect slate quiz answers. DO NOT get answers from others—re-draw them cleanly.",
      "Day 2: Tackle 1 targeted homework module under active focus proctoring. Try to achieve zero tab warning popups.",
      "Day 3: Practice high-pressure timed questions with a local tutor, reviewing the retry strategies on our digital board."
    ];

    const tabWarningsTotal = Object.values(telemetry.homework_behaviors as Record<string, any>).reduce((sum: number, b: any) => sum + (b.tab_switching_warnings || 0), 0);

    const simulationInsights = {
      learner_id,
      learner_name: telemetry.learner_name,
      subject: telemetry.subject,
      generated_at: new Date().toISOString(),
      strengths,
      weaknesses: weaknesses.slice(0, 3),
      learning_recommendations,
      revision_recommendations,
      study_plans,
      learner_insights: `Hello ${telemetry.learner_name}! We tracked your practice sessions on the SLATE board. You showed incredible grit with ${telemetry.overall_retries} total retries. Remember, real learning comes from correcting mistakes, and you are building real neurological stamina. Keep drawing your formulations pixel-by-pixel, and try to finish your worksheets in one single focused sitting! You can do this!`,
      teacher_insights: `STUDENT LOG: ${telemetry.learner_name}. This student has logged ${telemetry.overall_retries} retries on concept evaluations. Key mistake pattern triggers include: ${weaknesses.join(", ")}. Engaging with digital slate drawing has been high, but notice they logged ${tabWarningsTotal} browser tab-switching alarms, suggesting external distractions. We suggest assigning CAPS scaffolded assignments to reinforce BODMAS logic under browser-lock guidelines.`,
      parent_insights: `Dear Parents, ${telemetry.learner_name} is showing solid effort on the SLATE classroom portal! However, during active homework sessions, we recorded ${tabWarningsTotal} window changes (tab switches). To help build healthy attention habits, we recommend sitting alongside them and encouraging them to complete the virtual slate work without opening other browser windows. They are doing great with retries and have shown real resilience!`,
      source: "simulation" as const
    };

    res.json({ success: true, insights: simulationInsights });
  });


  // 1. AI Interactive Study Tutor Endpoint
  app.post("/api/ai/chat", async (req, res) => {
    const { message, history, subject } = req.body;
    
    if (!message) {
       res.status(400).json({ error: "Missing prompt message" });
       return;
    }

    const client = getGeminiClient();

    if (!client) {
      // Elegant, simulated fallback response when Gemini key is not loaded yet
      setTimeout(() => {
        const fallbackAnswers: Record<string, string[]> = {
          math: [
            "Fantastic mathematical inquiry! Let's break down that formula on our SLATE. In South Africa's curriculum, understanding ratios and fractions is essential. What's our first step in solving this?",
            "Good effort! Double-check the order of operations (BODMAS). Do you want to try writing the equation on the Slate drawing board?",
          ],
          science: [
            "Great science question! Think about energy conservation. When studying cells or electrical circuits, think of how components connect together like a community. Shall we diagram this on the sketch slate?",
          ],
          history: [
            "An enriching historical query! Under the CAPS social science curriculum, exploring cultural heritages and stories is vital. What historical epoch are we tracing?",
          ],
          languages: [
            "A beautiful linguistic approach! Language connects communities. Let's practice writing that sentence clearly of all spelling, concord, and punctuation. Would you like to write or translate more?",
          ]
        };

        const subKey = (subject || "math").toLowerCase();
        const pool = fallbackAnswers[subKey] || fallbackAnswers["math"];
        const responseText = pool[Math.floor(Math.random() * pool.length)] + 
          "\n\n*(Note: Running in offline simulation mode. To enable real Gemini answers, click Settings in the top-right and add your GEMINI_API_KEY).*";
        
        res.json({ response: responseText, source: "simulation" });
      }, 700);
      return;
    }

    try {
      // Build interactive context with history and role layout
      const promptText = `Subject Topic: ${subject}\nUser Question: ${message}`;
      
      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptText,
        config: {
          systemInstruction: "You are 'SLATE AI', an interactive digital classroom study assistant inspired by classic South African school slates and modern online learning platforms. Your primary goal is to guide learners step by step. Speak in an encouraging, warm, highly structured tone. Break concepts down visually with list points and highlight CAPS elements (South Africa standard school curricula) where relevant. Do not give the answers directly; ask guiding questions to foster real deep active learning on their virtual slate.",
          temperature: 0.7,
        },
      });

      res.json({ response: response.text || "I was unable to formulate a response at this moment.", source: "gemini" });
    } catch (err: any) {
      console.error("Gemini Tutor error:", err);
      res.status(500).json({ error: err.message || "Internal server error" });
    }
  });

  // 2. AI Lesson Planner for Teachers
  app.post("/api/ai/lesson-plan", async (req, res) => {
    const { title, grade, subject, duration } = req.body;

    if (!title || !grade || !subject) {
       res.status(400).json({ error: "Missing required curriculum details" });
       return;
    }

    const client = getGeminiClient();

    if (!client) {
      // Simulated response
      setTimeout(() => {
        const dummyPlan = `## AI-Generated Lesson Plan Profile: "${title}"
**Grade:** ${grade} | **Subject:** ${subject} | **Suggested Duration:** ${duration || "45 Minutes"}

### 1. Lesson Objectives
- Introduce learners to the fundamental principles of **${title}**.
- Demonstrate core concepts visually using the SLATE interactive virtual drawing board.
- Align with the standard primary/secondary school development milestone guidelines.

### 2. Chalkboard Outline
1. **Introduction & Recall (10 mins):** Welcome learners. Ask them to write down what they know on their slates.
2. **Interactive Study Core (20 mins):** Direct teaching with step-by-step slate examples.
3. **Active Practice (10 mins):** Practical exercises through custom assignment prompts.
4. **Summary & Reflections (5 mins):** Exit ticket collection and parent summary reports sync.

### 3. Homework Slate Assignment
- Assign "Visualizing ${title}" challenge for independent learner submission.

---
*\*Generated successfully using SLATE Offline Interactive Simulator. Connect a real GEMINI_API_KEY for deeper curriculum optimization.*`;
        res.json({ response: dummyPlan, source: "simulation" });
      }, 900);
      return;
    }

    try {
      const promptText = `Create a fully structured academic lesson plan.
Topic: ${title}
Subject Category: ${subject}
Target Grade: ${grade}
Duration: ${duration || "45 Minutes"}`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptText,
        config: {
          systemInstruction: "You are an expert South African educational curriculum coordinator. Design professional, highly-structured school lesson plans matching standard CAPS curriculum frameworks. Include specific, action-oriented Lesson Objectives, a step-by-step Time Allocation Breakdown, blackboard outline questions, and a follow-up assessment slate recommendation. Keep the tone professional, neat, and ready to teach.",
          temperature: 0.6,
        },
      });

      res.json({ response: response.text || "No plan generated.", source: "gemini" });
    } catch (err: any) {
      console.error("Gemini Lesson Plan error:", err);
      res.status(500).json({ error: err.message || "Internal server error" });
    }
  });

  // 3. Supabase Storage Simulation Upload
  app.post("/api/studydesk/upload-file", (req, res) => {
    const { fileName, mimeType, fileSizeKb, learnerId } = req.body;

    if (!fileName || !mimeType) {
      res.status(400).json({ error: "Missing file name or MIME type characteristics." });
      return;
    }

    // Generate a secure simulation URL representing public Supabase bucket storage
    const secureId = Math.random().toString(36).substring(2, 11);
    const bucket = "slate-homework-assets";
    const supabaseUrl = process.env.SUPABASE_URL || "https://ovkgtvyxlyscvswvuygq.supabase.co";
    const fileUrl = `${supabaseUrl}/storage/v1/object/public/${bucket}/${secureId}_${fileName.replace(/\s+/g, "_")}`;

    res.json({
      success: true,
      file: {
        id: `storage-log-${secureId}`,
        learner_id: learnerId || "anonymous-student",
        bucket_name: bucket,
        file_name: fileName,
        file_url: fileUrl,
        mime_type: mimeType,
        file_size_kb: fileSizeKb || Math.round(Math.random() * 850) + 50,
        uploaded_at: new Date().toISOString()
      },
      message: "Uploaded to Supabase Storage Bucket successfully!"
    });
  });

  // 4. Timed Exam / Assessment Auto-Marking engine
  app.post("/api/studydesk/eval-assessment", (req, res) => {
    const { answers, questions } = req.body; // Map representing {question_id: student_text} and questions detail list

    if (!answers || !questions) {
      res.status(400).json({ error: "Incorrect evaluation context format." });
      return;
    }

    let earnedMarks = 0;
    let maxMarks = 0;
    const summaryList: any[] = [];

    questions.forEach((q: any) => {
      maxMarks += q.max_marks;
      const studentAns = (answers[q.id] || "").trim().toLowerCase();
      const correctAns = (q.correct_answer || "").trim().toLowerCase();

      let isCorrect = false;
      let pointsGained = 0;

      if (q.type === "multiple_choice") {
        if (studentAns === correctAns) {
          isCorrect = true;
          pointsGained = q.max_marks;
        }
      } else if (q.type === "short_answer") {
        // Simple fuzzy match for short answers
        if (studentAns && correctAns && (studentAns.includes(correctAns) || correctAns.includes(studentAns))) {
          isCorrect = true;
          pointsGained = q.max_marks;
        } else if (!studentAns) {
          isCorrect = false;
          pointsGained = 0;
        } else {
          // default low partial credit for spelling
          isCorrect = false;
          pointsGained = 0;
        }
      } else { // essay: default automated check for completeness (length-based feedback) or default pending
        pointsGained = Math.min(q.max_marks, Math.round(studentAns.split(" ").length / 8));
        isCorrect = pointsGained >= (q.max_marks / 2);
      }

      earnedMarks += pointsGained;
      summaryList.push({
        questionId: q.id,
        isCorrect,
        pointsGained,
        maxMarks: q.max_marks
      });
    });

    const percent = Math.round((earnedMarks / maxMarks) * 100);
    // Generate helpful educational feedback text
    let feedback = `Automated Marking Engine: You scored ${earnedMarks} out of ${maxMarks} marks (${percent}%). `;
    if (percent >= 80) {
      feedback += "Incredible result! Excellent comprehension of core learning milestones.";
    } else if (percent >= 50) {
      feedback += "Satisfactory attempt. Review the topic explanations on the chat panel and practice writing formulas step-by-step.";
    } else {
      feedback += "Requires attention. We recommend setting up an active school tutorial with your educator or practicing again.";
    }

    res.json({
      success: true,
      total_score: earnedMarks,
      max_score: maxMarks,
      feedback,
      details: summaryList
    });
  });

  // 5. Parent Portal API - Linked Children registry
  app.get("/api/parent/children", (req, res) => {
    // Return mock linked children profiles for Lerato and her sibling Sipho
    res.json({
      success: true,
      children: [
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
      ]
    });
  });

  // 6. Parent Portal API - Focus Metrics Telemetry
  app.get("/api/parent/focus-telemetry", (req, res) => {
    const { learnerId } = req.query;
    
    // Provide a customized timeline of focus data for chart displays
    const isSibling = learnerId === "demo-learner-sibling";
    
    const telemetryData = isSibling ? [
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

    res.json({
      success: true,
      telemetry: telemetryData,
      summary: {
        total_minutes_week: telemetryData.reduce((acc, curr) => acc + curr.study_minutes, 0),
        avg_focus_percentage: Math.round(telemetryData.reduce((acc, curr) => acc + curr.focus_percentage, 0) / telemetryData.length),
        total_interruptions: telemetryData.reduce((acc, curr) => acc + curr.interruption_count, 0),
        streak_days: isSibling ? 4 : 7
      }
    });
  });

  // 7. Parent Portal API - Notifications Alert Engine
  let simulatedAlerts = [
    {
      id: "alert-1",
      learner_id: "demo-learner",
      title: "Math homework complete",
      message: "Lerato Molefe has submitted 'Ratios and Proportions Study Canvas' on the drawing slate.",
      severity: "success",
      is_read: false,
      created_at: new Date(Date.now() - 1000 * 60 * 45).toISOString() // 45 mins ago
    },
    {
      id: "alert-2",
      learner_id: "demo-learner",
      title: "Upcoming Chemistry Deadline",
      message: "Bohr Diagrams assignment is due on June 18, 2026. Only 5 days left.",
      severity: "warning",
      is_read: false,
      created_at: new Date(Date.now() - 1000 * 60 * 360).toISOString() // 6 hrs ago
    },
    {
      id: "alert-3",
      learner_id: "demo-learner-sibling",
      title: "Science Exam Graded",
      message: "Sipho Molefe scored 44/50 Marks (88%) on Bohr Diagrams theory.",
      severity: "success",
      is_read: false,
      created_at: new Date(Date.now() - 1000 * 60 * 1440).toISOString() // 1 day ago
    },
    {
      id: "alert-4",
      learner_id: "demo-learner",
      title: "Study Desk Interruption Warning",
      message: "Lerato triggered 2 window switching warning triggers during active study timer.",
      severity: "warning",
      is_read: true,
      created_at: new Date(Date.now() - 1000 * 60 * 2880).toISOString() // 2 days ago
    }
  ];

  app.get("/api/parent/notifications", (req, res) => {
    res.json({
      success: true,
      notifications: simulatedAlerts
    });
  });

  app.post("/api/parent/notifications/read", (req, res) => {
    const { id } = req.body;
    if (id === "all") {
      simulatedAlerts = simulatedAlerts.map(a => ({ ...a, is_read: true }));
    } else {
      simulatedAlerts = simulatedAlerts.map(a => a.id === id ? { ...a, is_read: true } : a);
    }
    res.json({ success: true, notifications: simulatedAlerts });
  });

  // Long-Term Educational Records: Learning Passport Database Repository (Primary School to Graduation)
  let dbPassports: any[] = [
    {
      id: "pass-lerato",
      learner_id: "demo-learner",
      learner_name: "Lerato Molefe",
      expected_graduation_year: 2029,
      personal_statement: "I love exploring how numbers govern nature. My dream is to study computer science/engineering, and build digital slate learning boards that help schools throughout South Africa.",
      learning_style: "Visual-Kinesthetic (Interactive Chalkboards & Dynamic Timelines)",
      overall_gpa: "A (Level 7 - Outstanding)",
      attendance_percentage: 98,
      homework_completion_rate: 96,
      achievements: [
        {
          id: "ach-1",
          title: "Primary Academic Excellence Award",
          description: "Top of overall class at Vukanisizwe Primary for Grade 7 CAPS Exit Examinations.",
          icon: "Award",
          awarded_at: "2024-11-28",
          category: "academic"
        },
        {
          id: "ach-2",
          title: "Math Olympiad Master",
          description: "Distinction in regional CAPS algebra and fractional calculus tournament.",
          icon: "Sparkles",
          awarded_at: "2025-05-14",
          category: "academic"
        },
        {
          id: "ach-3",
          title: "Zen Focus Mind",
          description: "Maintained 95%+ focus retention with zero tab-switching proctor triggers for 15 straight sessions.",
          icon: "Flame",
          awarded_at: "2026-03-22",
          category: "focus"
        },
        {
          id: "ach-4",
          title: "100% Attendance Streak",
          description: "Perfect term-to-term attendance record registered in Gauteng school indexes.",
          icon: "CheckCircle",
          awarded_at: "2025-09-30",
          category: "attendance"
        }
      ],
      timeline: [
        { id: "time-1", grade_level: "Grade 1", academic_year: 2018, overall_score: 84, attendance_rate: 99, achievements_count: 2, status: "completed", comments: "Lerato displays outstanding basic counting numeracy foundations. Highly cooperative." },
        { id: "time-2", grade_level: "Grade 2", academic_year: 2019, overall_score: 85, attendance_rate: 98, achievements_count: 1, status: "completed", comments: "Speaks confidently, loves drawing charts on blackboard sliders." },
        { id: "time-3", grade_level: "Grade 3", academic_year: 2020, overall_score: 87, attendance_rate: 97, achievements_count: 2, status: "completed", comments: "Exhibits great literacy progression; read 35 volumes in classroom library." },
        { id: "time-4", grade_level: "Grade 4", academic_year: 2021, overall_score: 86, attendance_rate: 97, achievements_count: 3, status: "completed", comments: "Intro of multi-subject stream. Excellent fractions and graphing introduction." },
        { id: "time-5", grade_level: "Grade 5", academic_year: 2022, overall_score: 88, attendance_rate: 99, achievements_count: 2, status: "completed", comments: "Consistently completes assignments on time. Leads study circles." },
        { id: "time-6", grade_level: "Grade 6", academic_year: 2023, overall_score: 90, attendance_rate: 98, achievements_count: 1, status: "completed", comments: "Superb geometry models. Selected for Science Expo panel representation." },
        { id: "time-7", grade_level: "Grade 7", academic_year: 2024, overall_score: 92, attendance_rate: 98, achievements_count: 4, status: "completed", comments: "Primary Exit Standard: Graduated school with Outstanding Honours. Strong natural leader." },
        { id: "time-8", grade_level: "Grade 8", academic_year: 2025, overall_score: 94, attendance_rate: 99, achievements_count: 3, status: "completed", comments: "High school entry is smooth. Top score in mathematical formula modeling." },
        { id: "time-9", grade_level: "Grade 9", academic_year: 2026, overall_score: 95, attendance_rate: 98, achievements_count: 2, status: "active", comments: "Current Year - CAPS high-school core studies. Highly focused and analytic." },
        { id: "time-10", grade_level: "Grade 10", academic_year: 2027, overall_score: 0, attendance_rate: 0, achievements_count: 0, status: "planned", comments: "Planned: Advanced CAPS streams selection (Mathematics, Physical Sciences, Comp Sci)." }
      ],
      subject_matrix: [
        {
          id: "sub-math",
          subject_name: "Mathematics",
          score: 95,
          strengths: ["Algebraic equations", "Fractions algebra", "Ratio modeling", "Euclidean Geometry"],
          weaknesses: ["Complex polynomial factor divisions"],
          teacher_remarks: "Excellent logical thinker. Easily explains theorem proofs on the interactive draft slate.",
          term_grades: { "Term 1": 92, "Term 2": 95, "Term 3": 93 }
        },
        {
          id: "sub-sci",
          subject_name: "Natural Sciences",
          score: 92,
          strengths: ["Bohr diagrams", "Atomic theory", "Chemical compound sketch"],
          weaknesses: ["Organic molecular synthesis balancing"],
          teacher_remarks: "Scientific inquiries are very mature. Beautifully structured atomic drawings.",
          term_grades: { "Term 1": 89, "Term 2": 92, "Term 3": 91 }
        },
        {
          id: "sub-lang",
          subject_name: "Languages & Literacy",
          score: 89,
          strengths: ["Creative essays", "Analytical writing", "Oratory speaking"],
          weaknesses: ["Formal sentence syntax drills"],
          teacher_remarks: "Extremely articulate and speaks with amazing clarity. Well done.",
          term_grades: { "Term 1": 87, "Term 2": 89, "Term 3": 88 }
        },
        {
          id: "sub-lo",
          subject_name: "Life Orientation",
          score: 91,
          strengths: ["Career exploration", "South African constitutional studies", "Community leadership"],
          weaknesses: ["Physical wellness calendar balancing"],
          teacher_remarks: "Active participant in school team tasks and supports less proficient peers.",
          term_grades: { "Term 1": 90, "Term 2": 91, "Term 3": 91 }
        }
      ],
      skills: {
        critical_thinking: 94,
        analytical_skills: 96,
        homework_diligence: 95,
        attendance_rate: 98,
        focus_retention: 93,
        self_directed_study: 91
      },
      focus_patterns: {
        average_session_length: 42,
        total_study_hours: 185,
        alert_vulnerabilities: [
          "Focus drops after 50 minutes of uninterrupted screen reading.",
          "Window refocus loss events usually clear out when working on mathematics visual sketching."
        ],
        grade_to_focus_correlation: "Extremely Positive (+0.92 correlation): Higher focus retention directly aligns with outstanding math marks on her slate ledger."
      },
      learning_growth: {
        semesters: ["Grade 7 Term 1", "Grade 7 Term 2", "Grade 8 Term 1", "Grade 8 Term 2", "Grade 9 Term 1"],
        average_grades: [88, 91, 92, 94, 95]
      },
      parent_signed_by: "Thabiso Khumalo",
      parent_signed_at: "2026-05-20T17:42:00Z",
      parent_comments: "We are immensely proud of Lerato's progress. Her homework focus has improved tremendously with the integrated slate feedback loops.",
      teacher_remarks: "Lerato is tracking beautifully for university entry classes in science and algebra. Keep this amazing work ethic sustained!",
      teacher_signed_by: "Dumisani Ndlovu",
      teacher_signed_at: "2026-05-22T14:30:00Z",
      modified_at: new Date().toISOString()
    },
    {
      id: "pass-sipho",
      learner_id: "demo-learner-sibling",
      learner_name: "Sipho Molefe",
      expected_graduation_year: 2030,
      personal_statement: "I want to solve environmental issues. I dream of studying biology or ecology at University of Cape Town to conserve our natural South African reserves.",
      learning_style: "Hands-on / Audio-Visual",
      overall_gpa: "B+ (Level 6 - Meritorious)",
      attendance_percentage: 95,
      homework_completion_rate: 90,
      achievements: [
        {
          id: "ach-sipho-1",
          title: "Gauteng Science Fair Bronze",
          description: "Third place in eco-friendly water purification drafts expo.",
          icon: "Award",
          awarded_at: "2025-08-11",
          category: "academic"
        },
        {
          id: "ach-sipho-2",
          title: "Collaborative Team Player Icon",
          description: "Consistently assists classmates in CAPS Natural Sciences lab groups.",
          icon: "CheckCircle",
          awarded_at: "2025-10-15",
          category: "leadership"
        }
      ],
      timeline: [
        { id: "t-s1", grade_level: "Grade 1", academic_year: 2019, overall_score: 80, attendance_rate: 96, achievements_count: 1, status: "completed", comments: "Sipho is very creative and energetic. Likes story narrations." },
        { id: "t-s2", grade_level: "Grade 2", academic_year: 2020, overall_score: 81, attendance_rate: 95, achievements_count: 1, status: "completed", comments: "Displays solid reading performance. Prefers nature maps." },
        { id: "t-s3", grade_level: "Grade 3", academic_year: 2021, overall_score: 82, attendance_rate: 94, achievements_count: 1, status: "completed", comments: "Excellent progress in foundational mathematics. Highly communicative." },
        { id: "t-s4", grade_level: "Grade 4", academic_year: 2022, overall_score: 81, attendance_rate: 96, achievements_count: 2, status: "completed", comments: "Strong curiosity in basic animal sciences and weather patterns." },
        { id: "t-s5", grade_level: "Grade 5", academic_year: 2023, overall_score: 84, attendance_rate: 95, achievements_count: 2, status: "completed", comments: "Extremely helpful during interactive classroom experiments." },
        { id: "t-s6", grade_level: "Grade 6", academic_year: 2024, overall_score: 85, attendance_rate: 96, achievements_count: 1, status: "completed", comments: "Well-behaved, respectful, and maintains an outstanding science diary." },
        { id: "t-s7", grade_level: "Grade 7", academic_year: 2025, overall_score: 88, attendance_rate: 95, achievements_count: 3, status: "completed", comments: "Primary school exit record: Exceptional biology exposition and solid grades overall." },
        { id: "t-s8", grade_level: "Grade 8", academic_year: 2026, overall_score: 89, attendance_rate: 95, achievements_count: 2, status: "active", comments: "Sipho is current candidate for CAPS Grade 8. Hardworker." },
        { id: "t-s9", grade_level: "Grade 9", academic_year: 2027, overall_score: 0, attendance_rate: 0, achievements_count: 0, status: "planned", comments: "Planned: Transition to GET senior certificate phase." }
      ],
      subject_matrix: [
        {
          id: "sub-s-math",
          subject_name: "Mathematics",
          score: 80,
          strengths: ["Geometry drawing", "Graphic algebra"],
          weaknesses: ["Fractions operations", "Ratio fractions"],
          teacher_remarks: "Sipho is diligent, but needs extra practice with division fractions layout.",
          term_grades: { "Term 1": 78, "Term 2": 82, "Term 3": 80 }
        },
        {
          id: "sub-s-sci",
          subject_name: "Natural Sciences",
          score: 93,
          strengths: ["Cell biology", "Ecosystem structures", "Atomic sketches"],
          weaknesses: ["Physics force calculations"],
          teacher_remarks: "He is brilliant at ecology. Outstanding laboratory drawings on his slate board.",
          term_grades: { "Term 1": 90, "Term 2": 94, "Term 3": 95 }
        },
        {
          id: "sub-s-lang",
          subject_name: "Languages & Literacy",
          score: 85,
          strengths: ["Storytelling", "Group dynamic presentations"],
          weaknesses: ["Spelling rules under test situations"],
          teacher_remarks: "High imagination and creative depth. Writes lively prose.",
          term_grades: { "Term 1": 83, "Term 2": 85, "Term 3": 87 }
        }
      ],
      skills: {
        critical_thinking: 88,
        analytical_skills: 87,
        homework_diligence: 90,
        attendance_rate: 95,
        focus_retention: 86,
        self_directed_study: 84
      },
      focus_patterns: {
        average_session_length: 30,
        total_study_hours: 120,
        alert_vulnerabilities: [
          "Slight focus decay after 30 minutes. Takes brief pause spikes.",
          "Enjoys color-coded visuals while drafting complex matter schemas."
        ],
        grade_to_focus_correlation: "Moderate Positive (+0.76 correlation): Adding visual study maps keeps his engagement rates steady."
      },
      learning_growth: {
        semesters: ["Grade 6 Term 1", "Grade 6 Term 2", "Grade 7 Term 1", "Grade 7 Term 2", "Grade 8 Term 1"],
        average_grades: [81, 82, 85, 88, 89]
      },
      parent_signed_by: "Thabiso Khumalo",
      parent_signed_at: "2026-05-18T16:15:00Z",
      parent_comments: "Sipho loves science. We are focusing on improving his mathematical layout and equations homework routine.",
      teacher_remarks: "Excellent creative scientist. Keep practicing formula sheets!",
      teacher_signed_by: "Dumisani Ndlovu",
      teacher_signed_at: "2026-05-20T11:45:00Z",
      modified_at: new Date().toISOString()
    }
  ];

  // Learning Passport REST API Handlers
  app.get("/api/passport/:learnerId", (req, res) => {
    const { learnerId } = req.params;
    let passport = dbPassports.find(p => p.learner_id === learnerId);
    
    if (!passport) {
      // Dynamic fallback for any newly joined students: Auto-bootstrap visual profile
      passport = {
        id: `pass-gen-${Math.random().toString(36).substring(2, 9)}`,
        learner_id: learnerId,
        learner_name: "Generic Pupil Slate",
        expected_graduation_year: 2029,
        personal_statement: "Dedicated CAPS learner aiming to develop high cognitive and design skills.",
        learning_style: "Balanced (Interactive Digital Portfolios)",
        overall_gpa: "B (Level 5)",
        attendance_percentage: 95,
        homework_completion_rate: 92,
        achievements: [
          {
            id: `ach-gen-${Math.random().toString(36).substring(2, 5)}`,
            title: "First Passport Step Badge",
            description: "Activated and initialised the SLATE Long-term Learning Passport.",
            icon: "Award",
            awarded_at: new Date().toISOString().split('T')[0],
            category: "leadership"
          }
        ],
        timeline: [
          { id: "tim-g1", grade_level: "Grade 7", academic_year: 2024, overall_score: 80, attendance_rate: 95, achievements_count: 1, status: "completed", comments: "Solid progression in intermediate learning streams." },
          { id: "tim-g2", grade_level: "Grade 8", academic_year: 2025, overall_score: 83, attendance_rate: 94, achievements_count: 0, status: "completed", comments: "Demonstrated growing analytical self-reflection habits." },
          { id: "tim-g3", grade_level: "Grade 9", academic_year: 2026, overall_score: 85, attendance_rate: 95, achievements_count: 1, status: "active", comments: "Active academic term. Continuously updating performance metrics." }
        ],
        subject_matrix: [
          {
            id: "sub-g-math",
            subject_name: "Mathematics",
            score: 82,
            strengths: ["Basic computational algebra", "Graphic charts"],
            weaknesses: ["BODMAS subdivisions"],
            teacher_remarks: "Very punctual. Active learner.",
            term_grades: { "Term 1": 80, "Term 2": 82 }
          },
          {
            id: "sub-g-sci",
            subject_name: "Natural Sciences",
            score: 85,
            strengths: ["Atomic sketches", "Ecology concepts"],
            weaknesses: ["Metric conversion steps"],
            teacher_remarks: "Keen observer, highly inquisitive.",
            term_grades: { "Term 1": 83, "Term 2": 85 }
          }
        ],
        skills: {
          critical_thinking: 84,
          analytical_skills: 83,
          homework_diligence: 92,
          attendance_rate: 95,
          focus_retention: 90,
          self_directed_study: 87
        },
        focus_patterns: {
          average_session_length: 35,
          total_study_hours: 80,
          alert_vulnerabilities: ["Focus wanders during prolonged screen reading passes."],
          grade_to_focus_correlation: "Highly correlated focus profiles track to stable term outcomes."
        },
        learning_growth: {
          semesters: ["Grade 8 Term 1", "Grade 8 Term 2", "Grade 9 Term 1"],
          average_grades: [80, 83, 85]
        },
        modified_at: new Date().toISOString()
      };
      dbPassports.push(passport);
    }

    res.json({ success: true, passport });
  });

  app.post("/api/passport/:learnerId", (req, res) => {
    const { learnerId } = req.params;
    const nextPassport = req.body;

    const index = dbPassports.findIndex(p => p.learner_id === learnerId);
    if (index > -1) {
      dbPassports[index] = {
        ...dbPassports[index],
        ...nextPassport,
        modified_at: new Date().toISOString()
      };
      res.json({ success: true, passport: dbPassports[index], message: "Educational progress records persistent on secure slate database." });
    } else {
      nextPassport.learner_id = learnerId;
      nextPassport.modified_at = new Date().toISOString();
      dbPassports.push(nextPassport);
      res.json({ success: true, passport: nextPassport, message: "Educational records initialised and stored." });
    }
  });

  // ==========================================
  // SLATE HARDWARE & DEVICES MANAGEMENT ENDPOINTS
  // ==========================================

  app.get("/api/devices", (req, res) => {
    // Optional filters
    const { school_id, learner_id, parent_id } = req.query;
    let filtered = [...dbSlateDevices];

    if (school_id) {
      filtered = filtered.filter(d => d.school_id === school_id);
    }
    if (learner_id) {
      filtered = filtered.filter(d => d.learner_id === learner_id);
    }
    if (parent_id) {
      filtered = filtered.filter(d => d.parent_id === parent_id);
    }

    res.json(filtered);
  });

  app.get("/api/devices/:id", (req, res) => {
    const { id } = req.params;
    const dev = dbSlateDevices.find(d => d.id === id);
    if (!dev) {
      res.status(404).json({ error: "Physical SLATE hardware unit not registered." });
      return;
    }
    res.json(dev);
  });

  app.get("/api/devices/:id/history", (req, res) => {
    const { id } = req.params;
    const history = dbSlateDeviceHistory.filter(h => h.device_id === id);
    res.json(history);
  });

  // Register device
  app.post("/api/devices", (req, res) => {
    const { serial_number, school_id, os_version } = req.body;
    if (!serial_number) {
       res.status(400).json({ error: "Missing tablet serial number index." });
       return;
    }

    // Check if duplicate serial
    const existing = dbSlateDevices.find(d => d.serial_number === serial_number);
    if (existing) {
       res.status(400).json({ error: "A device with this serial number is already registered in SLATE SAMS database." });
       return;
    }

    const newDevice = {
      id: `device-${Math.random().toString(36).substring(2, 9)}`,
      learner_id: null,
      learner_name: undefined,
      parent_id: null,
      school_id: school_id || "school-vuka",
      serial_number,
      battery_level: Math.floor(Math.random() * 40) + 60, // 60-100
      os_version: os_version || "SLATE-OS v2.4 (Android 14)",
      status: "online" as const,
      lock_state: "unlocked" as const,
      active_mode: "standard" as const,
      allowed_urls: ["https://education.gov.za", "https://slate.co.za", "https://wikipedia.org"],
      restricted_apps: ["Tiktok", "Instagram", "Facebook", "Snapchat"],
      last_ping: new Date().toISOString()
    };

    dbSlateDevices.push(newDevice);
    res.status(201).json(newDevice);
  });

  // Link device to a learner & parent
  app.post("/api/devices/:id/link", (req, res) => {
    const { id } = req.params;
    const { learner_id, parent_id, learner_name } = req.body;

    const index = dbSlateDevices.findIndex(d => d.id === id);
    if (index === -1) {
       res.status(404).json({ error: "Physical device not found in SAMS Registry." });
       return;
    }

    dbSlateDevices[index].learner_id = learner_id || null;
    dbSlateDevices[index].learner_name = learner_name || undefined;
    dbSlateDevices[index].parent_id = parent_id || null;

    res.json({ 
      success: true, 
      device: dbSlateDevices[index], 
      message: "SLATE tablet successfully linked, enforcing policy groups." 
    });
  });

  // Device command execution handler (Remote Lock, Mode Shift, Web restrictions)
  app.post("/api/devices/:id/command", (req, res) => {
    const { id } = req.params;
    const { action_type, new_state, triggered_by, triggered_by_name } = req.body;

    if (!action_type || !triggered_by) {
       res.status(400).json({ error: "Missing control policy action type or caller authentication." });
       return;
    }

    const index = dbSlateDevices.findIndex(d => d.id === id);
    if (index === -1) {
       res.status(404).json({ error: "Target tablet device offline or destroyed." });
       return;
    }

    const device = dbSlateDevices[index];
    const prevLockState = device.lock_state;
    const prevMode = device.active_mode;

    let previous_state = "";
    let final_new_state = String(new_state);

    if (action_type === "lock") {
      previous_state = prevLockState;
      device.lock_state = "locked";
      final_new_state = "locked";
    } else if (action_type === "unlock") {
      previous_state = prevLockState;
      device.lock_state = "unlocked";
      final_new_state = "unlocked";
    } else if (action_type === "change_mode") {
      previous_state = prevMode;
      device.active_mode = new_state;
    } else if (action_type === "restrict_url") {
      previous_state = JSON.stringify(device.allowed_urls);
      device.allowed_urls = device.allowed_urls.filter(u => u !== new_state);
    } else if (action_type === "allow_url") {
      previous_state = JSON.stringify(device.allowed_urls);
      if (!device.allowed_urls.includes(new_state)) {
        device.allowed_urls.push(new_state);
      }
    } else {
       res.status(400).json({ error: `Action parameter '${action_type}' not supported by current SLATE tablet firmware.` });
       return;
    }

    device.last_command_received = `${action_type}:${final_new_state}`;
    device.last_ping = new Date().toISOString();

    // Store historic record in logs
    const newLog = {
      id: `log-${Math.random().toString(36).substring(2, 9)}`,
      device_id: id,
      triggered_by,
      triggered_by_name: triggered_by_name || "SLATE System Coordinator",
      action_type: (action_type === "allow_url" || action_type === "restrict_url") ? "restrict_url" : (action_type as any),
      previous_state,
      new_state: final_new_state,
      timestamp: new Date().toISOString()
    };

    dbSlateDeviceHistory.unshift(newLog);

    res.json({
      success: true,
      device,
      log: newLog,
      message: `Remote operation [${action_type.toUpperCase()}] broadcasted to serial unit successfully.`
    });
  });

  // Setup Vite Dev server / Production Server static serving
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Serve index.html as fallback for any SPA routes
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SLATE Server running on port ${PORT} in ${process.env.NODE_ENV || "development"} mode`);
  });
}

startServer();

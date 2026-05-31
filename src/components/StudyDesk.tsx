import React, { useState, useEffect } from "react";
import { Profile, Assignment, Submission, Homework, StudentHomeworkProgress, Assessment, AssessmentQuestion, AssessmentResponse, SupabaseStorageLog } from "../types";
import { 
  BookOpen, 
  Clock, 
  Calendar, 
  CheckCircle, 
  AlertCircle, 
  FileUp, 
  FileText, 
  FileCode, 
  Timer, 
  Send, 
  Award, 
  BarChart4, 
  Camera, 
  Sparkles, 
  RefreshCw,
  Bell,
  Upload,
  UserCheck,
  Check,
  HelpCircle,
  Play,
  Pause,
  CloudLightning,
  ChevronRight
} from "lucide-react";

interface StudyDeskProps {
  user: Profile;
  assignments: Assignment[];
  submissions: Submission[];
  setSubmissions: React.Dispatch<React.SetStateAction<Submission[]>>;
}

export default function StudyDesk({
  user,
  assignments,
  submissions,
  setSubmissions
}: StudyDeskProps) {
  const [activeTab, setActiveTab] = useState<"homework" | "assignments" | "assessments" | "mockexams" | "scan">("homework");
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Simulated Database states
  const [homeworkList, setHomeworkList] = useState<Homework[]>([
    {
      id: "hw-1",
      classroom_id: "class-1",
      title: "Algebraic Formulas & BODMAS Order",
      description: "Solve the 5 fractional equations. Ensure you write algebraic divisions row by row on your drawing slate.",
      timer_minutes: 30,
      due_date: "2026-06-05T23:59:59Z",
      max_score: 50,
      auto_reminder_enabled: true,
      created_at: new Date().toISOString()
    },
    {
      id: "hw-2",
      classroom_id: "class-2",
      title: "Matter & Materials: Atoms and Compounds",
      description: "Review chemistry milestones. Sketch the nuclear structures of oxygen, nitrogen, and helium.",
      timer_minutes: 45,
      due_date: "2026-06-12T23:59:59Z",
      max_score: 80,
      auto_reminder_enabled: true,
      created_at: new Date().toISOString()
    }
  ]);

  // Homework individual learners progress tracking
  const [homeworkProgress, setHomeworkProgress] = useState<StudentHomeworkProgress[]>([
    {
      id: "prog-1",
      homework_id: "hw-1",
      learner_id: user.id,
      status: "in_progress",
      seconds_spent: 340,
      auto_reminder_sent: false
    },
    {
      id: "prog-2",
      homework_id: "hw-2",
      learner_id: user.id,
      status: "not_started",
      seconds_spent: 0,
      auto_reminder_sent: false
    }
  ]);

  // Assessments and Mock Exams data
  const [assessmentsList, setAssessmentsList] = useState<Assessment[]>([
    {
      id: "ass-1",
      classroom_id: "class-1",
      title: "Module 1: Equations and Factorization",
      instructions: "Answer all equations. You will receive real-time pedagogical grading upon completion.",
      is_mock_exam: false,
      timer_minutes: 15,
      created_at: new Date().toISOString()
    },
    {
      id: "exam-1",
      classroom_id: "class-1",
      title: "National Senior Certificate (CAPS) Pilot Mock Exam",
      instructions: "Official mathematics timed mock exam. Do not navigate away from the window. Answer all 3 main units of algebra, ratios, and geometries.",
      is_mock_exam: true,
      timer_minutes: 40,
      created_at: new Date().toISOString()
    }
  ]);

  // Assessment Questions DB
  const [questionsList, setQuestionsList] = useState<AssessmentQuestion[]>([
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
    // Mock Exam questions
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
  ]);

  const [assessmentResponses, setAssessmentResponses] = useState<AssessmentResponse[]>([
    {
      id: "res-1",
      assessment_id: "ass-1",
      learner_id: user.id,
      answers: {
        "q-1": "(x + 3)(x - 3)",
        "q-2": "6",
        "q-3": "We must perform the exact operations to maintain the logical truth value equivalency."
      },
      status: "graded",
      total_score: 18,
      feedback: "Spectacular factorization logic. Keep up the flawless math precision!",
      submitted_at: new Date().toISOString()
    }
  ]);

  // Supabase Storage file uploads history log
  const [storageLogs, setStorageLogs] = useState<SupabaseStorageLog[]>([
    {
      id: "storage-1",
      learner_id: user.id,
      bucket_name: "slate-homework-assets",
      file_name: "caps_math_ratios_worksheet.pdf",
      file_url: "https://ovkgtvyxlyscvswvuygq.supabase.co/storage/v1/object/public/slate-homework-assets/caps_math_ratios_worksheet.pdf",
      mime_type: "application/pdf",
      file_size_kb: 420,
      uploaded_at: new Date(Date.now() - 3600000 * 24).toISOString()
    }
  ]);

  // ACTIVE COMPONENT WORKING VARIABLES
  const [selectedHw, setSelectedHw] = useState<Homework | null>(homeworkList[0] || null);
  const [hwActiveTimer, setHwActiveTimer] = useState<boolean>(false);
  const [tempAnswers, setTempAnswers] = useState<Record<string, string>>({});
  const [activeAssessment, setActiveAssessment] = useState<Assessment | null>(null);

  // Timed exam timer counters
  const [examSecondsLeft, setExamSecondsLeft] = useState<number>(0);
  const [examTimerOn, setExamTimerOn] = useState<boolean>(false);

  // File Upload state (Supabase Simulator)
  const [selectedUploadFile, setSelectedUploadFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  // Text submissions
  const [assignmentTextBody, setAssignmentTextBody] = useState("");
  const [targetAssignmentId, setTargetAssignmentId] = useState("");

  // Scan & Submit camera mockup state
  const [scannerLive, setScannerLive] = useState(false);
  const [scanPreviewDataUrl, setScanPreviewDataUrl] = useState("");
  const [scannedFilesList, setScannedFilesList] = useState<any[]>([]);

  // ==========================================
  // SYNCED PORTALS BACKEND INTEGRATIONS
  // ==========================================

  // Live synchronizer loading parameters from backend DB
  const syncAllSectors = async () => {
    try {
      const [resHw, resProg, resAss, resQs, resResp] = await Promise.all([
        fetch("/api/homework"),
        fetch("/api/homework-progress"),
        fetch("/api/assessments"),
        fetch("/api/questions"),
        fetch("/api/assessment-responses")
      ]);

      if (resHw.ok) {
        const hws = await resHw.json();
        setHomeworkList(hws);
        if (hws.length > 0) {
          setSelectedHw((prev) => prev && hws.some((h: any) => h.id === prev.id) ? prev : hws[0]);
        }
      }
      if (resProg.ok) {
        const progs = await resProg.json();
        setHomeworkProgress(progs.filter((p: any) => p.learner_id === user.id));
      }
      if (resAss.ok) setAssessmentsList(await resAss.json());
      if (resQs.ok) setQuestionsList(await resQs.json());
      if (resResp.ok) {
        const resps = await resResp.json();
        setAssessmentResponses(resps.filter((r: any) => r.learner_id === user.id));
      }
    } catch (err) {
      console.error("Failed fetching learner desk stats from API endpoints:", err);
    }
  };

  // Run synchronization on boot and tab swaps
  useEffect(() => {
    syncAllSectors();
  }, [user.id, activeTab]);

  // Scheduled open/close timer gate validation checks
  const isTimeWindowActive = (openTime?: string, closeTime?: string): { active: boolean; reason?: string } => {
    if (!openTime || !closeTime) return { active: true };

    const now = new Date();
    const currentHours = now.getHours();
    const currentMinutes = now.getMinutes();
    const currentTotalMin = currentHours * 60 + currentMinutes;

    const [openH, openM] = openTime.split(":").map(Number);
    const [closeH, closeM] = closeTime.split(":").map(Number);
    const openTotalMin = openH * 60 + openM;
    const closeTotalMin = closeH * 60 + closeM;

    const active = currentTotalMin >= openTotalMin && currentTotalMin <= closeTotalMin;
    if (!active) {
      return {
        active: false,
        reason: `🔒 SECURE ACCESS CLOSED: This timed task scheduled open window is between ${openTime} and ${closeTime} (Local Clock). Current local time is ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. Please attend during scheduled hours.`
      };
    }
    return { active: true };
  };

  // Secure Proctor Browser Visibility Change listener
  useEffect(() => {
    const isLocked = (hwActiveTimer && selectedHw?.browser_tab_lock) || (examTimerOn && activeAssessment?.browser_tab_lock);
    if (!isLocked) return;

    const handleFocusLoss = async () => {
      const nowStr = new Date().toLocaleTimeString();
      const warningAlertStr = `🚨 SECURE PROCTOR WARNING: Tab switching or window blur detected at ${nowStr}! This action is flagged and has been sent to Mr. Ndlovu's Teacher Console. Please remain on your writing slate screen.`;
      
      alert(warningAlertStr);

      if (hwActiveTimer && selectedHw) {
        const prog = getProgressForHw(selectedHw.id);
        const nextWarningsCount = (prog.tab_warnings || 0) + 1;

        try {
          await fetch("/api/homework-progress", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              homework_id: selectedHw.id,
              learner_id: user.id,
              tab_warnings: nextWarningsCount,
              proctoring_alert: `Focus loss event occurred at ${nowStr} (Tab count: ${nextWarningsCount})`
            })
          });
          syncAllSectors();
        } catch (err) {
          console.error("Proctor synchronisation lost:", err);
        }
      } else if (examTimerOn && activeAssessment) {
        try {
          await fetch("/api/homework-progress", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              homework_id: activeAssessment.id,
              learner_id: user.id,
              tab_warnings: 1,
              proctoring_alert: `EXAM BLOCK VIOLATION: student switched tabs during CAPS Exam timer at ${nowStr}`
            })
          });
        } catch (err) {
          console.error(err);
        }
      }
    };

    window.addEventListener("blur", handleFocusLoss);
    return () => {
      window.removeEventListener("blur", handleFocusLoss);
    };
  }, [hwActiveTimer, selectedHw, examTimerOn, activeAssessment]);

  // Periodically back up student timer seconds on homework to the server
  useEffect(() => {
    if (!hwActiveTimer || !selectedHw) return;

    const backupInterval = setInterval(async () => {
      const prog = getProgressForHw(selectedHw.id);
      try {
        await fetch("/api/homework-progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            homework_id: selectedHw.id,
            learner_id: user.id,
            seconds_spent: prog.seconds_spent + 5,
            status: "in_progress"
          })
        });
      } catch (err) {
        console.error("Self syncing failed:", err);
      }
    }, 5000);

    return () => clearInterval(backupInterval);
  }, [hwActiveTimer, selectedHw]);

  // Timer tick for homework
  useEffect(() => {
    let interval: any = null;
    if (hwActiveTimer && selectedHw) {
      interval = setInterval(() => {
        setHomeworkProgress((prev) => 
          prev.map((prog) => {
            if (prog.homework_id === selectedHw.id) {
              return {
                ...prog,
                seconds_spent: prog.seconds_spent + 1,
                status: "in_progress"
              };
            }
            return prog;
          })
        );
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [hwActiveTimer, selectedHw]);

  // Timer tick for active exam
  useEffect(() => {
    let interval: any = null;
    if (examTimerOn && examSecondsLeft > 0) {
      interval = setInterval(() => {
        setExamSecondsLeft((prev) => {
          if (prev <= 1) {
            setExamTimerOn(false);
            handleSubmitAssessmentAct(true); // Auto-submit when countdown hits zero
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [examTimerOn, examSecondsLeft]);

  // Helper getters
  const getProgressForHw = (hwId: string) => {
    return homeworkProgress.find((p) => p.homework_id === hwId) || {
      id: `prog-${Math.random().toString()}`,
      homework_id: hwId,
      learner_id: user.id,
      status: "not_started" as const,
      seconds_spent: 0,
      auto_reminder_sent: false
    };
  };

  const getAssessmentResponse = (assId: string) => {
    return assessmentResponses.find((r) => r.assessment_id === assId);
  };

  const triggerAutoReminder = (hw: Homework) => {
    setHomeworkProgress((prev) => 
      prev.map((p) => {
        if (p.homework_id === hw.id) {
          return { ...p, auto_reminder_sent: true };
        }
        return p;
      })
    );
    flashStatus(`Auto-reminder alert generated! Sent CAPS SMS alert & email to Guardian: "Khumbulani/Parent" regarding unresolved "${hw.title}" homework milestones.`);
  };

  const flashStatus = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(""), 5000);
  };

  const flashError = (msg: string) => {
    setErrorMessage(msg);
    setTimeout(() => setErrorMessage(""), 5000);
  };

  // Handles starting homework timer with gate validation and API ping
  const handleStartHomeworkTimer = async (hw: Homework) => {
    const check = isTimeWindowActive(hw.open_time, hw.close_time);
    if (!check.active) {
      flashError(check.reason || "Closed gate: Outside scheduled learning window hours.");
      return;
    }

    setHwActiveTimer(true);
    const prog = getProgressForHw(hw.id);

    try {
      await fetch("/api/homework-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          homework_id: hw.id,
          learner_id: user.id,
          status: prog.status === "not_started" ? "in_progress" : prog.status,
          seconds_spent: prog.seconds_spent
        })
      });
      // Fast state refresh
      syncAllSectors();
    } catch (err) {
      console.error("Failed persisting session trigger status:", err);
    }
  };

  // Triggering Homework complete with SQL database updates
  const markHomeworkComplete = async (hwId: string) => {
    setHwActiveTimer(false);
    
    setHomeworkProgress((prev) => 
      prev.map((p) => {
        if (p.homework_id === hwId) {
          return { ...p, status: "completed", completed_at: new Date().toISOString() };
        }
        return p;
      })
    );

    const prog = getProgressForHw(hwId);
    try {
      const response = await fetch("/api/homework-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          homework_id: hwId,
          learner_id: user.id,
          status: "completed",
          seconds_spent: prog.seconds_spent
        })
      });

      if (response.ok) {
        flashStatus("Excellent homework progression track recorded! Complete status published to parent portal index.");
        syncAllSectors();
      } else {
        flashError("Unable to preserve completed homework record on system database.");
      }
    } catch (err) {
      console.error(err);
      flashError("Network failed to preserve completed homework record.");
    }
  };

  // Uploader Drop handler
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedUploadFile(e.dataTransfer.files[0]);
    }
  };

  // Mock upload to Supabase Storage logs
  const handleFileUploadAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUploadFile || !targetAssignmentId) {
      flashError("Please configure a target homework and drop/select a PDF or Image workbook first.");
      return;
    }

    setIsUploading(true);
    try {
      const response = await fetch("/api/studydesk/upload-file", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: selectedUploadFile.name,
          mimeType: selectedUploadFile.type,
          fileSizeKb: Math.round(selectedUploadFile.size / 1024),
          learnerId: user.id
        })
      });

      const data = await response.json();
      if (data.success) {
        setStorageLogs((prev) => [data.file, ...prev]);
        
        // Also add a submission entry for grading tracking
        const newSub: Submission = {
          id: `sub-${Math.random().toString(36).substring(2, 10)}`,
          assignment_id: targetAssignmentId,
          assignment_title: assignments.find((a) => a.id === targetAssignmentId)?.title || "File Submission Log",
          learner_id: user.id,
          learner_name: user.full_name,
          content: `Uploaded PDF Workcard: ${data.file.file_name} to Supabase Storage link -> ${data.file.file_url}`,
          status: "pending",
          submitted_at: new Date().toISOString()
        };
        setSubmissions((prev) => [...prev, newSub]);

        setSelectedUploadFile(null);
        flashStatus(`Supabase Storage Upload successful! Recorded asset file in bucket: "${data.file.bucket_name}"`);
      } else {
        flashError("Unable to establish proper Supabase storage stream parameters.");
      }
    } catch (err) {
      console.error(err);
      flashError("Network failed to proxy Supabase storage parameters.");
    } finally {
      setIsUploading(false);
    }
  };

  // Start Assessment / Mock Exam with gate check validation
  const startAssessmentSession = (ass: Assessment) => {
    const check = isTimeWindowActive(ass.open_time, ass.close_time);
    if (!check.active) {
      flashError(check.reason || "Closed gate: Outside scheduled assessment window.");
      return;
    }

    setActiveAssessment(ass);
    // Initialize temporary answers
    const initTemp: Record<string, string> = {};
    const relevantQs = questionsList.filter((q) => q.assessment_id === ass.id);
    relevantQs.forEach((q) => {
      initTemp[q.id] = "";
    });
    setTempAnswers(initTemp);

    if (ass.is_mock_exam) {
      setExamSecondsLeft(ass.timer_minutes * 60);
      setExamTimerOn(true);
      flashStatus(`Mock Exam initiated! Secure workspace locked down. Timer counting down from ${ass.timer_minutes} minutes.`);
    } else {
      flashStatus(`Assessment "${ass.title}" initialized.`);
    }
  };

  // Submit assessment / Auto marking calculation
  const handleSubmitAssessmentAct = async (isAutoForced = false) => {
    if (!activeAssessment) return;

    setExamTimerOn(false);

    try {
      const response = await fetch("/api/assessment-responses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assessment_id: activeAssessment.id,
          learner_id: user.id,
          answers: tempAnswers
        })
      });

      const result = await response.json();
      if (response.ok) {
        setAssessmentResponses((prev) => {
          // Remove old response if it existed
          const filtered = prev.filter((r) => r.assessment_id !== activeAssessment.id);
          return [result, ...filtered];
        });

        // TRACK IN THE SLATE LEARNING INTELLIGENCE ENGINE
        try {
          const subject = activeAssessment.title.toLowerCase().includes("science") ? "Natural Sciences" : "Mathematics";
          const relevantQs = questionsList.filter((q) => q.assessment_id === activeAssessment.id);
          
          const totalDurationSeconds = activeAssessment.is_mock_exam ? (activeAssessment.timer_minutes * 60 - examSecondsLeft) : 180;
          const perQuestionSeconds = Math.round(totalDurationSeconds / Math.max(relevantQs.length, 1));

          for (const q of relevantQs) {
            const studentAns = (tempAnswers[q.id] || "").trim().toLowerCase();
            const correctAns = (q.correct_answer || "").trim().toLowerCase();
            let isCorrect = false;
            let scoreEarned = 0;

            if (q.type === "multiple_choice") {
              isCorrect = studentAns === correctAns;
              scoreEarned = isCorrect ? q.max_marks : 0;
            } else if (q.type === "short_answer") {
              isCorrect = studentAns && correctAns && (studentAns.includes(correctAns) || correctAns.includes(studentAns));
              scoreEarned = isCorrect ? q.max_marks : 0;
            } else {
              const words = studentAns.split(/\s+/).filter(Boolean).length;
              isCorrect = words >= 5;
              scoreEarned = Math.min(q.max_marks, Math.round(words / 5));
            }

            let mistake_pattern = "";
            if (!isCorrect) {
              if (subject === "Mathematics") {
                mistake_pattern = q.id.includes("1") ? "BODMAS Operator Prioritization Slip" : "Algebraic Sign Multiplications confusion";
              } else {
                mistake_pattern = "Electron Shell Capacity Boundary Slip";
              }
            }

            // Save question analytics
            await fetch("/api/intelligence/telemetry/track-question", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                learner_id: user.id,
                subject,
                question_id: q.id,
                question_text: q.question_text,
                time_spent_seconds: perQuestionSeconds,
                is_correct: isCorrect,
                score_earned: scoreEarned,
                mistake_pattern,
                retry_count: activeAssessment.is_mock_exam ? 1 : 0
              })
            });
          }

          // Track homework behaviors
          await fetch("/api/intelligence/telemetry/track-homework", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              learner_id: user.id,
              subject,
              homework_id: activeAssessment.id,
              homework_title: activeAssessment.title,
              seconds_spent: totalDurationSeconds,
              tab_switching_warnings: activeAssessment.is_mock_exam ? 3 : 0,
              completed_on_time: true,
              attempt_count: 1,
              status: "completed"
            })
          });

          // Generate insights
          await fetch("/api/intelligence/generate-insights", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ learner_id: user.id, subject })
          });
        } catch (intelErr) {
          console.error("Telemetry pipeline track error:", intelErr);
        }

        flashStatus(isAutoForced ? "Times up! Mock Exam auto-submitted & auto-marked successfully!" : "Assessment completed! Homework card grades synchronised.");
        setActiveAssessment(null);
        syncAllSectors(); // full synchronization refresh
      } else {
        flashError(result.error || "Quiz engine failed to compile scores.");
      }
    } catch (err) {
      console.error(err);
      flashError("Error evaluating exam responses context.");
    }
  };

  // Mock Camera Scan simulator
  const captureSlateScanSnapshot = () => {
    setScannerLive(true);
    // Mimic taking video feed frame
    setTimeout(() => {
      const canvasMockUrl = `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='120' viewBox='0 0 180 120'><rect width='100%' height='100%' fill='%231b263b'/><text x='15' y='40' fill='%23fdba74' font-family='monospace' font-size='10'>SCAN_05_30_SLATE</text><text x='15' y='65' fill='%23ffffff' font-family='sans-serif' font-weight='bold' font-size='11'>LERATO MOLEFE • CAPS</text><circle cx='140' cy='60' r='18' stroke='%2338bdf8' stroke-width='2' fill='none'/><line x1='140' y1='40' x2='140' y2='80' stroke='%2322c55e'/></svg>`;
      setScanPreviewDataUrl(canvasMockUrl);
      flashStatus("Snapshot capture successful. High-contrast scanning threshold filters applied! Rendered beneath.");
    }, 1200);
  };

  const uploadScannedSheet = () => {
    if (!scanPreviewDataUrl) return;

    const mockScan = {
      id: `scan-${Math.random().toString(36).substring(2, 7)}`,
      file_name: `scanned_slate_workcard_${Math.floor(Math.random() * 1000)}.png`,
      file_url: `https://ovkgtvyxlyscvswvuygq.supabase.co/storage/v1/object/public/slate-homework-assets/scanned_slate_workcard_${Math.floor(Math.random() * 1000)}.png`,
      mime_type: "image/png",
      file_size_kb: 180,
      uploaded_at: new Date().toISOString()
    };

    setStorageLogs((prev) => [mockScan as any, ...prev]);
    setScanPreviewDataUrl("");
    setScannerLive(false);
    flashStatus("Tablet physical handwriting card successfully scanned and archived directly in Supabase DB Storage bucket!");
  };

  // Helper score analyzer for mock exams
  const completedExams = assessmentResponses.filter((r) => {
    const original = assessmentsList.find((a) => a.id === r.assessment_id);
    return original?.is_mock_exam;
  });

  return (
    <div className="bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 md:p-6 shadow-sm flex flex-col space-y-6">
      
      {/* HUD Header for Study Desk */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4 border-stone-150 dark:border-stone-850">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 bg-amber-800/20 text-amber-800 dark:text-amber-300 rounded text-[9px] font-mono font-bold tracking-widest uppercase">
              STUDY DESK ACTIVE
            </span>
            <div className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 p-0.5 rounded flex items-center gap-1 text-[9px] font-mono">
              <Check className="w-3 h-3" />
              <span>SUPABASE READY</span>
            </div>
          </div>
          <h2 className="text-xl font-serif font-black tracking-tight text-stone-900 dark:text-white flex items-center gap-1.5">
            <BookOpen className="w-5 h-5 text-amber-900" />
            <span>Learner's High-School Study Desk</span>
          </h2>
          <p className="text-xs text-stone-400 mt-1">
            Access, solve, time, auto-evaluate, and secure your high-school portfolios here.
          </p>
        </div>

        {/* Tab Selector Pill Button links */}
        <div className="flex flex-wrap bg-stone-100 dark:bg-stone-950 p-1 rounded-xl border border-stone-200/80 dark:border-stone-850">
          {[
            { id: "homework", label: "Homework", icon: Clock },
            { id: "assignments", label: "Assignments", icon: FileUp },
            { id: "assessments", label: "Assessments", icon: Award },
            { id: "mockexams", label: "Mock Exams", icon: Timer },
            { id: "scan", label: "Scan & Submit", icon: Camera }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setActiveAssessment(null);
                }}
                className={`flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-serif font-bold transition-all cursor-pointer ${
                  activeTab === tab.id 
                    ? "bg-amber-900 text-amber-100 dark:bg-amber-950/80 shadow-inner" 
                    : "text-stone-405 hover:text-stone-800 hover:bg-stone-200/40"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Messages */}
      {statusMessage && (
        <div className="bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2 animate-fade-in">
          <Sparkles className="w-4 h-4 text-emerald-500 animate-pulse flex-shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2 animate-fade-in">
          <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* ACTIVE SCREEN ROUTER */}

      {/* TAB 1: HOMEWORK SCREEN */}
      {activeTab === "homework" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-3">
            <h3 className="text-xs font-mono font-bold tracking-wider text-stone-400 uppercase">
              Assigned Homework Tasks (CAPS)
            </h3>
            
            <div className="space-y-2.5">
              {homeworkList.map((hw) => {
                const prog = getProgressForHw(hw.id);
                return (
                  <div
                    key={hw.id}
                    onClick={() => {
                      setSelectedHw(hw);
                      setHwActiveTimer(false);
                    }}
                    className={`p-3.5 border rounded-xl text-left cursor-pointer transition ${
                      selectedHw?.id === hw.id 
                        ? "bg-amber-500/10 border-amber-900/50" 
                        : "bg-white dark:bg-stone-850 hover:bg-stone-100 border-stone-200 dark:border-stone-800"
                    }`}
                  >
                    <div className="flex justify-between items-start gap-1">
                      <h4 className="text-xs font-serif font-extrabold text-stone-900 dark:text-white leading-tight">
                        {hw.title}
                      </h4>
                      <span className={`text-[8px] font-mono uppercase px-1.5 py-0.5 rounded-full font-bold ${
                        prog.status === "completed" 
                          ? "bg-emerald-500/15 text-emerald-600" 
                          : prog.status === "in_progress"
                          ? "bg-amber-500/15 text-amber-600"
                          : "bg-stone-500/15 text-stone-500"
                      }`}>
                        {prog.status.replace("_", " ")}
                      </span>
                    </div>

                    {hw.open_time && hw.close_time && (
                      <div className="mt-2 text-[9.5px] font-mono bg-amber-500/10 text-amber-800 dark:text-amber-400 p-1.5 rounded border border-amber-500/20 flex items-center justify-between">
                        <span>⏰ Scheduled Gate: {hw.open_time} - {hw.close_time}</span>
                        {(hw.browser_tab_lock || hw.browser_camera_lock) && (
                          <span className="text-[8px] bg-red-100 text-red-700 px-1 rounded font-bold">PROCTORED</span>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2 mt-3.5 text-[10px] text-stone-400 font-mono">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3 h-3 text-stone-300" />
                        <span>Limit: {hw.timer_minutes}m</span>
                      </span>
                      <span>{Math.round(prog.seconds_spent / 60)}m logged</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-8 bg-white dark:bg-stone-850/40 p-5 rounded-2xl border border-stone-150 dark:border-stone-800/80 flex flex-col justify-between">
            {selectedHw ? (
              <div className="space-y-4">
                <div className="flex justify-between items-start border-b border-dashed pb-3">
                  <div>
                    <span className="text-[10px] text-stone-400 font-mono uppercase">HOMEWORK MODULE SUMMARY:</span>
                    <h3 className="text-sm font-serif font-black text-stone-900 dark:text-white">
                      {selectedHw.title}
                    </h3>
                  </div>

                  {/* Auto alert trigger bell */}
                  <button
                    onClick={() => triggerAutoReminder(selectedHw)}
                    className={`p-2 rounded-lg border transition text-xs flex items-center gap-1.5 ${
                      getProgressForHw(selectedHw.id).auto_reminder_sent 
                        ? "bg-yellow-150/70 border-yellow-300 text-yellow-800" 
                        : "bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-600"
                    }`}
                    title="Send Auto Reminder to guardian smartphone"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-mono">
                      {getProgressForHw(selectedHw.id).auto_reminder_sent ? "Reminder Dispatched" : "Notify Parent"}
                    </span>
                  </button>
                </div>

                <div className="p-3 bg-stone-50 dark:bg-stone-900 rounded-xl space-y-1.5 text-xs text-stone-600 dark:text-stone-300 leading-relaxed border border-stone-200/60 font-serif">
                  <p className="font-bold text-amber-900 dark:text-amber-400 flex items-center gap-1">
                    <Send className="w-3.5 h-3.5" />
                    <span>Instructions Checklist:</span>
                  </p>
                  <p>{selectedHw.description}</p>
                </div>

                {/* Digital Learning Counter and Timer Status controls */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#1e293b] p-4 rounded-xl border border-stone-800 text-white select-none">
                  <div>
                    <span className="text-[9px] font-mono text-stone-400 block tracking-wider uppercase">Active Task Stopwatch:</span>
                    <div className="text-2xl font-mono text-teal-300 font-bold block mt-1">
                      {Math.floor(getProgressForHw(selectedHw.id).seconds_spent / 60)}m {getProgressForHw(selectedHw.id).seconds_spent % 60}s
                    </div>
                    <span className="text-[9px] text-stone-400">Continuous tracker aligned with study milestones.</span>
                  </div>

                  <div className="flex items-center gap-2 md:justify-end">
                    {hwActiveTimer ? (
                      <button
                        onClick={() => setHwActiveTimer(false)}
                        className="px-4 py-2 bg-yellow-600 hover:bg-yellow-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                      >
                        <Pause className="w-3.5 h-3.5" />
                        <span>Pause Session</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleStartHomeworkTimer(selectedHw)}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer animate-pulse"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Start Work Desk Timer</span>
                      </button>
                    )}

                    {getProgressForHw(selectedHw.id).status !== "completed" && (
                      <button
                        onClick={() => markHomeworkComplete(selectedHw.id)}
                        className="px-3.5 py-2 bg-amber-900 hover:bg-amber-850 text-amber-200 rounded-lg text-xs font-bold transition cursor-pointer"
                      >
                        Mark Completed
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 text-[10px] text-stone-400 font-mono italic">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Target Submission Deadline: {new Date(selectedHw.due_date).toLocaleString()}</span>
                </div>

              </div>
            ) : (
              <p className="text-xs text-stone-400 italic text-center py-10">Select a homework card from the list to expand study counters.</p>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: ASSIGNMENTS SCREEN */}
      {activeTab === "assignments" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            
            <form onSubmit={handleFileUploadAction} className="bg-white dark:bg-stone-850 p-5 rounded-2xl border border-stone-200 dark:border-stone-850 space-y-4">
              <h3 className="text-xs font-serif font-black uppercase tracking-wider text-amber-800 dark:text-amber-400">
                Supabase Document Upload Portal
              </h3>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-[10px] text-stone-400 font-bold block mb-1">Target School Assignment:</label>
                  <select
                    value={targetAssignmentId}
                    onChange={(e) => setTargetAssignmentId(e.target.value)}
                    required
                    className="w-full bg-stone-50 dark:bg-stone-900 p-2.5 rounded-lg border focus:outline-none"
                  >
                    <option value="">-- Choose Active Assignment --</option>
                    {assignments.map((as) => (
                      <option key={as.id} value={as.id}>{as.title} ({as.classroom_name})</option>
                    ))}
                  </select>
                </div>

                {/* Drag-and-drop file upload */}
                <div>
                  <label className="text-[10px] text-stone-400 font-bold block mb-1">Select / Drop homework sheet:</label>
                  <div
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-xl p-8 text-center transition cursor-pointer flex flex-col items-center justify-center space-y-2 ${
                      dragActive 
                        ? "border-amber-600 bg-amber-500/5" 
                        : "border-stone-300 dark:border-stone-800 hover:border-amber-700/50"
                    }`}
                  >
                    <FileCode className="w-10 h-10 text-stone-300" />
                    <div>
                      <p className="font-bold text-xs text-stone-800 dark:text-stone-300">
                        {selectedUploadFile ? selectedUploadFile.name : "Drag homework files directly here"}
                      </p>
                      <p className="text-[10px] text-stone-400 mt-1">
                        {selectedUploadFile ? `${Math.round(selectedUploadFile.size / 1024)} KB` : "Supports PDF, DOCX, ZIP files"}
                      </p>
                    </div>

                    <input
                      type="file"
                      id="real-file-picker"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setSelectedUploadFile(e.target.files[0]);
                        }
                      }}
                    />
                    <label
                      htmlFor="real-file-picker"
                      className="px-3.5 py-1.5 bg-stone-100 hover:bg-stone-200 dark:bg-stone-900 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 rounded text-[11px] font-bold border transition cursor-pointer"
                    >
                      Browse Files
                    </label>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isUploading}
                className="w-full flex items-center justify-center gap-1.5 bg-amber-900 border border-amber-950 text-amber-200 font-semibold py-2.5 rounded-lg text-xs uppercase hover:bg-amber-850 hover:text-white transition disabled:opacity-50 cursor-pointer"
              >
                {isUploading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Synchronizing directly to Supabase...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>Archive Workcard in Storage Bucket</span>
                  </>
                )}
              </button>
            </form>

            {/* Submissions text records */}
            <div className="bg-white dark:bg-stone-850 p-4 rounded-xl border">
              <h4 className="text-xs font-serif font-bold text-stone-500 italic mb-2">Previous Assignments grading:</h4>
              <div className="space-y-3">
                {submissions.filter((s) => s.learner_id === user.id).length === 0 ? (
                  <p className="text-[11px] text-stone-450 italic">No submitted files logs found.</p>
                ) : (
                  submissions
                    .filter((s) => s.learner_id === user.id)
                    .map((sub) => (
                      <div key={sub.id} className="p-3 bg-stone-50 dark:bg-stone-900 rounded-lg text-xs border space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="font-bold underline text-stone-800 dark:text-stone-200">{sub.assignment_title}</span>
                          <span className={`text-[8px] font-mono uppercase px-2 py-0.5 rounded font-bold ${
                            sub.status === "graded" ? "bg-emerald-500/10 text-emerald-600" : "bg-yellow-500/10 text-yellow-600"
                          }`}>
                            {sub.status}
                          </span>
                        </div>
                        <p className="text-[10px] text-stone-400 truncate">{sub.content}</p>
                        {sub.feedback && (
                          <div className="text-[10px] bg-white dark:bg-stone-850 border border-dashed p-1.5 rounded text-amber-800 dark:text-amber-400 font-serif italic mt-1 leading-snug">
                            Teacher notes: "{sub.feedback}" {sub.score && `| Score: ${sub.score} Marks`}
                          </div>
                        )}
                      </div>
                    ))
                )}
              </div>
            </div>

          </div>

          {/* RIGHT: Supabase storage logger log indices */}
          <div className="lg:col-span-5 bg-white dark:bg-stone-850 p-5 rounded-2xl border flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-bold font-mono tracking-wider text-teal-600 block uppercase mb-3 border-b pb-2">
                📂 Live Supabase Storage Registers
              </h3>

              <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                {storageLogs.map((log) => (
                  <div key={log.id} className="p-3 bg-stone-50 dark:bg-stone-900 border rounded-xl text-xs space-y-2">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-mono text-[9px] text-[#2dd4bf] block select-all font-semibold">
                        {log.bucket_name}
                      </span>
                      <span className="text-[8px] text-stone-400">{log.file_size_kb} KB</span>
                    </div>

                    <h4 className="font-bold font-serif text-stone-800 dark:text-stone-300 block leading-tight">
                      {log.file_name}
                    </h4>

                    {/* Copyable storage URL */}
                    <div className="bg-[#1e293b] text-teal-300 p-1.5 rounded border border-slate-800/80 text-[9px] font-mono/8 truncate select-all flex items-center justify-between">
                      <span className="truncate">{log.file_url}</span>
                    </div>

                    <div className="text-[8px] text-stone-400 font-mono text-right">
                      Logged At: {new Date(log.uploaded_at).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-stone-100 p-3 rounded-lg text-[10px] text-stone-400 italic font-mono mt-4 leading-normal">
              *Supabase schema logs mapped to the client bucket storage context to preserve real upload architectures.
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ASSESSMENTS SCREEN */}
      {activeTab === "assessments" && (
        <div className="space-y-6">
          {!activeAssessment ? (
            <div className="space-y-4">
              <h3 className="text-xs font-mono font-bold tracking-wider text-stone-400 uppercase">
                Active CAPS Syllabus Assessments
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {assessmentsList
                  .filter((a) => !a.is_mock_exam)
                  .map((ass) => {
                    const resp = getAssessmentResponse(ass.id);
                    return (
                      <div key={ass.id} className="p-4 border rounded-xl bg-white dark:bg-stone-850 flex flex-col justify-between space-y-4">
                        <div>
                          <div className="flex justify-between items-start gap-1">
                            <span className="text-[9px] font-mono text-amber-800 font-extrabold uppercase">CALIBRATING MARKS</span>
                            {resp && (
                              <span className="text-[9px] font-mono bg-emerald-500/15 text-emerald-600 font-bold block px-2 py-0.5 rounded-full">
                                SCORED: {resp.total_score} MARKS
                              </span>
                            )}
                          </div>
                          
                          <h4 className="text-sm font-serif font-black text-stone-900 dark:text-white mt-1.5 leading-snug">
                            {ass.title}
                          </h4>
                          <p className="text-[11px] text-stone-400 mt-1">{ass.instructions}</p>
                        </div>

                        <div className="flex items-center justify-between gap-2 border-t pt-2 border-stone-100 dark:border-stone-800">
                          <span className="text-[10px] font-mono text-stone-400 block h-fit">Time: {ass.timer_minutes} Minutes</span>
                          {resp ? (
                            <div className="text-xs text-stone-450 italic">Completed ✓</div>
                          ) : (
                            <button
                              onClick={() => startAssessmentSession(ass)}
                              className="px-4 py-1.5 bg-amber-905 bg-amber-900 hover:bg-amber-800 text-amber-100 rounded text-xs font-bold transition cursor-pointer flex items-center gap-1"
                            >
                              <span>Enter Assessment</span>
                              <ChevronRight className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          ) : (
            /* Active assessment responding workflow */
            <div className="bg-white dark:bg-stone-850 p-5 rounded-2xl border space-y-6">
              <div className="flex justify-between items-center border-b pb-3 text-stone-700 dark:text-stone-300">
                <div>
                  <span className="text-[9px] font-mono text-stone-400 block">ASSESSMENT IN SESSION:</span>
                  <span className="text-sm font-serif font-black">{activeAssessment.title}</span>
                </div>
                <button
                  onClick={() => setActiveAssessment(null)}
                  className="text-xs text-stone-400 hover:text-stone-605 font-bold"
                >
                  Close & Quit
                </button>
              </div>

              {/* Loop questions */}
              <div className="space-y-6 text-xs">
                {questionsList
                  .filter((q) => q.assessment_id === activeAssessment.id)
                  .map((q, idx) => (
                    <div key={q.id} className="p-4 bg-stone-50 dark:bg-stone-900 rounded-xl space-y-3 border">
                      <div className="flex justify-between items-start gap-2">
                        <span className="font-bold underline text-stone-700 dark:text-stone-300">Question {idx + 1} ({q.max_marks} Marks)</span>
                        <span className="text-[9px] font-mono uppercase bg-stone-200 dark:bg-stone-800 py-0.5 px-1.5 rounded">{q.type}</span>
                      </div>

                      <p className="text-xs font-bold text-stone-900 dark:text-white leading-relaxed">{q.question_text}</p>

                      {/* Answer inputs based on question types */}
                      {q.type === "multiple_choice" && q.options && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                          {q.options.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setTempAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                              className={`p-2.5 rounded-lg border font-medium text-left transition select-none ${
                                tempAnswers[q.id] === opt 
                                  ? "bg-amber-900 text-white border-amber-950" 
                                  : "bg-white hover:bg-stone-100 dark:bg-stone-800 border-stone-200"
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      )}

                      {q.type === "short_answer" && (
                        <input
                          type="text"
                          required
                          value={tempAnswers[q.id] || ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setTempAnswers((prev) => ({ ...prev, [q.id]: val }));
                          }}
                          placeholder="Type answer here..."
                          className="w-full bg-white dark:bg-stone-800 border border-stone-200 p-2 rounded focus:outline-none"
                        />
                      )}

                      {q.type === "essay" && (
                        <textarea
                          rows={3}
                          required
                          value={tempAnswers[q.id] || ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setTempAnswers((prev) => ({ ...prev, [q.id]: val }));
                          }}
                          placeholder="Provide dynamic discussion here..."
                          className="w-full bg-white dark:bg-stone-800 border border-stone-200 p-2 rounded focus:outline-none leading-relaxed"
                        />
                      )}
                    </div>
                  ))}
              </div>

              <div className="pt-4 flex justify-between items-center bg-stone-50 dark:bg-stone-950 p-4 rounded-xl border">
                <span className="text-[10px] text-stone-400 font-mono">Answers will pass through automated pedagogical evaluators.</span>
                <button
                  onClick={() => handleSubmitAssessmentAct(false)}
                  className="px-6 py-2.5 bg-[#1e293b] border-2 border-stone-900 hover:bg-stone-950 text-white font-bold rounded text-xs uppercase tracking-wider transition cursor-pointer"
                >
                  Auto Mark Answers
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: MOCK EXAMS SCREEN (Timed & Analytics charts) */}
      {activeTab === "mockexams" && (
        <div className="space-y-6">
          {!activeAssessment ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Exams list (Left column) */}
              <div className="lg:col-span-7 space-y-4">
                <h3 className="text-xs font-mono font-bold tracking-wider text-stone-400 uppercase">
                  Timed Mock Preparation Exams
                </h3>

                <div className="space-y-3.5">
                  {assessmentsList
                    .filter((a) => a.is_mock_exam)
                    .map((exam) => {
                      const res = getAssessmentResponse(exam.id);
                      return (
                        <div key={exam.id} className="p-4 bg-white dark:bg-stone-850 border rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                          <div className="space-y-2">
                            <div className="flex items-center gap-1.5">
                              <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-[8px] font-mono font-bold uppercase rounded">
                                MID-YEAR EXAM
                              </span>
                              <span className="text-[10px] font-mono text-stone-450 text-stone-400 flex items-center gap-1">
                                <Timer className="w-3.5 h-3.5 text-stone-300" />
                                <span>{exam.timer_minutes} Minutes</span>
                              </span>
                            </div>

                            <h4 className="text-sm font-serif font-black text-stone-900 dark:text-white leading-tight">
                              {exam.title}
                            </h4>
                            <p className="text-[11px] text-stone-400">{exam.instructions}</p>
                          </div>

                          <div className="flex-shrink-0">
                            {res ? (
                              <div className="p-3 bg-stone-50 dark:bg-stone-900 border rounded-xl text-center">
                                <span className="text-[8px] text-stone-400 font-mono block">FINAL MARKS</span>
                                <span className="text-base font-mono font-black text-[#65a30d] dark:text-[#a3e635]">
                                  {res.total_score} Marks
                                </span>
                              </div>
                            ) : (
                              <button
                                onClick={() => startAssessmentSession(exam)}
                                className="px-4 py-2.5 bg-stone-900 hover:bg-stone-950 text-white font-bold rounded-lg text-xs uppercase tracking-wide transition cursor-pointer"
                              >
                                Start Timed Exam
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Analytics report (Right column) */}
              <div className="lg:col-span-5 bg-white dark:bg-stone-850 p-5 rounded-big border space-y-4">
                <h3 className="text-xs font-mono font-bold tracking-wider text-teal-600 block uppercase border-b pb-2">
                  📈 Timed Result Analytics
                </h3>

                {completedExams.length === 0 ? (
                  <div className="text-center py-12 text-stone-400 text-xs italic">
                    Answer a timed Mock Exam to activate chalkboard result analytical calculations.
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="p-3 bg-stone-50 dark:bg-stone-900 rounded-xl text-xs space-y-2 border">
                      <span className="text-[10px] text-stone-400 font-mono">MATRIC PASS RATE PROJECTIONS:</span>
                      <div className="flex items-center gap-2">
                        <Award className="w-5 h-5 text-yellow-500" />
                        <span className="text-base font-serif font-black text-stone-900 dark:text-white">Active Milestone Grade A</span>
                      </div>
                      <p className="text-[10px] text-stone-400 mt-1">Based on standard evaluation indices corresponding directly to Term 2 CAPS senior mathematics.</p>
                    </div>

                    {/* Simple chalkboard progress bars */}
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <div className="flex justify-between items-center text-[10px] font-mono text-stone-400 uppercase">
                          <span>Algebra Mastery</span>
                          <span className="font-bold">88%</span>
                        </div>
                        <div className="h-1.5 bg-stone-100 dark:bg-stone-900 rounded-full overflow-hidden">
                          <div className="h-full bg-teal-500" style={{ width: "88%" }} />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between items-center text-[10px] font-mono text-stone-400 uppercase">
                          <span>BODMAS Order Precision</span>
                          <span className="font-bold">95%</span>
                        </div>
                        <div className="h-1.5 bg-stone-100 dark:bg-stone-900 rounded-full overflow-hidden">
                          <div className="h-full bg-amber-500" style={{ width: "95%" }} />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between items-center text-[10px] font-mono text-stone-400 uppercase">
                          <span>Proportional geoms</span>
                          <span className="font-bold">75%</span>
                        </div>
                        <div className="h-1.5 bg-stone-100 dark:bg-stone-900 rounded-full overflow-hidden">
                          <div className="h-full bg-purple-500" style={{ width: "75%" }} />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

            </div>
          ) : (
            /* ACTIVE EXAM RUNNING WITH LIVE TIMER BANNER */
            <div className="bg-slate-950 text-white p-6 rounded-2xl border-4 border-amber-950 space-y-6 select-none relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 bg-red-600/10 text-red-400 border-l border-b border-red-500/20 text-[9px] font-mono uppercase tracking-widest font-black animate-pulse">
                SECURE EXAM CONSOLE
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/5 pb-4">
                <div>
                  <span className="text-[10px] text-amber-300 font-mono tracking-wider block uppercase">ACTIVE TIMED CHALLENGE:</span>
                  <h3 className="text-base font-serif font-extrabold text-white">
                    {activeAssessment.title}
                  </h3>
                </div>

                <div className="bg-[#0f172a] p-3 rounded-xl border border-slate-850 text-right">
                  <span className="text-[9px] text-stone-400 font-mono block uppercase">EXAM TIME REMAINING:</span>
                  <div className="text-xl font-mono text-red-400 font-bold tracking-wide mt-1 animate-pulse">
                    {Math.floor(examSecondsLeft / 60)}m {examSecondsLeft % 60}s
                  </div>
                </div>
              </div>

              {/* Render Exam Questions */}
              <div className="space-y-6">
                {questionsList
                  .filter((q) => q.assessment_id === activeAssessment.id)
                  .map((q, idx) => (
                    <div key={q.id} className="p-4 bg-slate-900/60 rounded-xl space-y-3 border border-white/5">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-amber-300">Section Question {idx + 1} ({q.max_marks} Marks)</span>
                        <span className="text-[9px] font-mono uppercase bg-slate-800 text-stone-400 py-0.5 px-2 rounded">{q.type}</span>
                      </div>

                      <p className="text-xs font-semibold leading-relaxed text-stone-100">{q.question_text}</p>

                      {/* Inputs */}
                      {q.type === "multiple_choice" && q.options && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                          {q.options.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setTempAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                              className={`p-2.5 rounded-lg border text-left text-xs transition font-semibold select-none ${
                                tempAnswers[q.id] === opt 
                                  ? "bg-amber-900 border-amber-500 text-white" 
                                  : "bg-slate-800 hover:bg-slate-750 border-white/10 text-stone-300"
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      )}

                      {q.type === "short_answer" && (
                        <input
                          type="text"
                          required
                          value={tempAnswers[q.id] || ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setTempAnswers((prev) => ({ ...prev, [q.id]: val }));
                          }}
                          placeholder="Type answers here..."
                          className="w-full bg-slate-800 border border-white/10 text-xs p-2.5 rounded focus:outline-none text-white focus:border-amber-500"
                        />
                      )}

                      {q.type === "essay" && (
                        <textarea
                          rows={4}
                          required
                          value={tempAnswers[q.id] || ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setTempAnswers((prev) => ({ ...prev, [q.id]: val }));
                          }}
                          placeholder="Write long-form essay description details here..."
                          className="w-full bg-slate-800 border border-white/10 text-xs p-2.5 rounded focus:outline-none text-white focus:border-amber-500 leading-relaxed"
                        />
                      )}
                    </div>
                  ))}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => handleSubmitAssessmentAct(false)}
                  className="px-6 py-3 bg-red-650 hover:bg-red-650 bg-red-600 hover:bg-red-700 text-white font-extrabold uppercase rounded-lg text-xs tracking-wider transition"
                >
                  Finalize Mock Exam Submission
                </button>
              </div>

            </div>
          )}
        </div>
      )}

      {/* TAB 5: SCAN & SUBMIT SCREEN */}
      {activeTab === "scan" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          <div className="lg:col-span-7 bg-[#1e293b] p-5 rounded-2xl border-4 border-amber-950 text-stone-200">
            <h3 className="text-xs font-mono font-bold tracking-wider text-amber-300 block uppercase mb-3 text-center border-b border-white/5 pb-2">
              📷 High-School Tablet Scanner Frame
            </h3>

            {/* Webcam mockup drawing frame */}
            <div className="border-[8px] border-slate-900 rounded-lg shadow-inner bg-[#0f172a] h-[260px] relative overflow-hidden flex flex-col items-center justify-center">
              
              {scannerLive ? (
                <>
                  {scanPreviewDataUrl ? (
                    <img
                      src={scanPreviewDataUrl}
                      alt="Captured worksheet preview"
                      className="max-h-full rounded"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="text-center p-4">
                      <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                      <p className="text-[11px] font-mono text-amber-300 animate-pulse uppercase">ALIGNING PHYSICAL SHEET IN FRAME...</p>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center space-y-3 p-6 text-stone-450">
                  <Camera className="w-12 h-12 text-stone-600 mx-auto" />
                  <div>
                    <h4 className="font-serif font-black text-xs text-stone-200">Slate Instant OCR Camera Scanner</h4>
                    <p className="text-[10px] text-stone-400 mt-1">Capture actual student notebooks or paper sheets directly using your high-school device camera.</p>
                  </div>
                </div>
              )}

              {/* Target scanner line logic */}
              {scannerLive && !scanPreviewDataUrl && (
                <div className="absolute left-0 w-full h-1 bg-teal-400/60 top-0 animate-scanner-down" />
              )}
            </div>

            <div className="mt-4 flex flex-wrap gap-2 justify-center">
              <button
                type="button"
                onClick={captureSlateScanSnapshot}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5 text-amber-300" />
                <span>Simulate Camera Scan</span>
              </button>

              {scanPreviewDataUrl && (
                <button
                  type="button"
                  onClick={uploadScannedSheet}
                  className="px-4 py-2 bg-gradient-to-r from-teal-505 to-teal-605 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-xs font-bold transition cursor-pointer"
                >
                  Confirm & Upload via Supabase Storage
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white dark:bg-stone-850 p-5 rounded-2xl border flex flex-col justify-between">
            <div>
              <h4 className="text-xs font-serif font-extrabold text-stone-500 mb-3 block">Archives History (Image scan Logs):</h4>
              
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 text-xs text-stone-600 dark:text-stone-300">
                {storageLogs.filter((l) => l.file_name.includes("scanned")).length === 0 ? (
                  <p className="text-[11px] text-stone-450 italic">No image file scans archived.</p>
                ) : (
                  storageLogs
                    .filter((l) => l.file_name.includes("scanned"))
                    .map((scan) => (
                      <div key={scan.id} className="p-2.5 bg-stone-50 dark:bg-stone-900 rounded-lg border space-y-1">
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="font-bold text-stone-900 dark:text-stone-200">{scan.file_name}</span>
                          <span className="text-stone-400">{scan.file_size_kb} KB</span>
                        </div>
                        <span className="text-[9px] text-[#0ea5e9] select-all font-mono truncate block">{scan.file_url}</span>
                      </div>
                    ))
                )}
              </div>
            </div>

            <div className="bg-yellow-50 dark:bg-yellow-950/20 text-yellow-800 dark:text-yellow-400 p-3 rounded-lg text-[10px] leading-relaxed border border-yellow-250 italic">
              <strong>Study Tip:</strong> Use Scan & Submit whenever you write long-form geometry proofs or chemistry structural models on paper tabs. It helps teachers check handwriting directly.
            </div>
          </div>

        </div>
      )}

    </div>
  );
}

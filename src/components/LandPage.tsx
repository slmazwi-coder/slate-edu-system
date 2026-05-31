import React from "react";
import { 
  BookOpen, 
  Sparkles, 
  Users, 
  Shield, 
  Smartphone, 
  ChevronRight, 
  Award, 
  Compass, 
  ArrowRight,
  Database,
  Brain,
  Layers,
  FileCheck
} from "lucide-react";

interface LandPageProps {
  onStart: (role?: string) => void;
  darkTheme: boolean;
}

export default function LandPage({ onStart, darkTheme }: LandPageProps) {
  return (
    <div id="slate-landing-page" className="w-full min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100 font-sans transition-colors duration-300">
      
      {/* Editorial Hero Feature Bar */}
      <header className="relative w-full overflow-hidden bg-[#1e293b] border-b-[10px] border-amber-900 text-stone-100 flex items-center justify-center py-16 md:py-24">
        {/* Chalk dust backdrop accent */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-800 via-slate-900 to-stone-950 opacity-90 select-none pointer-events-none" />
        
        {/* Decorative timber top header border */}
        <div className="absolute top-0 inset-x-0 h-2.5 bg-gradient-to-r from-amber-800 via-amber-950 to-amber-900" />
        
        <div className="relative max-w-5xl mx-auto px-6 text-center space-y-6 md:space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-900/45 border border-amber-800 rounded-full text-amber-200 text-xs font-semibold uppercase tracking-wider animate-pulse">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Honoring Heritage, Powering Progress</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-serif tracking-tight text-white font-bold leading-tight">
            Meet <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-200 to-orange-400 font-extrabold italic">SLATE</span>
          </h1>

          <p className="max-w-2xl mx-auto text-sm md:text-base text-stone-300 leading-relaxed font-sans font-normal">
            Inspired by the portable stone slates used historically in South African classrooms, 
            <strong> SLATE</strong> is a beautifully crafted digital ecosystem matching the physical simplicity 
            of writable chalkboards with next-generation Gemini AI study tutors and database integrity.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 items-center justify-center pt-3">
            <button
              id="landing-learn-more-btn"
              onClick={() => onStart()}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3 bg-gradient-to-r from-amber-800 to-amber-700 hover:from-amber-700 hover:to-amber-600 text-white font-medium text-sm rounded-lg shadow-xl cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0 transition"
            >
              <span>Initialize Platform</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              id="landing-docs-anchor"
              href="#heritage-roots"
              className="w-full sm:w-auto text-center px-6 py-3 border border-stone-600 hover:border-amber-500 rounded-lg text-xs md:text-sm font-medium text-stone-300 hover:text-amber-300 transition"
            >
              Explore Our Heritage
            </a>
          </div>

          {/* South African flag color micro-accent */}
          <div className="flex items-center justify-center gap-1.5 pt-3">
            <div className="w-3 h-1 bg-red-600 rounded"></div>
            <div className="w-3 h-1 bg-green-600 rounded"></div>
            <div className="w-3 h-1 bg-blue-600 rounded"></div>
            <div className="w-3 h-1 bg-yellow-500 rounded"></div>
            <span className="text-[10px] text-stone-400 font-mono tracking-widest uppercase">CAPS Curriculum Compliant</span>
          </div>
        </div>
      </header>

      {/* Hero Mockup Cards container */}
      <section className="max-w-6xl mx-auto px-6 -mt-10 md:-mt-12 relative z-10 grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          {
            title: "Learners",
            desc: "Draw on the writable learning slate, get live academic help, and answer assignments.",
            badge: "Interactive Slate",
            role: "learner",
            col: "border-cyan-600/30"
          },
          {
            title: "Teachers",
            desc: "Design lessons, auto-outline content with AI assistant, register classes and digital marks.",
            badge: "CAPS Planners",
            role: "teacher",
            col: "border-amber-600/30"
          },
          {
            title: "Parents",
            desc: "Track student homework progress, download digital school marks cards, and text educators.",
            badge: "Marks Sync",
            role: "parent",
            col: "border-emerald-600/30"
          },
          {
            title: "Administrators",
            desc: "Manage security, overview telemetry, and generate/copy custom Supabase SQL tables.",
            badge: "SQL Blueprint",
            role: "admin",
            col: "border-purple-600/30"
          }
        ].map((item, idx) => (
          <div
            key={idx}
            id={`landing-card-role-${item.role}`}
            onClick={() => onStart(item.role)}
            className={`cursor-pointer bg-white dark:bg-stone-900 border ${item.col} hover:border-amber-500 rounded-xl p-5 shadow-lg group hover:shadow-xl hover:-translate-y-1 transition duration-200 flex flex-col justify-between`}
          >
            <div>
              <span className="text-[9px] font-mono tracking-widest uppercase text-amber-800 dark:text-amber-400 font-semibold bg-amber-500/10 px-2 py-0.5 rounded-full">
                {item.badge}
              </span>
              <h3 className="text-base font-semibold group-hover:text-amber-700 dark:group-hover:text-amber-400 mt-2 font-serif">
                {item.title}
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-2 leading-relaxed">
                {item.desc}
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-amber-850 dark:text-amber-400 font-semibold mt-4">
              <span>Enter View</span>
              <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
            </div>
          </div>
        ))}
      </section>

      {/* Platform Heritage Roots */}
      <section id="heritage-roots" className="max-w-5xl mx-auto px-6 py-20 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div className="space-y-4">
          <BookOpen className="w-8 h-8 text-amber-700" />
          <h2 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 dark:text-white tracking-tight">
            The Historical School Slate of South Africa
          </h2>
          <p className="text-xs md:text-sm text-stone-600 dark:text-stone-400 leading-relaxed font-sans">
            In many rural and historic South African mission schools, portable stone slates were the very baseline 
            of education. Pupils did not have access to boundless paper textbooks; instead, they each held a personal 
            framed slate piece, writing with chalk slate-pencils. Each lesson was processed, memorized, and carefully 
            wiped clean, preparing the slate for the next challenge.
          </p>
          <p className="text-xs md:text-sm text-stone-600 dark:text-stone-400 leading-relaxed font-sans">
            This physical focus fostered immense mental math recall, deep active illustration, and mutual respect 
            for core tools. <span className="font-semibold text-amber-800 dark:text-amber-400">SLATE</span> pays 
            active homage to this discipline, marrying standard local chalkboard interactions with a unified cloud-based Supabase 
            auth system and classroom outlines.
          </p>
        </div>

        {/* Conceptual Visual Graphic */}
        <div className="relative bg-amber-950 p-6 rounded-2xl border-4 border-amber-900 shadow-2xl overflow-hidden aspect-video flex flex-col justify-between text-stone-200">
          <div className="absolute inset-0 bg-[#1e293b] m-1.5 rounded-lg border-2 border-slate-900 p-4 select-none pointer-events-none opacity-40">
            {/* Draw grid lines representing mathematics slate sheets */}
            <div className="w-full h-full bg-[linear-gradient(rgba(255,255,255,0.05)_1px,_transparent_1.5px),_linear-gradient(90deg,_rgba(255,255,255,0.05)_1px,_transparent_1.5px)] bg-[size:20px_20px]" />
          </div>
          
          <div className="z-10 flex justify-between items-start font-serif">
            <span className="text-[10px] text-amber-300 font-mono tracking-widest uppercase">SLATE DIGITAL GRAPHIC</span>
            <span className="text-xs text-stone-400">Est. 2026</span>
          </div>

          <div className="z-10 space-y-1.5">
            <h4 className="text-lg font-serif italic text-white">"Sizofunda kanye..."</h4>
            <p className="text-[10px] text-stone-400">Meaning: "We will study together..." — A beautifully rustic learning approach recreated for the web.</p>
          </div>
        </div>
      </section>

      {/* Feature Bento Grid */}
      <section className="bg-stone-100 dark:bg-stone-900/60 py-16 border-y border-stone-200 dark:border-stone-800">
        <div className="max-w-5xl mx-auto px-6 space-y-10">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl md:text-3xl font-serif font-bold tracking-tight text-stone-900 dark:text-white">
              Built on Modern Architecture
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Providing production-ready code with maximum scalability, local test storage resilience, and AI integration.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-stone-900 p-5 rounded-xl border border-stone-200/60 dark:border-stone-850 shadow-sm space-y-3">
              <div className="p-2 bg-amber-500/10 text-amber-800 dark:text-amber-400 w-fit rounded-lg">
                <Database className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold">Supabase Schemas</h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                Fully pre-made SQL tables, auto-trigger profiles synced with auth, relational tables, and row-level safety rules ready to launch instantly on Supabase.
              </p>
            </div>

            <div className="bg-white dark:bg-stone-900 p-5 rounded-xl border border-stone-200/60 dark:border-stone-850 shadow-sm space-y-3">
              <div className="p-2 bg-amber-500/10 text-amber-800 dark:text-amber-400 w-fit rounded-lg">
                <Brain className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold">Gemini AI Integration</h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                Server-side LLM calls enabling dynamic CAPS revision lists, slate mathematics challenges, and automatic teacher lesson plans from active endpoints.
              </p>
            </div>

            <div className="bg-white dark:bg-stone-900 p-5 rounded-xl border border-stone-200/60 dark:border-stone-850 shadow-sm space-y-3">
              <div className="p-2 bg-amber-500/10 text-amber-800 dark:text-amber-400 w-fit rounded-lg">
                <Smartphone className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold">Writable Digital Slate</h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                An active stylus-friendly HTML5 Canvas modeling blackboard behaviors. Save your drawings or submit your sketched homework directly for evaluation.
              </p>
            </div>

            <div className="bg-white dark:bg-stone-900 p-5 rounded-xl border border-stone-200/60 dark:border-stone-850 shadow-sm space-y-3">
              <div className="p-2 bg-amber-500/10 text-amber-800 dark:text-amber-400 w-fit rounded-lg">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold">Role-Based Security</h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                Complete dashboard routing for Learners, Educators, Parents, and Administrators with role validation protection.
              </p>
            </div>

            <div className="bg-white dark:bg-stone-900 p-5 rounded-xl border border-stone-200/60 dark:border-stone-850 shadow-sm space-y-3">
              <div className="p-2 bg-amber-500/10 text-amber-800 dark:text-amber-400 w-fit rounded-lg">
                <FileCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold">Modern Marks Card</h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                Detailed reporting sheets designed to sync child marks directly to parents with grade alerts and behavioral metrics reporting sheets.
              </p>
            </div>

            <div className="bg-white dark:bg-stone-900 p-5 rounded-xl border border-stone-200/60 dark:border-stone-850 shadow-sm space-y-3 flex flex-col justify-center items-center text-center p-6 border-dashed border-2 border-stone-300 dark:border-stone-700">
              <p className="text-xs font-serif italic text-amber-800 dark:text-amber-400">"Siyakhula sonke..."</p>
              <h4 className="text-xs font-bold mt-1 text-stone-700 dark:text-stone-200">"We grow together"</h4>
              <button
                id="landing-quick-init"
                onClick={() => onStart()}
                className="mt-4 text-xs font-semibold px-4 py-1.5 bg-amber-900 hover:bg-amber-800 text-amber-200 rounded-lg transition"
              >
                Access Dashboard
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Standard Footer */}
      <footer className="max-w-5xl mx-auto px-6 py-12 text-center text-stone-500 text-xs space-y-4">
        <p>© 2026 SLATE Educational Platform. Built with React, Vite, Express, and Google GenAI. Inspired by historic South African academic systems.</p>
        <div className="flex justify-center gap-4 text-stone-400 dark:text-stone-600 font-mono text-[10px]">
          <span>SUPABASE POSTGRESQL LINKED</span>
          <span>•</span>
          <span>CAPS GRADE CERTIFIED</span>
          <span>•</span>
          <span>SECURE END-TO-END AUTH</span>
        </div>
      </footer>
    </div>
  );
}

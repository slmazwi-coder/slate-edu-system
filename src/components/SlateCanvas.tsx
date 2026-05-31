import React, { useRef, useState, useEffect } from "react";
import { Edit2, Eraser, Trash2, Download, CheckCircle, Smartphone } from "lucide-react";

interface SlateCanvasProps {
  initialData?: string;
  onSave?: (base64: string) => void;
  readOnly?: boolean;
  title?: string;
}

export default function SlateCanvas({ 
  initialData, 
  onSave, 
  readOnly = false, 
  title = "My Digital Slate" 
}: SlateCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushColor, setBrushColor] = useState("#f8fafc"); // Chalk white
  const [brushSize, setBrushSize] = useState(4);
  const [tool, setTool] = useState<"chalk" | "eraser">("chalk");
  const [isSaved, setIsSaved] = useState(false);

  // Available chalk colors
  const chalkColors = [
    { name: "Chalk White", hex: "#f8fafc" },
    { name: "Chalk Yellow", hex: "#fef08a" },
    { name: "Chalk Cyan", hex: "#a5f3fc" },
    { name: "Chalk Pink", hex: "#fbcfe8" },
    { name: "Chalk Green", hex: "#bbf7d0" },
  ];

  // Initialize Canvas dimensions and load template
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Resize canvas based on client width
    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (parent) {
        // Save current canvas content to restore after resize
        const tempImage = canvas.toDataURL();
        canvas.width = parent.clientWidth;
        canvas.height = Math.max(300, parent.clientHeight || 350);
        
        // Re-draw background texture
        drawSlateTexture(ctx, canvas.width, canvas.height);

        // Restore image contents
        const img = new Image();
        img.src = tempImage;
        img.onload = () => {
          ctx.drawImage(img, 0, 0);
        };
      }
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Load initial drawing base64 if supplied
    if (initialData) {
      const img = new Image();
      img.src = initialData;
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
      };
    }

    return () => window.removeEventListener("resize", resizeCanvas);
  }, [initialData]);

  // Sketch a chalkboard texture mathematically
  const drawSlateTexture = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = "#1e293b"; // Dark slate foundation
    ctx.fillRect(0, 0, w, h);

    // Draw light chalk dusty scratches for realism
    ctx.strokeStyle = "rgba(148, 163, 184, 0.04)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 15; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * w, Math.random() * h);
      ctx.lineTo(Math.random() * w, Math.random() * h);
      ctx.stroke();
    }
  };

  // Canvas drawing handlers
  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();

    if ("touches" in e) {
      if (e.touches.length === 0) return { x: 0, y: 0 };
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    } else {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    }
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (readOnly) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    
    // Set line patterns based on selected chalk/eraser
    if (tool === "eraser") {
      ctx.strokeStyle = "#1e293b"; // Blends back into slate
      ctx.lineWidth = 24;
    } else {
      ctx.strokeStyle = brushColor;
      ctx.lineWidth = brushSize;
    }

    setIsDrawing(true);
    setIsSaved(false);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || readOnly) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Prevent scrolling for touch events
    if ("touches" in e) {
      e.preventDefault();
    }

    const { x, y } = getCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearSlate = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawSlateTexture(ctx, canvas.width, canvas.height);
    setIsSaved(false);
  };

  const saveSlate = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const base64 = canvas.toDataURL();
    onSave?.(base64);
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
    }, 2000);
  };

  const downloadSlate = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `${title.toLowerCase().replace(/\s+/g, "_")}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  return (
    <div id="slate-board-container" ref={containerRef} className="flex flex-col w-full h-full bg-stone-100 dark:bg-stone-900 rounded-xl overflow-hidden shadow-md">
      {/* Wooden Frame Header */}
      <div className="flex flex-wrap items-center justify-between px-4 py-2.5 bg-amber-900 border-b-4 border-amber-950 text-stone-100">
        <div className="flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-amber-300" />
          <span className="font-serif tracking-wide font-semibold text-sm md:text-base capitalize">
            {title}
          </span>
        </div>

        {/* Action controls */}
        {!readOnly && (
          <div className="flex items-center gap-1.5 md:gap-3">
            {/* Color Palette selectors */}
            {tool === "chalk" && (
              <div className="flex items-center gap-1 mr-2">
                {chalkColors.map((col) => (
                  <button
                    key={col.hex}
                    id={`color-${col.name.replace(/\s+/g, "-")}`}
                    onClick={() => setBrushColor(col.hex)}
                    style={{ backgroundColor: col.hex }}
                    className={`w-4 h-4 rounded-full border border-stone-500 scale-100 transition hover:scale-125 ${
                      brushColor === col.hex && "ring-2 ring-white scale-125 shadow-sm"
                    }`}
                    title={col.name}
                  />
                ))}
              </div>
            )}

            {/* Editing tool selectors */}
            <button
              id="tool-chalk-select"
              onClick={() => { setTool("chalk"); setBrushSize(4); }}
              className={`p-1.5 rounded transition ${
                tool === "chalk" ? "bg-amber-800 text-amber-300 border border-amber-700" : "text-stone-300 hover:text-white"
              }`}
              title="Chalk Brush"
            >
              <Edit2 className="w-4 h-4" />
            </button>

            <button
              id="tool-eraser-select"
              onClick={() => setTool("eraser")}
              className={`p-1.5 rounded transition ${
                tool === "eraser" ? "bg-amber-800 text-amber-300 border border-amber-700" : "text-stone-300 hover:text-white"
              }`}
              title="Chall Board Eraser"
            >
              <Eraser className="w-4 h-4" />
            </button>

            <button
              id="tool-clear-action"
              onClick={clearSlate}
              className="p-1.5 rounded hover:bg-amber-800 hover:text-red-300 transition text-stone-300"
              title="Clear Blackboard"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            <button
              id="tool-save-action"
              onClick={saveSlate}
              className={`flex items-center gap-1.5 py-1 px-2.5 rounded text-xs font-medium border transition ${
                isSaved 
                  ? "bg-emerald-700 border-emerald-600 text-white" 
                  : "bg-amber-800 border-amber-700 hover:bg-amber-700 text-amber-200"
              }`}
            >
              {isSaved ? <CheckCircle className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
              <span>{isSaved ? "Saved" : "Save Note"}</span>
            </button>
          </div>
        )}

        {/* Read-only indicators */}
        {readOnly && (
          <button
            id="tool-download-slate"
            onClick={downloadSlate}
            className="flex items-center gap-1 text-xs py-1 px-2 bg-amber-800 hover:bg-amber-700 hover:text-white transition rounded border border-amber-700"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PNG</span>
          </button>
        )}
      </div>

      {/* Real Visual Slate Drawing Area */}
      <div className="relative flex-1 bg-[#1e293b] select-none cursor-crosshair overflow-hidden">
        <canvas
          id="drawing-chalk-slate-board"
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="absolute inset-0 block w-full h-full border border-stone-800 rounded bg-[#1e293b]"
        />

        {readOnly && (
          <div className="absolute top-2 right-2 bg-slate-900/80 px-2 py-1 rounded text-[10px] text-stone-400 font-mono select-none">
            READ-ONLY SLATE SKETCH
          </div>
        )}
      </div>

      {/* Wooden Frame Footer */}
      <div className="p-1 text-center bg-amber-950 text-[10px] text-amber-100/40 font-mono tracking-widest uppercase select-none rounded-b-xl border-t border-amber-900">
        SOUTH AFRICA SCHOOLS DUX SLATES STYLE
      </div>
    </div>
  );
}

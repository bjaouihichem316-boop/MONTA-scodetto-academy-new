import React, { useRef, useState, useEffect, useCallback } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import {
  Download, Eraser, PenTool, MousePointer2, Save, FolderOpen,
  Trash2, X, PlusCircle, ChevronDown, Undo2
} from 'lucide-react';
import { cn } from '../lib/utils';
import { PlayerProfile, calculateOvr } from '../types';

// ─── Types ───────────────────────────────────────────────────────────────────

interface Point { x: number; y: number; }

interface Arrow {
  id: string;
  start: Point;
  end: Point;
  color: string;
}

interface PitchPlayer {
  id: string;
  name: string;
  position?: string;
  imageUrl?: string;
  color?: string;
  x: number;
  y: number;
}

interface TacticalPlan {
  id: string;
  name: string;
  date: string;
  players: PitchPlayer[];
  ball: Point;
  arrows: Arrow[];
  notes: string;
  formation?: string;
}

interface TacticalBoardProps {
  availablePlayers?: PlayerProfile[];
}

// ── Virtual canvas resolution (الفضاء المنطقي الثابت للإحداثيات) ─────────────
const VIRTUAL_W = 700;
const VIRTUAL_H = 480;

// ─── Arrow Colors Palette ─────────────────────────────────────────────────────
const ARROW_COLORS = [
  { label: 'أصفر', value: '#ffe066' },
  { label: 'أبيض', value: '#ffffff' },
  { label: 'أحمر', value: '#ff4444' },
  { label: 'أزرق فاتح', value: '#38bdf8' },
  { label: 'أخضر', value: '#4ade80' },
  { label: 'برتقالي', value: '#fb923c' },
];

// ─── Formation Presets ────────────────────────────────────────────────────────
// الإحداثيات نسبية: x: 0-700, y: 0-480 (المرمى على اليسار)
const FORMATIONS: Record<string, { label: string; positions: { x: number; y: number; pos: string }[] }> = {
  '4-3-3': {
    label: '4-3-3',
    positions: [
      { x: 60,  y: 240, pos: 'GK' },
      { x: 170, y: 80,  pos: 'LB' },
      { x: 170, y: 190, pos: 'CB' },
      { x: 170, y: 290, pos: 'CB' },
      { x: 170, y: 400, pos: 'RB' },
      { x: 310, y: 140, pos: 'CM' },
      { x: 310, y: 240, pos: 'CM' },
      { x: 310, y: 340, pos: 'CM' },
      { x: 460, y: 80,  pos: 'LW' },
      { x: 460, y: 240, pos: 'ST' },
      { x: 460, y: 400, pos: 'RW' },
    ]
  },
  '4-4-2': {
    label: '4-4-2',
    positions: [
      { x: 60,  y: 240, pos: 'GK' },
      { x: 170, y: 80,  pos: 'LB' },
      { x: 170, y: 190, pos: 'CB' },
      { x: 170, y: 290, pos: 'CB' },
      { x: 170, y: 400, pos: 'RB' },
      { x: 320, y: 80,  pos: 'LM' },
      { x: 320, y: 190, pos: 'CM' },
      { x: 320, y: 290, pos: 'CM' },
      { x: 320, y: 400, pos: 'RM' },
      { x: 480, y: 175, pos: 'ST' },
      { x: 480, y: 305, pos: 'ST' },
    ]
  },
  '3-5-2': {
    label: '3-5-2',
    positions: [
      { x: 60,  y: 240, pos: 'GK' },
      { x: 170, y: 140, pos: 'CB' },
      { x: 170, y: 240, pos: 'CB' },
      { x: 170, y: 340, pos: 'CB' },
      { x: 310, y: 60,  pos: 'LWB' },
      { x: 310, y: 165, pos: 'CM' },
      { x: 310, y: 240, pos: 'CDM' },
      { x: 310, y: 315, pos: 'CM' },
      { x: 310, y: 420, pos: 'RWB' },
      { x: 470, y: 175, pos: 'ST' },
      { x: 470, y: 305, pos: 'ST' },
    ]
  },
  '4-2-3-1': {
    label: '4-2-3-1',
    positions: [
      { x: 60,  y: 240, pos: 'GK' },
      { x: 160, y: 80,  pos: 'LB' },
      { x: 160, y: 190, pos: 'CB' },
      { x: 160, y: 290, pos: 'CB' },
      { x: 160, y: 400, pos: 'RB' },
      { x: 280, y: 190, pos: 'CDM' },
      { x: 280, y: 290, pos: 'CDM' },
      { x: 400, y: 80,  pos: 'LW' },
      { x: 400, y: 240, pos: 'CAM' },
      { x: 400, y: 400, pos: 'RW' },
      { x: 510, y: 240, pos: 'ST' },
    ]
  },
};

// ─── Save Plan Modal ──────────────────────────────────────────────────────────
function SavePlanModal({ onSave, onClose }: { onSave: (name: string) => void; onClose: () => void }) {
  const [name, setName] = useState(`خطة ${new Date().toLocaleDateString('ar-EG')}`);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" dir="rtl">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-slate-900 border border-slate-700 rounded-2xl p-6 shadow-2xl flex flex-col gap-4">
        <h3 className="text-xl font-black text-white flex items-center gap-2">
          <Save className="w-5 h-5 text-emerald-400" /> حفظ الخطة التكتيكية
        </h3>
        <input
          autoFocus
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && name.trim()) onSave(name.trim()); if (e.key === 'Escape') onClose(); }}
          className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 font-bold"
          placeholder="أدخل اسماً للخطة..."
        />
        <div className="flex gap-3 justify-end">
          <button onClick={onClose} className="px-4 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors font-bold">إلغاء</button>
          <button
            onClick={() => { if (name.trim()) onSave(name.trim()); }}
            className="px-6 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-black transition-colors"
          >
            حفظ
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function TacticalBoard({ availablePlayers = [] }: TacticalBoardProps) {
  const pitchRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const exportRef = useRef<HTMLDivElement>(null);

  const [pitchImageData, setPitchImageData] = useState<string | null>(null);
  const [isDrawingMode, setIsDrawingMode] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [selectedArrowColor, setSelectedArrowColor] = useState('#ffe066');
  const [showColorPicker, setShowColorPicker] = useState(false);

  const [arrows, setArrows] = useState<Arrow[]>([]);
  const [arrowHistory, setArrowHistory] = useState<Arrow[][]>([]); // للـ Undo
  const [currentArrow, setCurrentArrow] = useState<Arrow | null>(null);
  const [notes, setNotes] = useState('');

  const [pitchPlayers, setPitchPlayers] = useState<PitchPlayer[]>([]);
  const [ball, setBall] = useState<Point>({ x: 350, y: 235 });

  const [draggingId, setDraggingId] = useState<string | null>(null);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const dragInitialItemPos = useRef({ x: 0, y: 0 });
  const isDrawingRef = useRef(false);

  const [savedPlans, setSavedPlans] = useState<TacticalPlan[]>([]);
  const [showSavedPlansModal, setShowSavedPlansModal] = useState(false);
  const [showSavePlanModal, setShowSavePlanModal] = useState(false);
  const [showFormationMenu, setShowFormationMenu] = useState(false);

  // Toast notification state
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const showToast = useCallback((msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  // ── Load saved plans ──────────────────────────────────────────────────────
  useEffect(() => {
    const loaded = localStorage.getItem('tactical_plans_v3');
    if (loaded) {
      try { setSavedPlans(JSON.parse(loaded)); } catch (e) {}
    }
  }, []);

  // ── ResizeObserver: مزامنة أبعاد Canvas مع الحجم الفيزيائي الحقيقي ─────────
  // الإحداثيات تُخزَّن في الفضاء الافتراضي VIRTUAL_W×VIRTUAL_H دائماً.
  // الـ Canvas يُكبَّر/يُصغَّر CSS فقط، لكن bitmap resolution تظل ثابتة
  // لضمان الحدة على شاشات Retina وعدم التمطط.
  useEffect(() => {
    const canvas = canvasRef.current;
    const pitch  = pitchRef.current;
    if (!canvas || !pitch) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        // نُثبِّت الـ bitmap على الـ Virtual Resolution مضروباً بـ devicePixelRatio
        // للحفاظ على الحدة (Retina) بينما الـ CSS width/height = 100%
        const dpr = window.devicePixelRatio || 1;
        canvas.width  = VIRTUAL_W * dpr;
        canvas.height = VIRTUAL_H * dpr;
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.scale(dpr, dpr);
      }
    });

    observer.observe(pitch);
    return () => observer.disconnect();
  }, []);

  // ── Canvas re-draw ────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // احتساب نسبة التحجيم الفعلية
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    arrows.forEach(a => drawArrow(ctx, a));
    if (currentArrow) drawArrow(ctx, currentArrow);
  }, [arrows, currentArrow]);

  const drawArrow = (ctx: CanvasRenderingContext2D, arrow: Arrow) => {
    const dx = arrow.end.x - arrow.start.x;
    const dy = arrow.end.y - arrow.start.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 10) return;

    const angle = Math.atan2(dy, dx);
    const headLength = 18;

    ctx.strokeStyle = arrow.color;
    ctx.fillStyle = arrow.color;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // رسم الخط
    ctx.beginPath();
    ctx.moveTo(arrow.start.x, arrow.start.y);
    ctx.lineTo(arrow.end.x - Math.cos(angle) * headLength * 0.5, arrow.end.y - Math.sin(angle) * headLength * 0.5);
    ctx.stroke();

    // رسم رأس السهم المملوء (Filled Arrowhead)
    ctx.beginPath();
    ctx.moveTo(arrow.end.x, arrow.end.y);
    ctx.lineTo(
      arrow.end.x - headLength * Math.cos(angle - Math.PI / 6),
      arrow.end.y - headLength * Math.sin(angle - Math.PI / 6)
    );
    ctx.lineTo(
      arrow.end.x - headLength * Math.cos(angle + Math.PI / 6),
      arrow.end.y - headLength * Math.sin(angle + Math.PI / 6)
    );
    ctx.closePath();
    ctx.fill();
  };

  // ── Canvas coordinates helper ─────────────────────────────────────────────
  // يُحوِّل إحداثيات الحدث الفيزيائية إلى الفضاء الافتراضي VIRTUAL_W×VIRTUAL_H
  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width)  * VIRTUAL_W,
      y: ((e.clientY - rect.top)  / rect.height) * VIRTUAL_H,
    };
  };

  // ── Pitch coordinate helper (للـ Drag — يُحوِّل px فيزيائي → virtual) ──────
  const physicalToVirtual = (px: number, py: number): Point => {
    const pitch = pitchRef.current;
    if (!pitch) return { x: px, y: py };
    const rect = pitch.getBoundingClientRect();
    return {
      x: (px / rect.width)  * VIRTUAL_W,
      y: (py / rect.height) * VIRTUAL_H,
    };
  };

  // ── Arrow drawing handlers ────────────────────────────────────────────────
  const startDrawingArrow = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingMode) return;
    const pt = getCanvasPoint(e);
    isDrawingRef.current = true;
    setCurrentArrow({ id: Date.now().toString(), start: pt, end: pt, color: selectedArrowColor });
    e.currentTarget.setPointerCapture(e.pointerId);
    e.stopPropagation();
  };

  const updateDrawingArrow = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingMode || !isDrawingRef.current || !currentArrow) return;
    const pt = getCanvasPoint(e);
    setCurrentArrow(prev => prev ? { ...prev, end: pt } : null);
    e.stopPropagation();
  };

  const finishDrawingArrow = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingMode || !isDrawingRef.current || !currentArrow) return;
    isDrawingRef.current = false;
    const dx = currentArrow.end.x - currentArrow.start.x;
    const dy = currentArrow.end.y - currentArrow.start.y;
    if (Math.hypot(dx, dy) > 15) {
      setArrowHistory(prev => [...prev, arrows]);
      setArrows(prev => [...prev, currentArrow]);
    }
    setCurrentArrow(null);
    e.currentTarget.releasePointerCapture(e.pointerId);
    e.stopPropagation();
  };

  const handleUndo = () => {
    if (arrowHistory.length === 0) return;
    const prev = arrowHistory[arrowHistory.length - 1];
    setArrows(prev);
    setArrowHistory(h => h.slice(0, -1));
  };

  // ── Drag handlers (على حاوية الملعب كاملة) ────────────────────────────────
  const onPitchPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingId || isDrawingMode) return;
    const { dx, dy } = getDragDelta(e.clientX, e.clientY);

    const newX = Math.max(20, Math.min(VIRTUAL_W - 20, dragInitialItemPos.current.x + dx));
    const newY = Math.max(20, Math.min(VIRTUAL_H - 20, dragInitialItemPos.current.y + dy));

    if (draggingId === 'ball') {
      setBall({ x: newX, y: newY });
    } else {
      setPitchPlayers(prev => prev.map(p => p.id === draggingId ? { ...p, x: newX, y: newY } : p));
    }
  };

  const onPitchPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingId) {
      if (pitchRef.current) {
        try {
          pitchRef.current.releasePointerCapture(e.pointerId);
        } catch (err) {}
      }
      setDraggingId(null);
    }
  };

  const onDragStart = (e: React.PointerEvent, id: string, initialX: number, initialY: number) => {
    if (isDrawingMode) return;
    e.stopPropagation();
    if (pitchRef.current) {
      pitchRef.current.setPointerCapture(e.pointerId);
    }
    setDraggingId(id);
    dragStartPos.current = { x: e.clientX, y: e.clientY };
    dragInitialItemPos.current = { x: initialX, y: initialY };
  };

  // ── تحويل دلتا الحركة الفيزيائية إلى الفضاء الافتراضي ────────────────────
  const getDragDelta = (clientX: number, clientY: number): { dx: number; dy: number } => {
    const pitch = pitchRef.current;
    if (!pitch) return { dx: clientX - dragStartPos.current.x, dy: clientY - dragStartPos.current.y };
    const rect = pitch.getBoundingClientRect();
    const scaleX = VIRTUAL_W / rect.width;
    const scaleY = VIRTUAL_H / rect.height;
    return {
      dx: (clientX - dragStartPos.current.x) * scaleX,
      dy: (clientY - dragStartPos.current.y) * scaleY,
    };
  };

  // ── Formation presets ─────────────────────────────────────────────────────
  const applyFormation = (key: string) => {
    const formation = FORMATIONS[key];
    if (!formation) return;
    const newPlayers: PitchPlayer[] = formation.positions.map((pos, i) => ({
      id: `formation-${key}-${i}-${Date.now()}`,
      name: pos.pos,
      color: 'blue',
      x: pos.x,
      y: pos.y,
    }));
    setPitchPlayers(newPlayers);
    setBall({ x: 350, y: 235 });
    setArrows([]);
    setArrowHistory([]);
    setShowFormationMenu(false);
    showToast(`تم تطبيق تشكيل ${formation.label} ✓`);
  };

  // ── Plan management ───────────────────────────────────────────────────────
  const handleSavePlan = (name: string) => {
    const newPlan: TacticalPlan = {
      id: Date.now().toString(),
      name,
      date: new Date().toLocaleDateString('ar-EG'),
      players: pitchPlayers,
      ball,
      arrows,
      notes,
    };
    const updated = [newPlan, ...savedPlans];
    setSavedPlans(updated);
    localStorage.setItem('tactical_plans_v3', JSON.stringify(updated));
    setShowSavePlanModal(false);
    showToast(`تم حفظ الخطة "${name}" ✓`);
  };

  const handleLoadPlan = (plan: TacticalPlan) => {
    setPitchPlayers(plan.players || []);
    setBall(plan.ball || { x: 350, y: 235 });
    setArrows(plan.arrows || []);
    setArrowHistory([]);
    setNotes(plan.notes || '');
    setShowSavedPlansModal(false);
    showToast(`تم تحميل "${plan.name}" ✓`);
  };

  const handleDeletePlan = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedPlans.filter(p => p.id !== id);
    setSavedPlans(updated);
    localStorage.setItem('tactical_plans_v3', JSON.stringify(updated));
    showToast('تم حذف الخطة', 'error');
  };

  // ── Add players to pitch ──────────────────────────────────────────────────
  const handleAddPlayer = (player: PlayerProfile) => {
    setPitchPlayers(prev => [...prev, {
      id: `player-${player.id}-${Date.now()}`,
      name: player.name,
      position: player.position,
      imageUrl: player.imageUrl,
      x: 350 + (Math.random() - 0.5) * 80,
      y: 235 + (Math.random() - 0.5) * 80,
    }]);
  };

  const handleAddGeneric = (color: string) => {
    setPitchPlayers(prev => [...prev, {
      id: `generic-${Date.now()}`,
      name: '',
      color,
      x: 350 + (Math.random() - 0.5) * 100,
      y: 235 + (Math.random() - 0.5) * 100,
    }]);
  };

  // ── Export PDF (يشمل محتوى Canvas) ───────────────────────────────────────
  const handleExportPDF = async () => {
    if (!pitchRef.current || !exportRef.current || !canvasRef.current) return;
    try {
      setIsExporting(true);

      // 1. التقاط الملعب HTML (اللاعبون والخطوط)
      const pitchDomCanvas = await html2canvas(pitchRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#1a4a2b',
        ignoreElements: el => el.tagName === 'CANVAS', // نتجاهل الـ canvas هنا
      });

      // 2. دمج الـ Canvas (الأسهم) فوق صورة الملعب
      const combinedCanvas = document.createElement('canvas');
      combinedCanvas.width = pitchDomCanvas.width;
      combinedCanvas.height = pitchDomCanvas.height;
      const ctx = combinedCanvas.getContext('2d')!;
      ctx.drawImage(pitchDomCanvas, 0, 0);

      // رسم الأسهم مباشرة (مع scale)
      const scale = 2;
      arrows.forEach(arrow => {
        const scaled: Arrow = {
          ...arrow,
          start: { x: arrow.start.x * scale * (pitchDomCanvas.width / (canvasRef.current!.width * scale)), y: arrow.start.y * scale * (pitchDomCanvas.height / (canvasRef.current!.height * scale)) },
          end: { x: arrow.end.x * scale * (pitchDomCanvas.width / (canvasRef.current!.width * scale)), y: arrow.end.y * scale * (pitchDomCanvas.height / (canvasRef.current!.height * scale)) },
        };
        drawArrow(ctx, scaled);
      });

      const pitchImg = combinedCanvas.toDataURL('image/png');
      setPitchImageData(pitchImg);
      await new Promise(resolve => setTimeout(resolve, 300));

      // 3. التقاط التقرير النهائي
      const finalCanvas = await html2canvas(exportRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      });

      const finalImgData = finalCanvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: [finalCanvas.width, finalCanvas.height] });
      pdf.addImage(finalImgData, 'JPEG', 0, 0, finalCanvas.width, finalCanvas.height);
      pdf.save(`التقرير-التكتيكي-${new Date().toLocaleDateString('en-GB').replace(/\//g, '-')}.pdf`);
      showToast('تم تصدير التقرير بنجاح ✓');
    } catch (error) {
      console.error('PDF Export Error:', error);
      showToast('فشل تصدير التقرير!', 'error');
    } finally {
      setIsExporting(false);
      setPitchImageData(null);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6" dir="rtl">

      {/* Toast Notification */}
      {toast && (
        <div className={cn(
          "fixed top-6 left-1/2 -translate-x-1/2 z-[100] px-6 py-3 rounded-2xl font-bold text-sm shadow-2xl border transition-all animate-in fade-in slide-in-from-top-4",
          toast.type === 'success'
            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 backdrop-blur-xl"
            : "bg-red-500/10 text-red-400 border-red-500/30 backdrop-blur-xl"
        )}>
          {toast.msg}
        </div>
      )}

      {/* ── شريط أدوات التحكم ──────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-800 p-4 rounded-2xl border border-slate-700 shadow-xl relative z-30">
        <div className="flex flex-wrap items-center gap-2">

          {/* أداة التحريك */}
          <button
            onClick={() => setIsDrawingMode(false)}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold transition-all",
              !isDrawingMode
                ? "bg-amber-500 text-slate-900 shadow-[0_0_15px_rgba(245,158,11,0.4)]"
                : "bg-slate-700 text-slate-300 hover:bg-slate-600"
            )}
            title="تحريك اللاعبين"
          >
            <MousePointer2 className="w-5 h-5" />
            <span className="hidden sm:inline">تحريك</span>
          </button>

          {/* أداة الرسم */}
          <button
            onClick={() => setIsDrawingMode(true)}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold transition-all",
              isDrawingMode
                ? "bg-amber-500 text-slate-900 shadow-[0_0_15px_rgba(245,158,11,0.4)]"
                : "bg-slate-700 text-slate-300 hover:bg-slate-600"
            )}
            title="رسم أسهم تكتيكية"
          >
            <PenTool className="w-5 h-5" />
            <span className="hidden sm:inline">رسم تكتيك</span>
          </button>

          {/* Color Picker للأسهم */}
          {isDrawingMode && (
            <div className="relative">
              <button
                onClick={() => setShowColorPicker(v => !v)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl font-bold bg-slate-700 text-slate-200 border border-slate-600 hover:bg-slate-600 transition-all"
                title="لون السهم"
              >
                <span className="w-4 h-4 rounded-full border-2 border-white/50 shadow" style={{ background: selectedArrowColor }} />
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>
              {showColorPicker && (
                <div className="absolute top-full mt-2 right-0 bg-slate-800 border border-slate-700 rounded-xl p-3 flex flex-wrap gap-2 shadow-xl z-50 w-44">
                  {ARROW_COLORS.map(c => (
                    <button
                      key={c.value}
                      onClick={() => { setSelectedArrowColor(c.value); setShowColorPicker(false); }}
                      className={cn(
                        "w-8 h-8 rounded-full border-2 transition-all hover:scale-110",
                        selectedArrowColor === c.value ? "border-white scale-110 shadow-lg" : "border-transparent"
                      )}
                      style={{ background: c.value }}
                      title={c.label}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Undo */}
          {arrowHistory.length > 0 && (
            <button
              onClick={handleUndo}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl font-bold bg-slate-700 text-slate-300 hover:bg-slate-600 border border-slate-600 transition-all"
              title="تراجع (Undo)"
            >
              <Undo2 className="w-5 h-5" />
            </button>
          )}

          {/* مسح الأسهم */}
          {arrows.length > 0 && (
            <button
              onClick={() => { setArrowHistory(prev => [...prev, arrows]); setArrows([]); }}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl font-bold bg-slate-700 text-red-400 hover:bg-red-500 hover:text-white border border-red-500/30 transition-all"
              title="مسح جميع الرسومات"
            >
              <Eraser className="w-5 h-5" />
            </button>
          )}

          <div className="w-px h-8 bg-slate-600 mx-1 hidden sm:block" />

          {/* قوالب التشكيلات */}
          <div className="relative">
            <button
              onClick={() => setShowFormationMenu(v => !v)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 border border-indigo-500/30 transition-all"
              title="تشكيلات جاهزة"
            >
              <span className="text-sm font-black">4-3-3</span>
              <ChevronDown className="w-4 h-4" />
            </button>
            {showFormationMenu && (
              <div className="absolute top-full mt-2 right-0 bg-slate-800 border border-slate-700 rounded-xl overflow-hidden shadow-xl z-50 min-w-[140px]">
                {Object.entries(FORMATIONS).map(([key, f]) => (
                  <button
                    key={key}
                    onClick={() => applyFormation(key)}
                    className="w-full px-5 py-3 text-right font-bold text-slate-200 hover:bg-indigo-500/20 hover:text-indigo-300 transition-colors"
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* حفظ الخطة */}
          <button
            onClick={() => setShowSavePlanModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30 transition-all"
            title="حفظ الخطة"
          >
            <Save className="w-5 h-5" />
            <span className="hidden sm:inline">حفظ</span>
          </button>

          {/* الخطط المحفوظة */}
          <button
            onClick={() => setShowSavedPlansModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold bg-slate-700 text-slate-200 hover:bg-slate-600 border border-slate-600 transition-all"
            title="الخطط المحفوظة"
          >
            <FolderOpen className="w-5 h-5" />
            <span className="hidden sm:inline">الخطط</span>
            {savedPlans.length > 0 && (
              <span className="bg-amber-500 text-amber-950 px-1.5 py-0.5 rounded-full text-xs font-black">{savedPlans.length}</span>
            )}
          </button>
        </div>

        {/* تصدير PDF */}
        <button
          onClick={handleExportPDF}
          disabled={isExporting}
          className="flex items-center gap-2 px-5 py-2.5 bg-yellow-400 hover:bg-yellow-300 text-yellow-950 font-black rounded-xl transition-all shadow-[0_5px_15px_rgba(250,204,21,0.2)] hover:shadow-[0_5px_20px_rgba(250,204,21,0.4)] disabled:opacity-50"
        >
          <Download className="w-5 h-5" />
          <span className="hidden sm:inline">{isExporting ? 'جاري التصدير...' : 'تصدير PDF'}</span>
        </button>
      </div>

      {/* ── الحاوية الرئيسية ────────────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row gap-6 bg-slate-900 p-6 rounded-3xl border border-slate-800">

        {/* ── أرضية الملعب ────────────────────────────────────────────────── */}
        <div
          ref={pitchRef}
          className="relative w-full lg:w-[700px] h-[480px] bg-[#1a4a2b] border-[6px] border-white/90 rounded-xl overflow-hidden shrink-0 shadow-2xl touch-none"
          onPointerMove={onPitchPointerMove}
          onPointerUp={onPitchPointerUp}
          onPointerLeave={onPitchPointerUp}
        >
          {/* خطوط الملعب */}
          <div className="absolute inset-0 pointer-events-none opacity-60">
            <div className="absolute top-0 bottom-0 left-1/2 w-1 bg-white -translate-x-1/2" />
            <div className="absolute top-1/2 left-1/2 w-32 h-32 border-4 border-white rounded-full -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute top-1/2 left-1/2 w-3 h-3 bg-white rounded-full -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute top-1/2 left-0 w-[120px] h-[240px] border-4 border-white border-l-0 -translate-y-1/2" />
            <div className="absolute top-1/2 left-0 w-[45px] h-[100px] border-4 border-white border-l-0 -translate-y-1/2" />
            <div className="absolute top-1/2 left-[120px] w-16 h-28 border-4 border-white border-l-0 rounded-r-full -translate-y-1/2" style={{ clipPath: 'inset(0 0 0 50%)' }} />
            <div className="absolute top-1/2 left-[85px] w-2.5 h-2.5 bg-white rounded-full -translate-y-1/2" />
            <div className="absolute top-1/2 right-0 w-[120px] h-[240px] border-4 border-white border-r-0 -translate-y-1/2" />
            <div className="absolute top-1/2 right-0 w-[45px] h-[100px] border-4 border-white border-r-0 -translate-y-1/2" />
            <div className="absolute top-1/2 right-[120px] w-16 h-28 border-4 border-white border-r-0 rounded-l-full -translate-y-1/2" style={{ clipPath: 'inset(0 50% 0 0)' }} />
            <div className="absolute top-1/2 right-[85px] w-2.5 h-2.5 bg-white rounded-full -translate-y-1/2" />
            <div className="absolute top-0 left-0 w-8 h-8 border-b-4 border-r-4 border-white rounded-br-full" />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-t-4 border-r-4 border-white rounded-tr-full" />
            <div className="absolute top-0 right-0 w-8 h-8 border-b-4 border-l-4 border-white rounded-bl-full" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-t-4 border-l-4 border-white rounded-tl-full" />
          </div>

          {/* ─ Canvas للأسهم — z-30 في مود الرسم، z-10 في مود التحريك ─ */}
          <canvas
            ref={canvasRef}
            width={700}
            height={480}
            className={cn(
              "absolute inset-0 w-full h-full",
              isDrawingMode
                ? "pointer-events-auto cursor-crosshair z-30"
                : "pointer-events-none z-10"
            )}
            onPointerDown={startDrawingArrow}
            onPointerMove={updateDrawingArrow}
            onPointerUp={finishDrawingArrow}
            onPointerCancel={finishDrawingArrow}
          />

          {/* ─ اللاعبون والكرة — z-20 دائماً ─ */}
          <div className="absolute inset-0 z-20 pointer-events-none">
            {pitchPlayers.map(p => (
              <div
                key={p.id}
                style={{ position: 'absolute', left: p.x, top: p.y, transform: 'translate(-50%, -50%)', touchAction: 'none' }}
                onPointerDown={(e) => onDragStart(e, p.id, p.x, p.y)}
                onDoubleClick={() => setPitchPlayers(prev => prev.filter(pl => pl.id !== p.id))}
                className={cn(
                  "flex flex-col items-center gap-0.5 select-none",
                  !isDrawingMode
                    ? "cursor-grab active:cursor-grabbing pointer-events-auto"
                    : "cursor-default opacity-80 pointer-events-none"
                )}
                title="اسحب للتحريك | اضغط مرتين للحذف"
              >
                <div className={cn(
                  "w-11 h-11 rounded-full flex items-center justify-center font-bold text-[11px] shadow-[0_8px_16px_rgba(0,0,0,0.6)] border-2 transition-transform",
                  p.imageUrl ? "border-[#ffe066] bg-slate-800" : (p.color === 'blue' ? "bg-blue-600 text-white border-white/80" : "bg-red-600 text-white border-white/80"),
                  draggingId === p.id && "scale-110 shadow-[0_15px_30px_rgba(0,0,0,0.8)] ring-2 ring-amber-400"
                )}>
                  {p.imageUrl
                    ? <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover object-top rounded-full pointer-events-none" crossOrigin="anonymous" />
                    : <span className="pointer-events-none text-sm drop-shadow-md">{p.position || (p.name ? p.name.substring(0, 2).toUpperCase() : '?')}</span>
                  }
                </div>
                {/* اسم اللاعب تحت الـ token */}
                {p.name && (
                  <span className="text-[10px] font-black text-white drop-shadow-[0_1px_3px_rgba(0,0,0,1)] bg-black/50 px-1 rounded pointer-events-none whitespace-nowrap max-w-[64px] truncate">
                    {p.name}
                  </span>
                )}
              </div>
            ))}

            {/* كرة القدم */}
            <div
              style={{ position: 'absolute', left: ball.x, top: ball.y, transform: 'translate(-50%, -50%)', touchAction: 'none' }}
              onPointerDown={(e) => onDragStart(e, 'ball', ball.x, ball.y)}
              className={cn(
                "w-6 h-6 rounded-full bg-white flex items-center justify-center border-2 border-black shadow-[0_5px_10px_rgba(0,0,0,0.5)] select-none transition-transform",
                !isDrawingMode
                  ? "cursor-grab active:cursor-grabbing pointer-events-auto"
                  : "cursor-default opacity-80 pointer-events-none",
                draggingId === 'ball' && "scale-125 shadow-xl ring-2 ring-amber-400"
              )}
            >
              <div className="w-2 h-2 bg-black rounded-full rounded-tr-none pointer-events-none" />
            </div>
          </div>
        </div>

        {/* ── ملاحظات المدرب ──────────────────────────────────────────────── */}
        <div className="flex-1 flex flex-col min-w-[280px]">
          <h3 className="text-xl font-black text-amber-400 mb-3 tracking-tight flex items-center gap-2">
            <PenTool className="w-5 h-5" />
            ملاحظات التكتيك
          </h3>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="اكتب توجيهاتك الفنية، مهام اللاعبين، تحركات الكرة..."
            className="flex-1 w-full bg-slate-800/80 border border-slate-700 rounded-2xl p-5 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 resize-none text-base leading-relaxed shadow-inner font-medium"
          />
        </div>
      </div>

      {/* ── إضافة اللاعبين ──────────────────────────────────────────────── */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <h3 className="text-xl font-black text-white mb-4 flex items-center gap-2">
          <PlusCircle className="w-6 h-6 text-emerald-400" />
          إضافة اللاعبين للسبورة
        </h3>
        <div className="flex flex-wrap gap-3">
          {availablePlayers.map(player => (
            <div
              key={player.id}
              onClick={() => handleAddPlayer(player)}
              className="cursor-pointer flex items-center gap-2 bg-slate-800 p-2 pr-3 rounded-xl border border-slate-700 hover:border-[#ffe066] hover:bg-slate-700 transition-all group min-w-[150px]"
              title="اضغط لإضافة اللاعب للملعب"
            >
              <div className="relative w-10 h-10 rounded-full bg-slate-900 overflow-hidden border-2 border-transparent group-hover:border-[#ffe066] shadow-md shrink-0">
                {player.imageUrl
                  ? <img src={player.imageUrl} alt={player.name} className="w-full h-full object-cover object-top" crossOrigin="anonymous" />
                  : <span className="text-lg font-black text-slate-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">{player.name.charAt(0)}</span>
                }
              </div>
              <div>
                <div className="font-bold text-white text-sm uppercase leading-tight truncate max-w-[100px]">{player.name}</div>
                <div className="text-xs text-slate-400 font-bold mt-0.5">
                  {player.position} <span className="text-amber-500">| {calculateOvr(player.stats)}</span>
                </div>
              </div>
            </div>
          ))}

          <div className="w-px bg-slate-700 mx-1 hidden md:block" />

          <button onClick={() => handleAddGeneric('red')} className="flex items-center gap-2 bg-red-600/10 text-red-400 px-4 py-2 rounded-xl border border-red-500/30 font-bold hover:bg-red-600/20 transition-all text-sm">
            + خصم أحمر
          </button>
          <button onClick={() => handleAddGeneric('blue')} className="flex items-center gap-2 bg-blue-600/10 text-blue-400 px-4 py-2 rounded-xl border border-blue-500/30 font-bold hover:bg-blue-600/20 transition-all text-sm">
            + خصم أزرق
          </button>
        </div>
        <p className="text-xs text-slate-500 mt-4 font-bold flex items-center gap-2">
          <MousePointer2 className="w-3 h-3 text-emerald-400" />
          اضغط مرتين على أي لاعب داخل الملعب لحذفه
        </p>
      </div>

      {/* ── Modals ──────────────────────────────────────────────────────────── */}

      {/* Save Plan Modal */}
      {showSavePlanModal && (
        <SavePlanModal onSave={handleSavePlan} onClose={() => setShowSavePlanModal(false)} />
      )}

      {/* Saved Plans Modal */}
      {showSavedPlansModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" dir="rtl">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={() => setShowSavedPlansModal(false)} />
          <div className="relative w-full max-w-lg bg-slate-900 border border-slate-700 rounded-[2rem] p-6 shadow-2xl flex flex-col max-h-[80vh]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-black text-amber-500 flex items-center gap-2">
                <FolderOpen className="w-6 h-6" /> الخطط المحفوظة
              </h3>
              <button onClick={() => setShowSavedPlansModal(false)} className="text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 p-2 rounded-full transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-3 pl-1">
              {savedPlans.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <FolderOpen className="w-16 h-16 mx-auto mb-4 opacity-20" />
                  <p className="font-bold text-lg">لا توجد خطط محفوظة بعد.</p>
                </div>
              ) : (
                savedPlans.map(plan => (
                  <div
                    key={plan.id}
                    onClick={() => handleLoadPlan(plan)}
                    className="flex items-center justify-between p-4 bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 hover:border-amber-500/50 rounded-2xl cursor-pointer transition-all group"
                  >
                    <div>
                      <h4 className="font-black text-white text-lg group-hover:text-amber-400 transition-colors">{plan.name}</h4>
                      <div className="text-sm text-slate-400 font-bold mt-1">{plan.date}</div>
                    </div>
                    <button
                      onClick={(e) => handleDeletePlan(plan.id, e)}
                      className="p-3 text-slate-500 hover:text-red-400 hover:bg-red-400/20 rounded-xl transition-all"
                      title="حذف الخطة"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Hidden Export Container */}
      <div className="overflow-hidden h-0 w-0 absolute pointer-events-none opacity-0 -z-50">
        <div ref={exportRef} className="w-[850px] bg-white text-slate-900 p-10 flex flex-col font-sans" dir="rtl">
          <div className="text-center mb-8 border-b-4 border-slate-900 pb-6">
            <h1 className="text-4xl font-black text-slate-900">التقرير التكتيكي</h1>
            <p className="text-slate-500 mt-2 font-bold">
              {new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="mb-10 flex justify-center">
            {pitchImageData
              ? <img src={pitchImageData} alt="Pitch" className="w-[750px] rounded-2xl shadow-xl border-4 border-slate-800" />
              : <div className="w-[750px] h-[500px] bg-slate-100 rounded-2xl" />
            }
          </div>
          <div className="bg-slate-50 p-8 rounded-2xl border-2 border-slate-200">
            <h2 className="text-2xl font-black text-slate-800 mb-4 border-b-2 border-slate-300 pb-3">ملاحظات وتوجيهات المدرب</h2>
            <div className="whitespace-pre-wrap text-slate-700 text-xl leading-relaxed font-bold">
              {notes || 'لا توجد ملاحظات مسجلة.'}
            </div>
          </div>
          <div className="mt-6 text-center text-sm text-slate-400 border-t border-slate-200 pt-4">
            تم إنشاء هذا التقرير بواسطة مساعد المدرب الذكي
          </div>
        </div>
      </div>
    </div>
  );
}

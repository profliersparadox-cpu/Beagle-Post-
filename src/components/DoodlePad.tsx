import { Eraser, RotateCcw, Sparkles, Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface DoodlePadProps {
  onAttachSketch: (dataUrl: string) => void;
  onCancel: () => void;
}

const INK_COLORS = [
  { label: 'Ink Black', hex: '#1A1917' },
  { label: 'Doghouse Red', hex: '#D93829' },
  { label: 'Woodstock Yellow', hex: '#EAB308' },
  { label: 'Sky Blue', hex: '#2563EB' },
];

export function DoodlePad({ onAttachSketch, onCancel }: DoodlePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [inkColor, setInkColor] = useState('#1A1917');
  const [brushSize, setBrushSize] = useState(3.5);
  const [isEraser, setIsEraser] = useState(false);
  const [hasStrokes, setHasStrokes] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const drawingRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FAF7F0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHistory([canvas.toDataURL('image/png')]);
  }, []);

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const { x, y } = getPointerPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = isEraser ? '#FAF7F0' : inkColor;
    ctx.lineWidth = isEraser ? brushSize * 3 : brushSize;
    ctx.lineTo(x + 0.1, y + 0.1);
    ctx.stroke();
    setHasStrokes(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPointerPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    setHistory((prev) => [...prev.slice(-14), canvas.toDataURL('image/png')]);
  };

  const handleUndo = () => {
    if (history.length <= 1) return;
    const next = history.slice(0, -1);
    const snapshot = next[next.length - 1];
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !snapshot) return;
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      setHistory(next);
      setHasStrokes(next.length > 1);
    };
    img.src = snapshot;
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.fillStyle = '#FAF7F0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasStrokes(false);
    setHistory([canvas.toDataURL('image/png')]);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    onAttachSketch(canvas.toDataURL('image/png'));
  };

  return (
    <div className="border-[1.5px] border-[#1A1917] bg-[#F2ECE1] p-4 rounded-lg">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          {INK_COLORS.map((c) => (
            <button
              key={c.hex}
              type="button"
              onClick={() => {
                setInkColor(c.hex);
                setIsEraser(false);
              }}
              aria-label={c.label}
              title={c.label}
              className={`w-7 h-7 rounded-full border-[1.5px] border-[#1A1917] cursor-pointer transition-transform ${
                !isEraser && inkColor === c.hex ? 'scale-110 ring-2 ring-[#1A1917] ring-offset-2 ring-offset-[#F2ECE1]' : ''
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
          <button
            type="button"
            onClick={() => setIsEraser((v) => !v)}
            className={`px-2.5 py-1 text-xs font-medium rounded border border-[#1A1917] flex items-center gap-1 cursor-pointer ${
              isEraser ? 'bg-[#1A1917] text-white' : 'bg-white text-[#1A1917]'
            }`}
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>Eraser</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setBrushSize(2.5)}
            className={`px-2.5 py-1 text-xs font-medium rounded border border-[#1A1917] cursor-pointer ${
              brushSize === 2.5 ? 'bg-[#1A1917] text-white' : 'bg-white text-[#1A1917]'
            }`}
          >
            Fine Nib
          </button>
          <button
            type="button"
            onClick={() => setBrushSize(6)}
            className={`px-2.5 py-1 text-xs font-medium rounded border border-[#1A1917] cursor-pointer ${
              brushSize === 6 ? 'bg-[#1A1917] text-white' : 'bg-white text-[#1A1917]'
            }`}
          >
            Marker
          </button>
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length <= 1}
            className="px-2.5 py-1 text-xs font-medium rounded border border-[#1A1917] bg-white text-[#1A1917] disabled:opacity-40 flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="px-2.5 py-1 text-xs font-medium rounded border border-[#1A1917] bg-white text-[#1A1917] cursor-pointer"
          >
            Clear
          </button>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={640}
        height={320}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="w-full aspect-[2/1] bg-[#FAF7F0] border-[1.5px] border-[#1A1917] rounded cursor-crosshair touch-none"
      />

      <div className="flex items-center justify-between gap-3 mt-3">
        <p className="text-xs text-[#5C5852] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#D93829]" />
          <span>Sketch a birthday cake, doghouse, or personal signature</span>
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-3 py-1.5 text-xs font-semibold rounded border border-[#1A1917] bg-white text-[#1A1917] cursor-pointer"
          >
            Close Pad
          </button>
          <button
            type="button"
            disabled={!hasStrokes}
            onClick={handleSave}
            className="comic-btn-primary px-3.5 py-1.5 text-xs font-semibold rounded flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Attach Sketch</span>
          </button>
        </div>
      </div>
    </div>
  );
}

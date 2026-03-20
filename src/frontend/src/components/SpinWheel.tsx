import { useCallback, useEffect, useRef } from "react";

interface SpinWheelProps {
  targetSegment: number | null;
  isSpinning: boolean;
  onSpinComplete: () => void;
}

const SEGMENTS = [
  { label: "10", color: "#E11B2D" },
  { label: "20", color: "#6C3CF0" },
  { label: "50", color: "#2F80ED" },
  { label: "100", color: "#F2994A" },
  { label: "200", color: "#27AE60" },
  { label: "JACKPOT", color: "#B0124A" },
];

const NUM_SEGMENTS = SEGMENTS.length;
const SEGMENT_ANGLE = (2 * Math.PI) / NUM_SEGMENTS;

export default function SpinWheel({
  targetSegment,
  isSpinning,
  onSpinComplete,
}: SpinWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rotationRef = useRef(0);
  const animFrameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const targetRotationRef = useRef(0);

  const drawWheel = useCallback((rotation: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = canvas.width;
    const cx = size / 2;
    const cy = size / 2;
    const radius = size / 2 - 10;

    ctx.clearRect(0, 0, size, size);

    // Outer glow ring
    const glowGrad = ctx.createRadialGradient(
      cx,
      cy,
      radius - 5,
      cx,
      cy,
      radius + 8,
    );
    glowGrad.addColorStop(0, "rgba(255,60,60,0.8)");
    glowGrad.addColorStop(1, "rgba(255,60,60,0)");
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 8, 0, 2 * Math.PI);
    ctx.fillStyle = glowGrad;
    ctx.fill();

    // Segments
    for (let i = 0; i < NUM_SEGMENTS; i++) {
      const startAngle = rotation + i * SEGMENT_ANGLE;
      const endAngle = startAngle + SEGMENT_ANGLE;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = SEGMENTS[i].color;
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.25)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(startAngle + SEGMENT_ANGLE / 2);
      ctx.textAlign = "right";
      ctx.fillStyle = "#FFFFFF";
      const fontSize = SEGMENTS[i].label === "JACKPOT" ? 13 : 16;
      ctx.font = `bold ${fontSize}px 'Plus Jakarta Sans', sans-serif`;
      ctx.shadowColor = "rgba(0,0,0,0.6)";
      ctx.shadowBlur = 4;
      ctx.fillText(SEGMENTS[i].label, radius - 16, 5);
      ctx.restore();
    }

    // Inner circle
    const innerGrad = ctx.createRadialGradient(cx - 8, cy - 8, 4, cx, cy, 36);
    innerGrad.addColorStop(0, "#F2C94C");
    innerGrad.addColorStop(0.5, "#D4A017");
    innerGrad.addColorStop(1, "#8B6000");
    ctx.beginPath();
    ctx.arc(cx, cy, 36, 0, 2 * Math.PI);
    ctx.fillStyle = innerGrad;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#FFF";
    ctx.font = "bold 20px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("\uD83C\uDFB0", cx, cy);

    // Pointer arrow at top
    ctx.beginPath();
    ctx.moveTo(cx, cy - radius - 5);
    ctx.lineTo(cx - 14, cy - radius + 24);
    ctx.lineTo(cx + 14, cy - radius + 24);
    ctx.closePath();
    ctx.fillStyle = "#F2C94C";
    ctx.shadowColor = "rgba(242,201,76,0.8)";
    ctx.shadowBlur = 10;
    ctx.fill();
    ctx.shadowBlur = 0;
  }, []);

  useEffect(() => {
    drawWheel(rotationRef.current);
  }, [drawWheel]);

  useEffect(() => {
    if (!isSpinning || targetSegment === null) return;

    const segmentCenterAngle =
      targetSegment * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
    const pointerAngle = -Math.PI / 2;
    const targetNorm =
      (((pointerAngle - segmentCenterAngle) % (2 * Math.PI)) + 2 * Math.PI) %
      (2 * Math.PI);
    const currentNorm =
      ((rotationRef.current % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    let delta = targetNorm - currentNorm;
    if (delta < 0) delta += 2 * Math.PI;
    targetRotationRef.current = rotationRef.current + 5 * 2 * Math.PI + delta;

    startTimeRef.current = null;
    const duration = 3000;
    const startRotation = rotationRef.current;

    function easeOut(t: number) {
      return 1 - (1 - t) ** 4;
    }

    function animate(timestamp: number) {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = timestamp - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOut(progress);

      rotationRef.current =
        startRotation + (targetRotationRef.current - startRotation) * eased;
      drawWheel(rotationRef.current);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        rotationRef.current = targetRotationRef.current;
        onSpinComplete();
      }
    }

    animFrameRef.current = requestAnimationFrame(animate);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isSpinning, targetSegment, drawWheel, onSpinComplete]);

  return (
    <div className="relative flex flex-col items-center">
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(225,27,45,0.3) 0%, transparent 70%)",
        }}
      />
      <canvas
        ref={canvasRef}
        width={340}
        height={340}
        className="relative z-10 drop-shadow-2xl"
        style={{ maxWidth: "100%", height: "auto" }}
      />
      <div
        className="w-4 h-10 rounded-b-lg"
        style={{ background: "linear-gradient(to bottom, #888, #555)" }}
      />
      <div
        className="w-24 h-3 rounded-full"
        style={{ background: "linear-gradient(to right, #555, #888, #555)" }}
      />
    </div>
  );
}

import { useEffect, useRef } from "react";
import { useReducedMotion } from "../hooks/useMediaQuery";
import { PARTICLES } from "../utils/motionConstants";

function makeParticles(count) {
  return Array.from({ length: count }, () => ({
    x: Math.random(),
    y: Math.random(),
    speed: 0.4 + Math.random(),
    radius: 0.55 + Math.random() * 1.1,
    depth: 0.25 + Math.random() * 0.75,
  }));
}

export default function ParticlesBackground() {
  const canvasRef = useRef(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || !window.CanvasRenderingContext2D) return;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    if (!context) return;
    let width, height, particles, frame;
    let lastTime = null;
    let targetX = 0, targetY = 0, offsetX = 0, offsetY = 0;

    function resize() {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, PARTICLES.maxPixelRatio);
      width = Math.max(1, canvas.clientWidth);
      height = Math.max(1, canvas.clientHeight);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      const count = width < PARTICLES.mobileWidth ? PARTICLES.mobileCount : PARTICLES.desktopCount;
      if (!particles || particles.length !== count) particles = makeParticles(count);
    }

    function draw(time) {
      const step = lastTime === null ? 0 : Math.min((time - lastTime) / 1000, PARTICLES.maxFrameSeconds);
      lastTime = time;
      offsetX += (targetX - offsetX) * Math.min(1, step * PARTICLES.response);
      offsetY += (targetY - offsetY) * Math.min(1, step * PARTICLES.response);
      context.clearRect(0, 0, width, height);
      context.fillStyle = "#8ab8ce";
      for (const point of particles) {
        point.y -= step * point.speed * PARTICLES.speed / height;
        if (point.y < 0) point.y += 1;
        context.globalAlpha = point.depth * 0.62;
        context.beginPath();
        context.arc(point.x * width + offsetX * point.depth, point.y * height + offsetY * point.depth, point.radius, 0, Math.PI * 2);
        context.fill();
      }
      frame = window.requestAnimationFrame(draw);
    }

    function move(event) {
      targetX = (event.clientX / width - 0.5) * PARTICLES.parallax;
      targetY = (event.clientY / height - 0.5) * PARTICLES.parallax;
    }

    function syncVisibility() {
      window.cancelAnimationFrame(frame);
      lastTime = null;
      if (!document.hidden) frame = window.requestAnimationFrame(draw);
    }

    resize();
    syncVisibility();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, [reduced]);
  return <canvas className="particle-field" aria-hidden="true" ref={canvasRef} />;
}

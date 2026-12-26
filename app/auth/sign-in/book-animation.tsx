"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import styles from "./sign-in.module.css";

export function BookAnimation() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let frame = 0;
    const stars = Array.from({ length: 125 }, (_, index) => ({
      x: ((index * 91.7) % 1000) / 1000,
      y: ((index * 53.1 + 11) % 1000) / 1000,
      size: index % 11 === 0 ? 1.45 : .45 + index % 3 * .18,
      phase: index * 1.71,
      speed: .5 + index % 5 * .19,
    }));

    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(performance.now());
    });
    resize.observe(canvas);

    function draw(now: number) {
      if (!context || !width || !height) return;
      const time = now / 1000;
      const horizonY = height * .56;
      context.clearRect(0, 0, width, height);

      for (const star of stars) {
        const twinkle = .5 + .5 * Math.sin(time * star.speed + star.phase);
        const y = star.y * height;
        const radius = star.size * (.75 + twinkle * .42);
        context.globalAlpha = .16 + twinkle * .54;
        context.fillStyle = "#ddffbf";
        context.beginPath();
        context.arc(star.x * width, y, radius, 0, Math.PI * 2);
        context.fill();
      }

      const pulse = .78 + .22 * Math.sin(time * .55);
      const glow = context.createLinearGradient(0, horizonY - height * .14, 0, horizonY + height * .12);
      glow.addColorStop(0, "rgba(39, 255, 100, 0)");
      glow.addColorStop(.48, `rgba(49, 246, 93, ${.09 * pulse})`);
      glow.addColorStop(.53, `rgba(139, 255, 168, ${.18 * pulse})`);
      glow.addColorStop(1, "rgba(21, 111, 48, 0)");
      context.globalAlpha = 1;
      context.fillStyle = glow;
      context.fillRect(0, horizonY - height * .15, width, height * .28);

      context.beginPath();
      context.moveTo(0, horizonY + Math.sin(time * .35) * 3);
      context.quadraticCurveTo(width * .5, horizonY - height * .14, width, horizonY + Math.cos(time * .31) * 2);
      context.strokeStyle = `rgba(151, 255, 177, ${.25 * pulse})`;
      context.lineWidth = 1.5;
      context.shadowColor = "#46ff7a";
      context.shadowBlur = 22;
      context.stroke();
      context.shadowBlur = 0;
      context.globalAlpha = 1;

    }

    function animate(now: number) {
      draw(now);
      frame = requestAnimationFrame(animate);
    }

    function updateMotion() {
      cancelAnimationFrame(frame);
      draw(performance.now());
      if (!motionPreference.matches) frame = requestAnimationFrame(animate);
    }
    motionPreference.addEventListener("change", updateMotion);
    updateMotion();

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      motionPreference.removeEventListener("change", updateMotion);
    };
  }, []);

  return (
    <>
      <Image
        src="/images/forma-space-sign-in.webp"
        alt=""
        fill
        preload
        sizes="100vw"
        className={styles.spaceBackground}
      />
      <canvas ref={canvasRef} className={styles.spaceMotion} aria-hidden="true" />
    </>
  );
}

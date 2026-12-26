"use client";

import { useEffect, useRef } from "react";
import styles from "./landing-globe.module.css";

const turn = Math.PI * 2;
const tilt = Math.PI / 8;
const sinTilt = Math.sin(tilt);
const cosTilt = Math.cos(tilt);
const routeTravelTime = 1600;
const routeCycleTime = 3500;
const routeStagger = 580;
const trailLength = 0.65;
const routeSteps = 48;
const connectionRoutes = [
  [[-122, 37], [-3, 52]],
  [[-74, 4], [10, 51]],
  [[2, 48], [77, 28]],
  [[77, 28], [121, 31]],
  [[10, 51], [31, -1]],
  [[121, 31], [151, -34]],
] as const;

function surfacePoint(longitude: number, latitude: number) {
  const lon = longitude * Math.PI / 180;
  const lat = latitude * Math.PI / 180;
  return [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
}

function interpolateRoute(start: number[], end: number[], progress: number) {
  const dot = Math.max(-1, Math.min(1, start[0] * end[0] + start[1] * end[1] + start[2] * end[2]));
  const angle = Math.acos(dot);
  const denominator = Math.sin(angle) || 1;
  const startWeight = Math.sin((1 - progress) * angle) / denominator;
  const endWeight = Math.sin(progress * angle) / denominator;
  const lift = Math.sin(progress * Math.PI) * 0.32;
  const x = start[0] * startWeight + end[0] * endWeight;
  const y = start[1] * startWeight + end[1] * endWeight;
  const z = start[2] * startWeight + end[2] * endWeight;
  const length = Math.hypot(x, y, z);
  const altitude = 1 + lift;
  return [x / length * altitude, y / length * altitude, z / length * altitude];
}

function paintSky(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  centerX: number,
  centerY: number,
  radius: number,
) {
  let seed = 2027;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  for (let index = 0; index < 2600; index++) {
    const angle = random() * turn;
    const distance = radius * (1 + random() ** 2 * 0.56);
    const x = centerX + Math.cos(angle) * distance;
    const y = centerY + Math.sin(angle) * distance;
    const bright = random() > 0.985;
    const size = bright ? 1.5 : 0.33 + random() * 0.6;
    context.fillStyle = `rgba(133, 255, 95, ${bright ? 0.82 : random() * 0.33})`;
    context.beginPath();
    context.arc(x, y, size, 0, turn);
    context.fill();
  }

  const glow = context.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius * 1.19);
  glow.addColorStop(0, "#010503");
  glow.addColorStop(0.67, "#010503");
  glow.addColorStop(0.785, "#052408");
  glow.addColorStop(0.825, "#177d12");
  glow.addColorStop(0.837, "#65fa39");
  glow.addColorStop(0.84, "#e2ffd9");
  glow.addColorStop(0.844, "#3dff16");
  glow.addColorStop(0.86, "rgba(44, 255, 19, 0.32)");
  glow.addColorStop(0.9, "rgba(35, 226, 14, 0.12)");
  glow.addColorStop(1, "rgba(35, 226, 14, 0)");
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);
}

export function LandingGlobe({ placement = "section" }: { placement?: "section" | "hero" }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const backdrop = document.createElement("canvas");
    const sky = backdrop.getContext("2d");
    if (!sky) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const request = new AbortController();
    let visible = false;
    let frame = 0;
    let previous = 0;
    let longitude = -0.32;
    let routeTime = 0;
    let radius = 0;
    let centerX = 0;
    let centerY = 0;
    let scale = 1;
    let width = 0;
    let height = 0;
    let points = new Float32Array(0);
    const shades = ["#267e24", "#43ac34", "#68e44f", "#94ff76", "#c7ffa5"];

    function draw() {
      if (!context || !radius) return;
      context.clearRect(0, 0, width, height);
      context.drawImage(backdrop, 0, 0, width, height);
      const sin = Math.sin(longitude);
      const cos = Math.cos(longitude);
      const paths = shades.map(() => new Path2D());
      const dotSize = Math.max(0.52, radius / 360);

      for (let index = 0; index < points.length; index += 3) {
        const globeX = points[index];
        const globeY = points[index + 1];
        const globeZ = points[index + 2];
        const x = globeX * cos - globeZ * sin;
        const z = globeX * sin + globeZ * cos;
        const depth = globeY * sinTilt + z * cosTilt;
        if (depth <= 0.045) continue;
        const pixelX = centerX + radius * x;
        const pixelY = centerY - radius * (globeY * cosTilt - z * sinTilt);
        if (pixelY < 0 || pixelY > height) continue;
        const light = Math.min(4, Math.floor(depth * 4.5));
        const dot = dotSize * (0.56 + 0.5 * depth);
        paths[light].moveTo(pixelX + dot, pixelY);
        paths[light].arc(pixelX, pixelY, dot, 0, turn);
      }

      paths.forEach((path, index) => {
        context.fillStyle = shades[index];
        context.fill(path);
      });

      const projectedRoutes = connectionRoutes.flatMap(([from, to], index) => {
        const phase = (routeTime + index * routeStagger) % routeCycleTime;
        const still = reducedMotion.matches;
        if (!still && phase >= routeTravelTime) return [];

        const head = still ? 1 : phase / routeTravelTime;
        const tail = still ? 0 : Math.max(0, head - trailLength);
        const start = surfacePoint(from[0], from[1]);
        const end = surfacePoint(to[0], to[1]);
        const route = new Path2D();
        let drawing = false;
        const endpoints: Array<[number, number]> = [];

        for (let step = 0; step <= routeSteps; step++) {
          const progress = tail + (head - tail) * step / routeSteps;
          const point = interpolateRoute(start, end, progress);
          const x = point[0] * cos - point[2] * sin;
          const z = point[0] * sin + point[2] * cos;
          const depth = point[1] * sinTilt + z * cosTilt;
          const y = point[1] * cosTilt - z * sinTilt;
          if (depth <= 0 && x * x + y * y <= 1) {
            drawing = false;
            continue;
          }

          const pixelX = centerX + radius * x;
          const pixelY = centerY - radius * y;
          if (step === routeSteps || (still && step === 0)) endpoints.push([pixelX, pixelY]);
          if (drawing) route.lineTo(pixelX, pixelY);
          else {
            route.moveTo(pixelX, pixelY);
            drawing = true;
          }
        }
        return [{ route, endpoints }];
      });

      context.save();
      context.lineCap = "round";
      context.shadowColor = "rgba(126, 255, 82, 0.78)";
      context.shadowBlur = Math.max(5, radius * 0.024);
      context.strokeStyle = "rgba(112, 255, 74, 0.55)";
      context.lineWidth = Math.max(2.5, radius * 0.008);
      for (const { route } of projectedRoutes) context.stroke(route);
      context.shadowBlur = 0;
      context.strokeStyle = "rgba(207, 255, 181, 0.82)";
      context.lineWidth = Math.max(1.25, radius * 0.0035);
      for (const { route } of projectedRoutes) context.stroke(route);

      for (const { endpoints } of projectedRoutes) {
        for (const [x, y] of endpoints) {
          context.beginPath();
          context.arc(x, y, Math.max(1.5, radius * 0.008), 0, turn);
          context.fillStyle = "#d8ffc3";
          context.fill();
        }
      }
      context.restore();
    }

    function animate(now: number) {
      if (!previous || now - previous >= 30) {
        if (previous) {
          const elapsed = Math.min(now - previous, 80);
          longitude = (longitude + elapsed * turn / 56000) % turn;
          routeTime = (routeTime + elapsed) % routeCycleTime;
        }
        previous = now;
        draw();
      }
      frame = requestAnimationFrame(animate);
    }

    function syncAnimation() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (visible && !document.hidden && !reducedMotion.matches && points.length) {
        frame = requestAnimationFrame(animate);
      } else {
        draw();
      }
    }

    const resize = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width;
      height = entry.contentRect.height;
      if (!width || !height) return;
      scale = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = backdrop.width = Math.round(width * scale);
      canvas.height = backdrop.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      sky.setTransform(scale, 0, 0, scale, 0, 0);
      centerX = width / 2;
      radius = placement === "hero"
        ? Math.min(width * 0.58, height * 0.94)
        : Math.min(width * 0.43, height * 0.62);
      centerY = radius + height * 0.08;
      paintSky(sky, width, height, centerX, centerY, radius);
      draw();
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncAnimation();
    });
    resize.observe(canvas);
    observer.observe(canvas);
    reducedMotion.addEventListener("change", syncAnimation);
    document.addEventListener("visibilitychange", syncAnimation);

    // Natural Earth 1:110m public domain land polygons, sampled at even surface intervals.
    fetch("/images/globe-land-points.json", { signal: request.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Globe data unavailable");
        return response.json() as Promise<number[]>;
      })
      .then((coordinates) => {
        points = new Float32Array(coordinates.length / 2 * 3);
        for (let index = 0; index < coordinates.length; index += 2) {
          const lon = coordinates[index] * Math.PI / 18000;
          const lat = coordinates[index + 1] * Math.PI / 18000;
          const offset = index / 2 * 3;
          points[offset] = Math.cos(lat) * Math.sin(lon);
          points[offset + 1] = Math.sin(lat);
          points[offset + 2] = Math.cos(lat) * Math.cos(lon);
        }
        syncAnimation();
      })
      .catch(() => {
        // Keep the static atmosphere if the local land data cannot load.
      });

    return () => {
      request.abort();
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      reducedMotion.removeEventListener("change", syncAnimation);
      document.removeEventListener("visibilitychange", syncAnimation);
    };
  }, []);

  return (
    <div className={placement === "hero" ? styles.heroStage : styles.stage} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}

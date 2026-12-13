"use client";

import React, { useEffect, useRef } from "react";

interface Sphere {
  x: number;
  y: number;
  z: number;
  r: number;
  vx: number;
  vy: number;
  vz: number;
  hue: number;
  alpha: number;
}

/**
 * Interactive 3D-projected glassy orb & glowing core canvas inspired by temrysh.com.
 */
export default function ContactAmbientBg() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let animationId = 0;

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

    const handleResize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      mouse.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      mouse.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    // Build 3D spheres: denser cluster on the left + scattered foreground/midground orbs
    const count = 140;
    const spheres: Sphere[] = Array.from({ length: count }, (_, i) => {
      const isLeftCluster = i < 85;
      const x = isLeftCluster
        ? -0.75 + Math.random() * 0.85
        : -0.95 + Math.random() * 1.9;
      const y = -0.85 + Math.random() * 1.7;
      const z = 0.25 + Math.random() * 1.45;
      const hues = [195, 210, 225, 18, 340, 175];
      return {
        x,
        y,
        z,
        r: isLeftCluster ? 6 + Math.random() * 18 : 8 + Math.random() * 24,
        vx: (Math.random() - 0.5) * 0.00045,
        vy: (Math.random() - 0.5) * 0.00035,
        vz: (Math.random() - 0.5) * 0.0003,
        hue: hues[i % hues.length],
        alpha: 0.45 + Math.random() * 0.45,
      };
    });

    const renderFrame = (time: number) => {
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;

      // 1. Deep midnight background gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, "#04060b");
      bgGrad.addColorStop(0.55, "#081224");
      bgGrad.addColorStop(1, "#030509");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Core light position (slightly left-of-center or center-ish, with subtle parallax)
      const lightX = width * 0.46 + mouse.x * 24;
      const lightY = height * 0.54 + mouse.y * 16;

      // 2. Volumetric outer glow
      const outerGlow = ctx.createRadialGradient(
        lightX,
        lightY,
        4,
        lightX,
        lightY,
        Math.max(width, height) * 0.45
      );
      outerGlow.addColorStop(0, "rgba(210, 232, 255, 0.55)");
      outerGlow.addColorStop(0.12, "rgba(110, 170, 240, 0.28)");
      outerGlow.addColorStop(0.35, "rgba(38, 86, 156, 0.14)");
      outerGlow.addColorStop(1, "rgba(4, 6, 11, 0)");
      ctx.fillStyle = outerGlow;
      ctx.fillRect(0, 0, width, height);

      // Subtle horizon reflection shimmer below core
      const reflY = lightY + height * 0.14;
      const reflGlow = ctx.createRadialGradient(lightX, reflY, 2, lightX, reflY, 140);
      reflGlow.addColorStop(0, "rgba(180, 215, 255, 0.22)");
      reflGlow.addColorStop(0.4, "rgba(70, 130, 210, 0.08)");
      reflGlow.addColorStop(1, "rgba(4, 6, 11, 0)");
      ctx.fillStyle = reflGlow;
      ctx.fillRect(0, 0, width, height);

      // Bright core point
      const core = ctx.createRadialGradient(lightX, lightY, 0, lightX, lightY, 38);
      core.addColorStop(0, "rgba(255, 255, 255, 0.98)");
      core.addColorStop(0.35, "rgba(215, 238, 255, 0.85)");
      core.addColorStop(1, "rgba(120, 180, 255, 0)");
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(lightX, lightY, 38, 0, Math.PI * 2);
      ctx.fill();

      // 3. Update & depth-sort spheres (far to near)
      if (!prefersReducedMotion) {
        for (const s of spheres) {
          s.x += s.vx + Math.sin(time * 0.0004 + s.y * 3) * 0.00018;
          s.y += s.vy + Math.cos(time * 0.00035 + s.x * 3) * 0.00015;
          s.z += s.vz;

          if (s.x < -1.1) s.x = 1.1;
          if (s.x > 1.1) s.x = -1.1;
          if (s.y < -1.0) s.y = 1.0;
          if (s.y > 1.0) s.y = -1.0;
          if (s.z < 0.22) s.z = 1.65;
          if (s.z > 1.68) s.z = 0.25;
        }
      }

      const sorted = [...spheres].sort((a, b) => b.z - a.z);

      for (const s of sorted) {
        const perspective = 1 / (s.z * 0.85 + 0.35);
        const sx = width * 0.5 + (s.x * width * 0.48 - mouse.x * 35 / s.z) * perspective;
        const sy = height * 0.5 + (s.y * height * 0.48 - mouse.y * 25 / s.z) * perspective;
        const radius = s.r * perspective * 0.95;

        if (sx < -radius || sx > width + radius || sy < -radius || sy > height + radius) {
          continue;
        }

        const dx = lightX - sx;
        const dy = lightY - sy;
        const dist = Math.hypot(dx, dy);
        const lightFactor = Math.max(0, 1 - dist / (Math.max(width, height) * 0.48));

        // Direction toward light for rim highlight
        const nx = dist > 0 ? dx / dist : 0;
        const ny = dist > 0 ? dy / dist : 0;
        const hiX = sx + nx * radius * 0.42;
        const hiY = sy + ny * radius * 0.42;

        const sphereGrad = ctx.createRadialGradient(
          hiX,
          hiY,
          radius * 0.05,
          sx,
          sy,
          radius
        );

        const rimAlpha = (0.18 + lightFactor * 0.65) * s.alpha;
        const bodyAlpha = (0.55 + (1 - lightFactor) * 0.35) * s.alpha;

        sphereGrad.addColorStop(
          0,
          `hsla(${s.hue}, ${45 + lightFactor * 45}%, ${58 + lightFactor * 32}%, ${rimAlpha})`
        );
        sphereGrad.addColorStop(
          0.45,
          `rgba(18, 32, 54, ${bodyAlpha})`
        );
        sphereGrad.addColorStop(
          1,
          `rgba(4, 7, 14, ${0.88 * s.alpha})`
        );

        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.fillStyle = sphereGrad;
        ctx.fill();

        // Subtle iridescent rim stroke near the light
        if (lightFactor > 0.15) {
          ctx.strokeStyle = `hsla(${s.hue}, 85%, 75%, ${lightFactor * 0.38})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      if (!prefersReducedMotion) {
        animationId = requestAnimationFrame(renderFrame);
      }
    };

    animationId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}

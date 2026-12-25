"use client";

import { useEffect, useRef, useState } from "react";
import { createGlyphField } from "./glyph";
import { FRAG, VERT } from "./shader";

const FIELD_SIZE = 512;
const MAX_PIXELS = 1_500_000;
const UNIFORMS = ["uRes", "uLight", "uShift", "uTime", "uZoom", "uFlash", "uWave", "uPower", "uDist"] as const;

function setup(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const field = createGlyphField(FIELD_SIZE);
  if (!field) return null;

  const program = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error("LightGlyph:", gl.getProgramInfoLog(program), ...(gl.getAttachedShaders(program) ?? []).map((s) => gl.getShaderInfoLog(s)));
    return null;
  }
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, FIELD_SIZE, FIELD_SIZE, 0, gl.RED, gl.FLOAT, field);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const u = Object.fromEntries(UNIFORMS.map((n) => [n, gl.getUniformLocation(program, n)])) as Record<
    (typeof UNIFORMS)[number],
    WebGLUniformLocation | null
  >;
  const dispose = () => {
    gl.deleteTexture(texture);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };
  return { gl, u, dispose };
}

/** 黒い金属の「美」。カーソルで光が動き、押すとフラッシュし、スクロールで通り抜ける */
export function LightGlyph() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    const stage = canvas?.closest<HTMLElement>("[data-hero]");
    if (!canvas || !stage) return;
    const ctx = setup(canvas);
    if (!ctx) {
      setFailed(true);
      return;
    }
    const { gl, u, dispose } = ctx;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let frame = 0;
    let visible = true;
    let quality = 1;
    let slowMs = 0;
    let frames = 0;
    let last = 0;
    let time = 0;
    let flashAt = 0.35;
    let lastMove = -10;
    const target = { x: -0.5, y: 0.35 };
    const light = { x: -1.6, y: 0.5 };

    const resize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const scale = Math.min(dpr, Math.sqrt(MAX_PIXELS / Math.max(1, w * h))) * quality;
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (reduced) draw();
    };

    const draw = () => {
      const wide = canvas.width > canvas.height;
      const travel = stage.offsetHeight - window.innerHeight;
      const zoom = reduced || travel <= 0 ? 0 : Math.min(1, Math.max(0, -stage.getBoundingClientRect().top / travel));
      const age = time - flashAt;
      const flash = reduced || age < 0 ? 0 : Math.exp(-age * 2.4) * Math.min(1, age * 30);
      gl.uniform2f(u.uRes, canvas.width, canvas.height);
      gl.uniform2f(u.uLight, light.x, light.y);
      gl.uniform2f(u.uShift, wide ? 0.32 : 0, wide ? 0.02 : 0.2);
      gl.uniform1f(u.uDist, wide ? 3.9 : 4.1);
      gl.uniform1f(u.uTime, time);
      gl.uniform1f(u.uZoom, zoom);
      gl.uniform1f(u.uFlash, flash);
      gl.uniform1f(u.uWave, Math.max(0, age) * 1.5);
      gl.uniform1f(u.uPower, reduced ? 1 : Math.min(1, Math.max(0, (time - 0.35) * 1.4)));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const tick = (now: number) => {
      const ms = last ? now - last : 16;
      last = now;
      const dt = Math.min(ms, 120) / 1000;
      time += dt;

      // 重い端末では解像度を自動で下げる
      if (ms < 100) {
        slowMs += ms;
        if (++frames === 40) {
          if (slowMs / frames > 24 && quality > 0.55) {
            quality *= 0.78;
            resize();
          }
          slowMs = frames = 0;
        }
      }

      // 操作がないときは光がゆっくり往復する
      if (time - lastMove > 2.5) {
        target.x = Math.sin(time * 0.45 - 1.2) * 0.75;
        target.y = 0.2 + Math.sin(time * 0.33) * 0.3;
      }
      const k = 1 - Math.exp(-dt * 4.5);
      light.x += (target.x - light.x) * k;
      light.y += (target.y - light.y) * k;
      draw();
      frame = visible ? requestAnimationFrame(tick) : 0;
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      target.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      target.y = 1 - ((e.clientY - r.top) / r.height) * 2;
      lastMove = time;
    };
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest("a,button")) return;
      flashAt = time;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    let io: IntersectionObserver | undefined;
    if (!reduced) {
      io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !frame) {
          last = 0;
          frame = requestAnimationFrame(tick);
        }
      });
      io.observe(canvas);
      stage.addEventListener("pointermove", onMove);
      stage.addEventListener("click", onClick);
    } else {
      light.x = -0.35;
      light.y = 0.3;
      draw();
    }

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io?.disconnect();
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("click", onClick);
      dispose();
    };
  }, []);

  if (failed) {
    return (
      <div aria-hidden className="absolute inset-0 flex items-start justify-center pt-24 text-[70vmin] font-black leading-none text-ink-700 md:justify-end md:pr-[6vw]">
        美
      </div>
    );
  }
  return <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />;
}

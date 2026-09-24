"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { useThemeClass } from "@/components/home/use-theme-class";

/* Hero 背後那層飄動的線。
 *
 * 波形與輝光的數學取自 reactbits 的 Floating Lines
 * （https://reactbits.dev/backgrounds/floating-lines，
 *  Copyright (c) 2026 David Haz，MIT + Commons Clause —— 放進自家網站是明確允許的，
 *  不能轉賣元件本身）。上游是 three.js 的片段著色器；這裡用 canvas 2D 重寫，沒有新
 *  增依賴 —— 為了一塊背景裝飾把整個 WebGL 引擎拉進 bundle 並不划算，而這個效果的
 *  幾何本來就單純。重寫的另一個好處是顏色接得到品牌 token，跟著亮暗模式走。
 *
 * 照抄的是上游的數學：
 *   amp = sin(offset + t·0.2) · 0.3        振幅自己也在呼吸，線才不會像跑馬燈
 *   y   = sin(x + offset + t·0.1) · amp    整組緩慢往同一個方向流
 *   每一組再整體旋轉一個角度，三組交叉才有層次
 *
 * 輝光上游是 0.0175/|d| 的倒數衰減；canvas 沒有那個，改成同一條線描三次（寬而淡 →
 * 細而亮）。
 *
 * 景深（後面的線比較糊）用 CSS 的 filter 疊在畫布上，一組線一張畫布。不能用
 * canvas 的 ctx.filter：那是 CPU 光柵化、每一幀重算，量過是每幀 72.5ms 配 48 個長
 * 任務（≈14fps）；分層交給 GPU 之後回到 16.7ms、零長任務。
 *
 * 亮色模式不能用加算混色：加算只會讓淺底更白，線直接消失。改成一般混色配半透明的
 * 深色線 —— 同一組幾何，兩個模式各自看得見。 */

type Band = {
  lines: number;
  /** 線與線之間的距離（單位座標）。 */
  gap: number;
  /** 整組的旋轉，弧度。 */
  rotate: number;
  /** 整組在垂直方向的位置。 */
  y: number;
  /** 相位起點，決定這一組跟別組不同步。 */
  phase: number;
  /** 景深：越後面的一組越糊（CSS 的 blur 半徑，px）。 */
  blur: number;
  /** 越後面越淡，配合模糊一起把它推遠。 */
  dim: number;
};

/* 由後往前 —— 陣列順序就是景深順序，也是疊放順序。 */
const BANDS: Band[] = [
  { lines: 7, gap: 0.1, rotate: -0.42, y: -0.5, phase: 1.0, blur: 5, dim: 0.55 },
  { lines: 9, gap: 0.09, rotate: 0.12, y: 0.05, phase: 2.0, blur: 2, dim: 0.8 },
  { lines: 6, gap: 0.11, rotate: 0.46, y: 0.62, phase: 1.5, blur: 0, dim: 1 },
];

/** 三組線交會的位置。0.5 是正中間 —— 那正好落在標題上，會吃掉可讀性，所以推到偏
 *  右。左邊剩下的是散開的尾巴，配合遮罩淡掉就不擋字了。 */
const ORIGIN_X = 0.72;

/** 一條線上取幾個點。60 個點在這個振幅下已經看不出是折線。 */
const SEGMENTS = 60;

export function FloatingLines({ className }: { className?: string }) {
  const layerRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const theme = useThemeClass();
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvases = layerRefs.current.slice(0, BANDS.length);
    if (canvases.some((node) => !node)) return;
    const contexts = canvases.map((node) => node!.getContext("2d"));
    if (contexts.some((ctx) => !ctx)) return;
    const layers = contexts as CanvasRenderingContext2D[];

    const root = getComputedStyle(document.documentElement);
    const dark = theme !== "light";
    // 線的顏色就是品牌色階，不是另外挑的一組。
    const stops = [
      root.getPropertyValue(dark ? "--brand-active-dark" : "--brand-btn-to").trim() || "#8d80ef",
      root.getPropertyValue(dark ? "--brand-active-tint" : "--brand-syncrobotic").trim() || "#dcd6ff",
    ];

    // 每條線描三次：寬而淡打底，細而亮收尾。由外往內疊出輝光。
    const passes = dark
      ? [
          { width: 7, alpha: 0.05 },
          { width: 3, alpha: 0.1 },
          { width: 1, alpha: 0.42 },
        ]
      : [
          { width: 6, alpha: 0.05 },
          { width: 2.5, alpha: 0.09 },
          { width: 1, alpha: 0.22 },
        ];

    let width = 0;
    let height = 0;
    let frame = 0;
    let running = true;

    const resize = () => {
      const rect = canvases[0]!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      for (const [index, canvas] of canvases.entries()) {
        canvas!.width = Math.round(width * dpr);
        canvas!.height = Math.round(height * dpr);
        layers[index].setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    const draw = (time: number) => {
      const t = time / 1000;
      const scale = height / 2;
      // 原點偏右之後，線要畫得比畫布對角線還長，旋轉完才不會在角落露出端點。
      const reach = (Math.hypot(width, height) / scale) * 0.9;

      for (const [index, band] of BANDS.entries()) {
        const ctx = layers[index];
        ctx.clearRect(0, 0, width, height);
        // 深色用加算（線交疊的地方會更亮，那是輝光該有的樣子）；亮色用一般混色。
        ctx.globalCompositeOperation = dark ? "lighter" : "source-over";
        ctx.save();
        ctx.translate(width * ORIGIN_X, height / 2);
        ctx.rotate(band.rotate);

        for (let i = 0; i < band.lines; i++) {
          const offset = band.phase + 0.2 * i;
          const amp = Math.sin(offset + t * 0.2) * 0.3;
          const base = band.y + band.gap * i;
          const mix = band.lines > 1 ? i / (band.lines - 1) : 0;

          ctx.beginPath();
          for (let s = 0; s <= SEGMENTS; s++) {
            const x = -reach + (s / SEGMENTS) * reach * 2;
            const y = Math.sin(x + offset + t * 0.1) * amp + base;
            const px = x * scale;
            const py = y * scale;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }

          ctx.strokeStyle = stops[mix < 0.5 ? 0 : 1];
          for (const pass of passes) {
            ctx.globalAlpha = pass.alpha * band.dim;
            ctx.lineWidth = pass.width;
            ctx.stroke();
          }
        }

        ctx.restore();
        ctx.globalAlpha = 1;
      }
    };

    const loop = (time: number) => {
      if (!running) return;
      draw(time);
      frame = requestAnimationFrame(loop);
    };

    resize();

    if (reduced) {
      // 不動的人看到的是同一張圖的靜止畫面，不是空白。
      draw(0);
      const observer = new ResizeObserver(() => {
        resize();
        draw(0);
      });
      observer.observe(canvases[0]!);
      return () => observer.disconnect();
    }

    frame = requestAnimationFrame(loop);

    const observer = new ResizeObserver(resize);
    observer.observe(canvases[0]!);

    // 捲出畫面或切到別的分頁就停 —— 沒人在看的時候不該還在算。
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) {
        running = true;
        frame = requestAnimationFrame(loop);
      } else if (!entry.isIntersecting) {
        running = false;
        cancelAnimationFrame(frame);
      }
    });
    io.observe(canvases[0]!);

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(frame);
      } else if (!running) {
        running = true;
        frame = requestAnimationFrame(loop);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [theme, reduced]);

  return (
    <div aria-hidden="true" className={className}>
      {BANDS.map((band, index) => (
        <canvas
          key={index}
          ref={(node) => {
            layerRefs.current[index] = node;
          }}
          className="absolute inset-0 size-full"
          style={band.blur ? { filter: `blur(${band.blur}px)` } : undefined}
        />
      ))}
    </div>
  );
}

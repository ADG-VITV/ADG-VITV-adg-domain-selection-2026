"use client";

import { useEffect, useRef, useState } from "react";

type CursorState = "default" | "interactive" | "card";

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, label[for]';

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);

  const trailRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const finePointerQuery = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    );
    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const evaluateCapability = () => {
      const hasTouchOnly =
        !finePointerQuery.matches ||
        (navigator.maxTouchPoints > 0 && !finePointerQuery.matches);
      setEnabled(!hasTouchOnly && !reducedMotionQuery.matches);
    };

    evaluateCapability();

    const handleTouchDisable = () => {
      setEnabled(false);
    };

    finePointerQuery.addEventListener("change", evaluateCapability);
    reducedMotionQuery.addEventListener("change", evaluateCapability);
    window.addEventListener("touchstart", handleTouchDisable, { passive: true });

    return () => {
      finePointerQuery.removeEventListener("change", evaluateCapability);
      reducedMotionQuery.removeEventListener("change", evaluateCapability);
      window.removeEventListener("touchstart", handleTouchDisable);
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove("adg-custom-cursor");
      document.documentElement.style.setProperty("--cursor-opacity", "0");
      document.documentElement.style.setProperty("--parallax-x", "0px");
      document.documentElement.style.setProperty("--parallax-y", "0px");
      return;
    }

    document.body.classList.add("adg-custom-cursor");

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let dotX = targetX;
    let dotY = targetY;
    let ringX = targetX;
    let ringY = targetY;
    let trailX = targetX;
    let trailY = targetY;
    let isVisible = false;
    let rafId: number | null = null;
    let currentState: CursorState = "default";

    const setVisibility = (visible: boolean) => {
      isVisible = visible;
      const opacity = visible ? "1" : "0";
      document.documentElement.style.setProperty("--cursor-opacity", opacity);
      if (dotRef.current) dotRef.current.style.opacity = opacity;
      if (ringRef.current) ringRef.current.style.opacity = opacity;
      if (trailRef.current) trailRef.current.style.opacity = visible ? "0.9" : "0";
    };

    const setCursorState = (nextState: CursorState) => {
      if (nextState === currentState) return;
      currentState = nextState;
      if (ringRef.current) ringRef.current.dataset.state = nextState;
      if (dotRef.current) dotRef.current.dataset.state = nextState;
    };

    const updatePositions = () => {
      dotX += (targetX - dotX) * 0.55;
      dotY += (targetY - dotY) * 0.55;
      ringX += (targetX - ringX) * 0.2;
      ringY += (targetY - ringY) * 0.2;
      trailX += (targetX - trailX) * 0.11;
      trailY += (targetY - trailY) * 0.11;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotX}px, ${dotY}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      if (trailRef.current) {
        trailRef.current.style.transform = `translate3d(${trailX}px, ${trailY}px, 0)`;
      }

      document.documentElement.style.setProperty("--cursor-x", `${trailX}px`);
      document.documentElement.style.setProperty("--cursor-y", `${trailY}px`);

      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      const parallaxX = ((trailX / vw - 0.5) * -22).toFixed(2);
      const parallaxY = ((trailY / vh - 0.5) * -14).toFixed(2);
      document.documentElement.style.setProperty("--parallax-x", `${parallaxX}px`);
      document.documentElement.style.setProperty("--parallax-y", `${parallaxY}px`);

      const settled =
        Math.abs(targetX - trailX) < 0.15 &&
        Math.abs(targetY - trailY) < 0.15 &&
        Math.abs(targetX - ringX) < 0.15 &&
        Math.abs(targetY - ringY) < 0.15;

      if (!settled && isVisible) {
        rafId = window.requestAnimationFrame(updatePositions);
      } else {
        rafId = null;
      }
    };

    const scheduleFrame = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updatePositions);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") {
        return;
      }

      const target = e.target as HTMLElement | null;
      if (target?.tagName === "IFRAME") {
        setVisibility(false);
        return;
      }

      targetX = e.clientX;
      targetY = e.clientY;

      if (!isVisible) {
        dotX = targetX;
        dotY = targetY;
        ringX = targetX;
        ringY = targetY;
        trailX = targetX;
        trailY = targetY;
        setVisibility(true);
      }

      if (target?.closest('[data-cursor="card"]')) {
        setCursorState("card");
      } else if (target?.closest(INTERACTIVE_SELECTOR)) {
        setCursorState("interactive");
      } else {
        setCursorState("default");
      }

      scheduleFrame();
    };

    const handlePointerDown = () => {
      if (ringRef.current) ringRef.current.dataset.pressed = "true";
    };

    const handlePointerUp = () => {
      if (ringRef.current) ringRef.current.dataset.pressed = "false";
    };

    const handlePointerLeave = () => {
      setVisibility(false);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    window.addEventListener("blur", handlePointerLeave);

    return () => {
      document.body.classList.remove("adg-custom-cursor");
      document.documentElement.style.setProperty("--cursor-opacity", "0");
      document.documentElement.style.setProperty("--parallax-x", "0px");
      document.documentElement.style.setProperty("--parallax-y", "0px");
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      document.removeEventListener("mouseleave", handlePointerLeave);
      window.removeEventListener("blur", handlePointerLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="adg-cursor-layer" aria-hidden="true">
      <div
        ref={trailRef}
        className="adg-cursor-trail"
        style={{ opacity: 0 }}
      />
      <div
        ref={ringRef}
        className="adg-cursor-ring"
        data-state="default"
        data-pressed="false"
        style={{ opacity: 0 }}
      />
      <div
        ref={dotRef}
        className="adg-cursor-dot"
        data-state="default"
        style={{ opacity: 0 }}
      />
    </div>
  );
}

"use client";
// 버튼 리플: data-ripple 속성이 있는 요소를 누르면, 누른 자리에서 원이 퍼진다(600ms).
// 화면 전체에 하나만 두고(AppShell), 각 버튼에는 data-ripple만 붙인다.
// 움직임 줄이기 설정을 켠 사용자에게는 보여 주지 않는다.
import { useEffect } from "react";

export default function RippleEffect() {
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function handlePointerDown(event: PointerEvent) {
      if (reduceMotion.matches || !(event.target instanceof Element)) return;
      const host = event.target.closest<HTMLElement>("[data-ripple]");
      if (!host || host.matches(":disabled")) return;

      const rect = host.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2;
      const dot = document.createElement("span");
      dot.className = "ripple-dot";
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.left = `${event.clientX - rect.left - size / 2}px`;
      dot.style.top = `${event.clientY - rect.top - size / 2}px`;
      host.appendChild(dot);
      window.setTimeout(() => dot.remove(), 650);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  return null;
}

"use client";
// 카드 스크롤 페이드인: 화면에 들어오면 아래(32px)에서 제자리로 올라오며 나타난다. 한 번만.
// index를 주면 카드마다 100ms씩 늦게 시작한다(최대 300ms).
import { useEffect, useRef, useState, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  index?: number;
  className?: string;
};

export default function Reveal({ children, index = 0, className = "" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -40px 0px" }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${visible ? "is-visible" : ""} ${className}`}
      style={{ transitionDelay: `${Math.min(index, 3) * 100}ms` }}
    >
      {children}
    </div>
  );
}

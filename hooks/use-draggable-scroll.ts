"use client";

import { useRef, useState, useCallback, useEffect } from "react";

interface UseDraggableScrollReturn {
  /** Attach to the scrollable container element */
  containerRef: React.RefObject<HTMLDivElement | null>;
  /** Whether the user just dragged (vs. clicked) — use to suppress click handlers */
  didDrag: React.RefObject<boolean>;
  canScrollLeft: boolean;
  canScrollRight: boolean;
  /** Re-evaluate scroll edge state — call after content changes or deferred renders */
  checkScroll: () => void;
  onMouseDown: (e: React.MouseEvent) => void;
  onMouseMove: (e: React.MouseEvent) => void;
  onMouseUp: () => void;
}

/**
 * Provides mouse-drag horizontal scrolling for a container ref.
 * Also tracks scroll edge state for rendering left/right indicator arrows.
 *
 * Usage:
 *   const { containerRef, didDrag, canScrollLeft, canScrollRight,
 *           onMouseDown, onMouseMove, onMouseUp } = useDraggableScroll();
 *
 *   <div ref={containerRef} onMouseDown={onMouseDown} onMouseMove={onMouseMove}
 *        onMouseUp={onMouseUp} onMouseLeave={onMouseUp}>
 *     {children}
 *   </div>
 */
export function useDraggableScroll(): UseDraggableScrollReturn {
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollLeftValue = useRef(0);
  const didDrag = useRef(false);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = useCallback(() => {
    if (!containerRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = containerRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
  }, []);

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, [checkScroll]);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    isDragging.current = true;
    didDrag.current = false;
    startX.current = e.pageX - (containerRef.current?.offsetLeft || 0);
    scrollLeftValue.current = containerRef.current?.scrollLeft || 0;
  }, []);

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging.current || !containerRef.current) return;
    const x = e.pageX - containerRef.current.offsetLeft;
    const walk = x - startX.current;
    if (Math.abs(walk) > 5) didDrag.current = true;
    containerRef.current.scrollLeft = scrollLeftValue.current - walk;
    checkScroll();
  }, [checkScroll]);

  const onMouseUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  return { containerRef, didDrag, canScrollLeft, canScrollRight, checkScroll, onMouseDown, onMouseMove, onMouseUp };
}

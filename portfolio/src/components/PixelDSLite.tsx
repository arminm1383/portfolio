"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import DSScreen from "./DSScreen";
import { DSComingSoonScreen, DSStayTunedScreen } from "./DSScreenPlaceholders";

export interface PixelDSLiteProps {
  /** Open automatically once after mounting. The console always starts closed. */
  autoOpen?: boolean;
  className?: string;
  style?: CSSProperties;
  /** Content of the lid's display (a <DSScreen screen="top">). Defaults to the coming-soon placeholder. */
  topScreen?: ReactNode;
  /** Content of the base's display (a <DSScreen screen="bottom">). Defaults to the stay-tuned placeholder. */
  bottomScreen?: ReactNode;
}

// Embedded 576 × 552 pixel-art shell. The two faces meet at source row 272.
const shellArtwork = "data:image/png;base64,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";
const hingePosition = "49.27536232%";
const closedAngle = -144;
const openAngle = 10;
const ease: [number, number, number, number] = [0.4, 0, 0.2, 1];

const styles = `
  .pixel-ds-animation {
    position: relative;
    width: 100%;
    max-width: 27rem;
    aspect-ratio: 576 / 552;
    container-type: inline-size;
    isolation: isolate;
  }
  .pixel-ds-animation__scene {
    position: absolute;
    inset: 0;
    perspective: 225cqw;
    perspective-origin: 50% 48%;
    pointer-events: none;
  }
  .pixel-ds-animation__model {
    --pixel: calc(100cqw / 576);
    position: absolute;
    inset: 0;
    /* Keep the projected lid within its container at every hinge angle. */
    transform: scale(.82);
    transform-style: preserve-3d;
  }
  .pixel-ds-animation__base,
  .pixel-ds-animation__lid {
    position: absolute;
    inset-inline: 0;
    transform-style: preserve-3d;
  }
  .pixel-ds-animation__base {
    inset-block: ${hingePosition} 0;
    transform-origin: 50% 0;
    transform: rotateX(34deg);
  }
  .pixel-ds-animation__lid {
    inset-block: 0 calc(100% - ${hingePosition});
    transform-origin: 50% 100%;
  }
  .pixel-ds-animation__face {
    position: absolute;
    inset: 0;
    overflow: hidden;
    backface-visibility: hidden;
  }
  .pixel-ds-animation__base-face {
    transform: translateZ(calc(2 * var(--pixel)));
  }
  .pixel-ds-animation__art {
    display: block;
    position: absolute;
    inset-inline-start: 0;
    width: 100%;
    height: auto;
    max-width: none;
    image-rendering: pixelated;
    user-select: none;
  }
  .pixel-ds-animation__base-face .pixel-ds-animation__art { bottom: 0; }
  .pixel-ds-animation__lid-face .pixel-ds-animation__art { top: 0; }
  .pixel-ds-animation__base-edge {
    position: absolute;
    inset: 0 0 auto;
    height: calc(9 * var(--pixel));
    inset-block-start: 97.4%;
    transform: rotateX(-90deg);
    transform-origin: 50% 0;
    clip-path: polygon(6% 0, 94% 0, 94% 45%, 93% 45%, 93% 100%, 7% 100%, 7% 45%, 6% 45%);
    background: linear-gradient(#aeb4c0 0 20%, #858d9a 20% 73%, #616873 73%);
  }
  .pixel-ds-animation__cover {
    --edge-shape: polygon(
      1.5% 0, 98.5% 0, 98.5% 2%, 99% 2%, 99% 5%, 99.5% 5%,
      99.5% 90%, 99% 90%, 99% 94%, 98.4% 94%, 98.4% 97%, 97% 97%,
      97% 99%, 3% 99%, 3% 97%, 1.6% 97%, 1.6% 94%, 1% 94%, 1% 90%,
      0.5% 90%, 0.5% 5%, 1% 5%, 1% 2%, 1.5% 2%
    );
    transform: rotateX(180deg) translateZ(calc(7 * var(--pixel)));
    clip-path: var(--edge-shape);
    background: #737b88;
  }
  .pixel-ds-animation__cover::before {
    content: "";
    position: absolute;
    inset: calc(2 * var(--pixel)) calc(2 * var(--pixel)) calc(3 * var(--pixel));
    clip-path: var(--edge-shape);
    background: linear-gradient(150deg, #edf0f4 0%, #d5dae3 38%, #bec5d1 100%);
    box-shadow: inset 0 calc(3 * var(--pixel)) #f4f6f8;
  }
  .pixel-ds-animation__mark {
    position: absolute;
    inset: 0;
    display: grid;
    place-content: center;
    grid-template-columns: repeat(2, calc(20 * var(--pixel)));
    gap: calc(4 * var(--pixel));
  }
  .pixel-ds-animation__mark span {
    height: calc(15 * var(--pixel));
    box-shadow: inset 0 calc(2 * var(--pixel)) #a4acbb,
      inset calc(2 * var(--pixel)) 0 #a4acbb,
      inset calc(-2 * var(--pixel)) calc(-2 * var(--pixel)) #e7eaf1;
  }
  .pixel-ds-animation__mark span:first-child { translate: 0 calc(4 * var(--pixel)); }
  .pixel-ds-animation__trigger {
    appearance: none;
    position: absolute;
    inset: 0;
    border: 0;
    border-radius: 0.5rem;
    background: transparent;
    cursor: pointer;
  }
  .pixel-ds-animation__trigger:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 4px;
  }
`;

export function PixelDSLite({
  autoOpen = true,
  className,
  style,
  topScreen = <DSComingSoonScreen />,
  bottomScreen = <DSStayTunedScreen />,
}: PixelDSLiteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!autoOpen || hasInteracted || prefersReducedMotion) return;

    const timer = window.setTimeout(() => setIsOpen(true), 450);
    return () => window.clearTimeout(timer);
  }, [autoOpen, hasInteracted, prefersReducedMotion]);

  const transition = { duration: prefersReducedMotion ? 0 : isOpen ? 0.88 : 0.68, ease };
  const label = isOpen ? "Close Nintendo DS Lite" : "Open Nintendo DS Lite";

  return (
    <div className={["pixel-ds-animation", className].filter(Boolean).join(" ")} style={style}>
      <style>{styles}</style>
      <motion.div
        aria-hidden="true"
        className="pixel-ds-animation__scene"
        initial={false}
        animate={{ y: isOpen ? "-1%" : "-24%" }}
        transition={transition}
      >
        <div className="pixel-ds-animation__model">
          <div className="pixel-ds-animation__base">
            <div className="pixel-ds-animation__base-edge" />
            <div className="pixel-ds-animation__face pixel-ds-animation__base-face">
              <img className="pixel-ds-animation__art" src={shellArtwork} alt="" draggable={false} />
              <DSScreen screen="bottom">{bottomScreen}</DSScreen>
            </div>
          </div>
          <motion.div
            className="pixel-ds-animation__lid"
            initial={false}
            animate={{ rotateX: isOpen ? openAngle : closedAngle }}
            transition={transition}
          >
            <div className="pixel-ds-animation__face pixel-ds-animation__lid-face">
              <img className="pixel-ds-animation__art" src={shellArtwork} alt="" draggable={false} />
              <DSScreen screen="top">{topScreen}</DSScreen>
            </div>
            <div className="pixel-ds-animation__face pixel-ds-animation__cover">
              <div className="pixel-ds-animation__mark"><span /><span /></div>
            </div>
          </motion.div>
        </div>
      </motion.div>
      <button
        className="pixel-ds-animation__trigger"
        type="button"
        aria-label={label}
        onClick={() => {
          setHasInteracted(true);
          setIsOpen((open) => !open);
        }}
      />
    </div>
  );
}

export default PixelDSLite;

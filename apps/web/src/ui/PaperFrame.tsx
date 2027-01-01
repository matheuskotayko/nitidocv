import { useEffect, useRef, useState } from "react";

/** A4 in CSS pixels. */
const PAPER_WIDTH = 794;
const PAPER_HEIGHT = 1123;

interface PaperFrameProps {
  html: string;
  title: string;
}

/**
 * A page at the size of the paper, scaled to the room it has. The lines never break in another
 * place because of a narrow window.
 *
 * @example <PaperFrame html={html} title="Resume preview" />
 */
export default function PaperFrame({ html, title }: PaperFrameProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [pageHeight, setPageHeight] = useState(PAPER_HEIGHT);

  useEffect(() => {
    const observer = new ResizeObserver(([box]) => {
      if (box) setScale(box.contentRect.width / PAPER_WIDTH);
    });
    observer.observe(boxRef.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={boxRef}
      className="overflow-hidden bg-white"
      style={{ height: pageHeight * scale }}
    >
      <iframe
        title={title}
        srcDoc={html}
        sandbox="allow-same-origin"
        onLoad={(event) => {
          const page = event.currentTarget.contentDocument?.body;
          setPageHeight(Math.max(page?.scrollHeight ?? 0, PAPER_HEIGHT));
        }}
        className="block origin-top-left"
        style={{
          width: PAPER_WIDTH,
          height: pageHeight,
          transform: `scale(${scale})`,
        }}
      />
    </div>
  );
}

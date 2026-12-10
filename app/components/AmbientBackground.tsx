"use client";

const WATERMARK_ROWS = Array.from({ length: 14 }, (_, index) => ({
  id: index,
  tone: index % 3,
  offset: index % 4,
}));

const ROW_PHRASES = [0, 1, 2, 3];

export default function AmbientBackground() {
  return (
    <div className="adg-ambient-bg" aria-hidden="true">
      <div className="adg-watermark-parallax">
        <div className="adg-watermark-float">
          <div className="adg-watermark-stage">
            {WATERMARK_ROWS.map((row) => (
              <div
                key={row.id}
                className={`adg-watermark-row adg-watermark-offset-${row.offset}`}
                data-tone={row.tone}
              >
                {ROW_PHRASES.map((phraseIndex) => (
                  <span key={phraseIndex}>ADVANCED DEVELOPER&apos;S GROUP</span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="adg-cursor-spotlight" />
      <div className="adg-ambient-vignette" />
    </div>
  );
}

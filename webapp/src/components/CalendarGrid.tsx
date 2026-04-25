import * as React from "react";
import { buildDays } from "@/lib/calendar";
import { applyGlobalModifiers, readableTextOn } from "@/lib/colors";
import { CalendarConfig, MonthIdx } from "@/lib/types";

const DAY_HEADERS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

type Props = { config: CalendarConfig };

export const CalendarGrid = React.forwardRef<HTMLDivElement, Props>(({ config }, ref) => {
  const { layout, colors, range } = config;
  const days = React.useMemo(() => buildDays(range.start, range.end), [range.start, range.end]);

  const cellColor = (m: MonthIdx) =>
    applyGlobalModifiers(
      colors.monthColors[m] ?? "hsl(0, 0%, 96%)",
      {
        satDelta: colors.saturationOffset,
        lightDelta: colors.lightnessOffset,
        opacity: colors.opacity,
      }
    );

  return (
    <div
      ref={ref}
      style={{
        width: layout.pageWidth,
        background: "#ffffff",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        color: "#1a1a1a",
      }}
    >
      {layout.showHeader && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            borderBottom: "1px solid rgba(0,0,0,0.12)",
            background: "#ffffff",
          }}
        >
          {DAY_HEADERS.map((d) => (
            <div
              key={d}
              style={{
                padding: "14px 0 12px",
                textAlign: "center",
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: "0.1em",
                color: "#6b6b6b",
              }}
            >
              {d}
            </div>
          ))}
        </div>
      )}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)" }}>
        {days.map((day, i) => {
          const bg = cellColor(day.monthIdx);
          const fg = readableTextOn(bg);
          const isLastCol = (i + 1) % 7 === 0;
          return (
            <div
              key={i}
              style={{
                height: layout.cellHeight,
                borderRight: isLastCol ? "none" : `${layout.borderWidth}px solid ${layout.borderColor}`,
                borderBottom: `${layout.borderWidth}px solid ${layout.borderColor}`,
                borderRadius: layout.borderRadius,
                padding: `${layout.cellPadding}px 0 0`,
                background: bg,
                color: fg,
              }}
            >
              <span
                style={{
                  display: "block",
                  textAlign: "center",
                  fontSize: layout.fontSize,
                  fontWeight: 500,
                }}
              >
                {layout.showMonthLabel && day.isMonthStart ? (
                  <>
                    <span style={{ opacity: 0.7, fontWeight: 600, marginRight: 4 }}>
                      {day.label.split(" ")[0]}
                    </span>
                    {day.label.split(" ")[1]}
                  </>
                ) : day.isMonthStart ? (
                  day.label.split(" ")[1]
                ) : (
                  day.label
                )}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
});
CalendarGrid.displayName = "CalendarGrid";

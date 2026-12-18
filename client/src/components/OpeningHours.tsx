import { useState } from "react";
import { Clock3, ChevronDown, ChevronUp } from "lucide-react";

interface OpeningHour {
  day: string;
  open: string;
  close: string;
}

interface OpeningHoursProps {
  openingHours: OpeningHour[];
}

export function OpeningHours({ openingHours }: OpeningHoursProps) {
  const [showAll, setShowAll] = useState(false);

  const now = new Date();
  const today = now
    .toLocaleDateString("en-US", { weekday: "long" })
    .toLowerCase();
  const currentTime = now.getHours() * 60 + now.getMinutes();

  const todayHours = openingHours.find(
    hour => hour.day.toLowerCase() === today
  );

  const isOpen = todayHours
    ? (() => {
        const [openHour, openMinute] = todayHours.open.split(":").map(Number);
        const [closeHour, closeMinute] = todayHours.close
          .split(":")
          .map(Number);
        const openTime = openHour * 60 + openMinute;
        const closeTime = closeHour * 60 + closeMinute;
        if (closeTime <= openTime) {
          return currentTime >= openTime || currentTime < closeTime;
        }
        return currentTime >= openTime && currentTime < closeTime;
      })()
    : false;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Clock3 className="size-4 shrink-0 text-muted-foreground" />
        <div className="flex flex-wrap items-center gap-2">
          {todayHours ? (
            <span className="text-sm">
              <span className="font-medium capitalize">{today}</span>{" "}
              {todayHours.open} – {todayHours.close}
            </span>
          ) : (
            <span className="text-sm text-muted-foreground">
              No hours available
            </span>
          )}

          {todayHours && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                isOpen
                  ? "bg-brand-soft text-brand-text"
                  : "bg-destructive/10 text-destructive"
              }`}
            >
              <span
                className={`size-1.5 rounded-full ${
                  isOpen ? "bg-[color:var(--brand)]" : "bg-destructive"
                }`}
              />
              {isOpen ? "Open now" : "Closed"}
            </span>
          )}
        </div>

        {openingHours.length > 0 && (
          <button
            type="button"
            onClick={() => setShowAll(value => !value)}
            aria-expanded={showAll}
            aria-label={showAll ? "Hide weekly hours" : "Show weekly hours"}
            className="ml-auto inline-flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            {showAll ? (
              <ChevronUp className="size-4" />
            ) : (
              <ChevronDown className="size-4" />
            )}
          </button>
        )}
      </div>

      {showAll && (
        <div className="space-y-1 pl-6">
          {openingHours.map(hour => {
            const isToday = hour.day.toLowerCase() === today;
            return (
              <div
                key={hour.day}
                className={`flex items-center justify-between rounded-md px-2 py-1 text-sm ${
                  isToday ? "bg-accent font-medium" : "text-muted-foreground"
                }`}
              >
                <span className="flex items-center gap-2 capitalize">
                  {hour.day}
                  {isToday && (
                    <span
                      className={`size-1.5 rounded-full ${
                        isOpen ? "bg-[color:var(--brand)]" : "bg-destructive"
                      }`}
                    />
                  )}
                </span>
                <span>
                  {hour.open} – {hour.close}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

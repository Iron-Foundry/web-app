import { useMemo, useState } from "react";
import { registerPage } from "@/lib/permissions";
import { cardEntries } from "@/lib/frenzyCardEntries";
import { TemplateList } from "@/components/frenzy/admin/TemplateList";
import { EventList } from "@/components/frenzy/admin/EventEditor";
import { FrenzyBroadcastField } from "@/components/frenzy/admin/FrenzyBroadcastField";
import { FrenzySubmissionFeed } from "@/components/frenzy/admin/FrenzySubmissionFeed";
import { useActiveBoard, useActiveEvent } from "@/hooks/useFrenzy";
import { useEvent, useEvents } from "@/hooks/useFrenzyEvents";

registerPage({
  id: "frenzy.admin",
  label: "PVM Frenzy Admin",
  description: "Manage PVM Frenzy templates and events.",
});


type Tab = "templates" | "events" | "submissions";

function SubmissionsTab() {
  const { data: activeEvent } = useActiveEvent();
  const { data: events } = useEvents();

  // Prefer the active event; fall back to most recent event
  const eventId = activeEvent?.id ?? events?.[0]?.id;
  const { data: eventDetail } = useEvent(eventId ?? 0);
  const isActive = activeEvent !== undefined && eventId === activeEvent.id;
  const { data: board } = useActiveBoard(isActive);
  const items = useMemo(
    () => (isActive && board ? cardEntries(board).filter((e) => e.kind === "item") : []),
    [isActive, board],
  );

  if (!eventId) {
    return <p className="text-sm text-muted-foreground">No events found.</p>;
  }

  const teams = eventDetail?.teams ?? [];

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Showing submissions for:{" "}
        <span className="font-medium text-foreground">{eventDetail?.name ?? "Loading..."}</span>
      </p>
      <FrenzySubmissionFeed eventId={eventId} teams={teams} items={items} />
    </div>
  );
}

export function StaffFrenzyPage() {
  const [tab, setTab] = useState<Tab>("templates");

  const TAB_LABELS: Record<Tab, string> = {
    templates: "Templates",
    events: "Events",
    submissions: "Submissions",
  };

  return (
    <div className={`mx-auto w-full space-y-6 py-6 ${tab === "templates" ? "max-w-7xl" : "max-w-4xl"}`}>
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">PVM Frenzy</h1>
        <p className="text-sm text-muted-foreground">Manage scoring templates and event instances.</p>
      </div>

      <FrenzyBroadcastField />

      <div className="flex gap-2 border-b pb-0">
        {(["templates", "events", "submissions"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors -mb-px ${
              tab === t
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {TAB_LABELS[t]}
          </button>
        ))}
      </div>

      {tab === "templates" && <TemplateList />}
      {tab === "events" && <EventList />}
      {tab === "submissions" && <SubmissionsTab />}
    </div>
  );
}

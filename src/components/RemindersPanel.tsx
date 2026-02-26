import { Note } from "@/types/notes";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, BellOff, CheckCircle2, Calendar, Brain } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { saveNote } from "@/lib/storage";
import { useState } from "react";

interface RemindersPanelProps {
  dueNotes: Note[];
  notificationSupported: boolean;
  onRequestPermission: () => Promise<boolean>;
  onRefresh: () => void;
}

export function RemindersPanel({ dueNotes, notificationSupported, onRequestPermission, onRefresh }: RemindersPanelProps) {
  const navigate = useNavigate();
  const [notifEnabled, setNotifEnabled] = useState(() =>
    "Notification" in window && Notification.permission === "granted"
  );

  const handleEnable = async () => {
    const ok = await onRequestPermission();
    setNotifEnabled(ok);
  };

  const markRevised = (note: Note) => {
    const now = new Date();
    const updated: Note = {
      ...note,
      lastRevised: now.toISOString(),
      revisionDates: note.revisionDates?.filter((d) => new Date(d) > now),
      updatedAt: now.toISOString(),
    };
    saveNote(updated);
    onRefresh();
  };

  const getUrgency = (note: Note): "overdue" | "today" | "upcoming" => {
    const now = new Date();
    const earliest = note.revisionDates
      ?.map((d) => new Date(d))
      .filter((d) => d <= now)
      .sort((a, b) => a.getTime() - b.getTime())[0];
    if (!earliest) return "upcoming";
    const diffHours = (now.getTime() - earliest.getTime()) / (1000 * 60 * 60);
    if (diffHours > 24) return "overdue";
    return "today";
  };

  return (
    <Card className="glass-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="font-display text-lg flex items-center gap-2">
            <Bell className="h-5 w-5 text-accent" />
            Revision Reminders
          </CardTitle>
          {notificationSupported && !notifEnabled && (
            <Button variant="outline" size="sm" onClick={handleEnable} className="gap-1.5 text-xs">
              <Bell className="h-3.5 w-3.5" />
              Enable Notifications
            </Button>
          )}
          {notifEnabled && (
            <Badge variant="outline" className="gap-1 border-success/30 text-success text-xs">
              <Bell className="h-3 w-3" /> Active
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {dueNotes.length === 0 ? (
          <div className="flex flex-col items-center py-6 text-center">
            <CheckCircle2 className="h-10 w-10 text-success/50 mb-2" />
            <p className="text-sm font-medium text-foreground">All caught up!</p>
            <p className="text-xs text-muted-foreground mt-0.5">No notes due for revision right now</p>
          </div>
        ) : (
          dueNotes.map((note) => {
            const urgency = getUrgency(note);
            return (
              <div
                key={note.id}
                className="flex items-center gap-3 rounded-lg border p-3 transition-all hover:bg-secondary/50"
              >
                <div
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                    urgency === "overdue"
                      ? "bg-destructive animate-pulse-soft"
                      : urgency === "today"
                      ? "bg-accent"
                      : "bg-muted-foreground"
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{note.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{note.subject}</Badge>
                    <span className="text-[10px] text-muted-foreground">
                      {urgency === "overdue" ? "Overdue" : urgency === "today" ? "Due today" : "Due soon"}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => navigate(`/quiz/${note.id}`)}
                    title="Review with quiz"
                  >
                    <Brain className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => navigate(`/notes/${note.id}`)}
                    title="View notes"
                  >
                    <Calendar className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-success hover:text-success"
                    onClick={() => markRevised(note)}
                    title="Mark as revised"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}

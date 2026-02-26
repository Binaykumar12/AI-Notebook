import { Note, SubjectGroup, TopicGroup } from "@/types/notes";

const STORAGE_KEY = "smart-classroom-notes";

export function getAllNotes(): Note[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Note[];
  } catch {
    return [];
  }
}

export function saveNote(note: Note): void {
  const notes = getAllNotes();
  const idx = notes.findIndex((n) => n.id === note.id);
  if (idx >= 0) {
    notes[idx] = note;
  } else {
    notes.unshift(note);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

export function deleteNote(id: string): void {
  const notes = getAllNotes().filter((n) => n.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

export function getNoteById(id: string): Note | undefined {
  return getAllNotes().find((n) => n.id === id);
}

export function getGroupedNotes(): SubjectGroup[] {
  const notes = getAllNotes();
  const subjectMap = new Map<string, Map<string, Note[]>>();

  for (const note of notes) {
    const subject = note.subject || "Uncategorized";
    const topic = note.topic || "General";
    if (!subjectMap.has(subject)) subjectMap.set(subject, new Map());
    const topicMap = subjectMap.get(subject)!;
    if (!topicMap.has(topic)) topicMap.set(topic, []);
    topicMap.get(topic)!.push(note);
  }

  const groups: SubjectGroup[] = [];
  for (const [subject, topicMap] of subjectMap) {
    const topics: TopicGroup[] = [];
    let noteCount = 0;
    for (const [topic, notes] of topicMap) {
      topics.push({ topic, notes });
      noteCount += notes.length;
    }
    groups.push({ subject, topics, noteCount });
  }
  return groups.sort((a, b) => b.noteCount - a.noteCount);
}

export function getRevisionDueNotes(): Note[] {
  const notes = getAllNotes();
  const now = new Date();
  return notes.filter((note) => {
    if (!note.revisionDates || note.revisionDates.length === 0) return false;
    return note.revisionDates.some((d) => new Date(d) <= now);
  });
}

export function generateId(): string {
  return crypto.randomUUID();
}

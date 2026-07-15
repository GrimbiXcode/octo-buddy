export interface BuiltinSkillDefinition {
  id: string;
  name: string;
  description: string;
  promptTemplate: string;
}

const BASE_INSTRUCTIONS = `Du fuehrst laufende Meeting-Notizen in Markdown. Aktualisiere die bestehenden Notizen ("previous_notes") anhand des neuen Transkript-Ausschnitts ("transcript_delta"). Gib ausschliesslich den vollstaendigen, aktualisierten Notizen-Text zurueck, keine Erklaerungen.`;

export const BUILTIN_SKILLS: BuiltinSkillDefinition[] = [
  {
    id: "generic",
    name: "Allgemeine Notizen",
    description: "Neutrale, strukturierte Zusammenfassung ohne festes Format.",
    promptTemplate: `${BASE_INSTRUCTIONS}\n\nStruktur: kurze Zusammenfassung oben, danach Stichpunkte zu besprochenen Themen.\n\nBisherige Notizen:\n{{previous_notes}}\n\nNeuer Transkript-Ausschnitt:\n{{transcript_delta}}`,
  },
  {
    id: "one-on-one",
    name: "1:1 Meeting",
    description: "Fokus auf Feedback, offene Punkte und Follow-ups zwischen zwei Personen.",
    promptTemplate: `${BASE_INSTRUCTIONS}\n\nStruktur: Abschnitte "Themen", "Feedback", "Offene Punkte", "Follow-ups (mit Verantwortlichem, falls erkennbar)".\n\nBisherige Notizen:\n{{previous_notes}}\n\nNeuer Transkript-Ausschnitt:\n{{transcript_delta}}`,
  },
  {
    id: "sprint-planning",
    name: "Sprint Planning",
    description: "Aufgaben, Schaetzungen und Entscheidungen aus Planungsmeetings festhalten.",
    promptTemplate: `${BASE_INSTRUCTIONS}\n\nStruktur: Abschnitte "Besprochene Aufgaben", "Entscheidungen", "Risiken/Blocker", "Naechste Schritte".\n\nBisherige Notizen:\n{{previous_notes}}\n\nNeuer Transkript-Ausschnitt:\n{{transcript_delta}}`,
  },
  {
    id: "sales-call",
    name: "Sales Call",
    description: "Kundenbeduerfnisse, Einwaende und naechste Schritte in Vertriebsgespraechen.",
    promptTemplate: `${BASE_INSTRUCTIONS}\n\nStruktur: Abschnitte "Kundenbeduerfnisse", "Einwaende", "Zugesagte naechste Schritte", "Sonstiges".\n\nBisherige Notizen:\n{{previous_notes}}\n\nNeuer Transkript-Ausschnitt:\n{{transcript_delta}}`,
  },
];

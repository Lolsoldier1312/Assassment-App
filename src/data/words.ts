import type { Level } from "../types";

export interface WordEntry {
  word: string;
  level: Level;
  category: string;
}

export const WORD_BANK: WordEntry[] = [
  { word: "AKTE", level: 1, category: "Alltag" },
  { word: "HAUS", level: 1, category: "Alltag" },
  { word: "BAUM", level: 1, category: "Alltag" },
  { word: "PLAN", level: 1, category: "Alltag" },
  { word: "ZEIT", level: 1, category: "Alltag" },
  { word: "LICHT", level: 1, category: "Alltag" },
  { word: "KARTE", level: 1, category: "Alltag" },
  { word: "STUHL", level: 1, category: "Alltag" },
  { word: "RADIO", level: 1, category: "Alltag" },
  { word: "KNOTEN", level: 2, category: "Alltag" },
  { word: "SIGNAL", level: 2, category: "Alltag" },
  { word: "BEWEIS", level: 2, category: "Krimi" },
  { word: "EINSATZ", level: 2, category: "Behoerde" },
  { word: "FENSTER", level: 2, category: "Alltag" },
  { word: "BERICHT", level: 2, category: "Verwaltung" },
  { word: "ZENTRUM", level: 2, category: "Alltag" },
  { word: "PROFIL", level: 2, category: "Analyse" },
  { word: "VERDACHT", level: 3, category: "Krimi" },
  { word: "ANALYTIK", level: 3, category: "Analyse" },
  { word: "PROTOKOLL", level: 3, category: "Verwaltung" },
  { word: "SICHERUNG", level: 3, category: "Behoerde" },
  { word: "BEFRAGUNG", level: 3, category: "Krimi" },
  { word: "ERMITTLER", level: 3, category: "Krimi" },
  { word: "STRATEGIE", level: 3, category: "Assessment" },
  { word: "AKTENLAGE", level: 3, category: "Verwaltung" },
  { word: "VERWALTUNG", level: 4, category: "Verwaltung" },
  { word: "DIENSTSTELLE", level: 4, category: "Behoerde" },
  { word: "AKTENZEICHEN", level: 4, category: "Verwaltung" },
  { word: "LAGEZENTRUM", level: 4, category: "Behoerde" },
  { word: "VERNEHMUNG", level: 4, category: "Krimi" },
  { word: "KONTROLLPUNKT", level: 4, category: "Behoerde" },
  { word: "FAHNDUNGSLAGE", level: 4, category: "Krimi" },
  { word: "BEWEISSICHERUNG", level: 4, category: "Krimi" },
  { word: "RISIKOBEWERTUNG", level: 5, category: "Assessment" },
  { word: "EIGNUNGSAUSWAHL", level: 5, category: "Assessment" },
  { word: "PERSONENFESTSTELLUNG", level: 5, category: "Behoerde" },
  { word: "IDENTITAETSPRUEFUNG", level: 5, category: "Behoerde" },
  { word: "SICHERHEITSUEBERPRUEFUNG", level: 5, category: "Behoerde" },
  { word: "VERDACHTSUNABHAENGIG", level: 5, category: "Krimi" },
  { word: "KRIMINALTECHNISCHE", level: 5, category: "Krimi" },
  { word: "LAGEBILDANALYSE", level: 5, category: "Analyse" },
];

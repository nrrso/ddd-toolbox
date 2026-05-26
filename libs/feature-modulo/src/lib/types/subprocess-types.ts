export enum SubProcessType {
  BETEILIGUNG_DURCHFUEHREN = 'beteiligung-durchfuehren',
  ENTSCHEIDEN_MIT_SPIELRAUM = 'entscheiden-mit-spielraum',
  ENTSCHEIDEN_OHNE_SPIELRAUM = 'entscheiden-ohne-spielraum',
  FORMELL_PRUEFEN = 'formell-pruefen',
  INFORMATION_BEREITSTELLEN = 'information-bereitstellen',
  INFORMATION_EMPFANGEN = 'information-empfangen',
  SACHVERHALT_BEARBEITEN = 'sachverhalt-bearbeiten',
  SONSTIGE_TAETIGKEIT = 'sonstige-taetigkeit',
}

export const SUBPROCESS_LABELS: Record<SubProcessType, string> = {
  [SubProcessType.BETEILIGUNG_DURCHFUEHREN]: 'Beteiligung\ndurchführen',
  [SubProcessType.ENTSCHEIDEN_MIT_SPIELRAUM]: 'Entscheiden\nmit Spielraum',
  [SubProcessType.ENTSCHEIDEN_OHNE_SPIELRAUM]: 'Entscheiden\nohne Spielraum',
  [SubProcessType.FORMELL_PRUEFEN]: 'Formell\nprüfen',
  [SubProcessType.INFORMATION_BEREITSTELLEN]: 'Information\nbereitstellen',
  [SubProcessType.INFORMATION_EMPFANGEN]: 'Information\nempfangen',
  [SubProcessType.SACHVERHALT_BEARBEITEN]: 'Sachverhalt\nbearbeiten',
  [SubProcessType.SONSTIGE_TAETIGKEIT]: 'Sonstige\nTätigkeit',
}

export const SUBPROCESS_ICONS: Record<SubProcessType, string> = {
  [SubProcessType.BETEILIGUNG_DURCHFUEHREN]: '↔️',
  [SubProcessType.ENTSCHEIDEN_MIT_SPIELRAUM]: '⚖️',
  [SubProcessType.ENTSCHEIDEN_OHNE_SPIELRAUM]: '⚖️',
  [SubProcessType.FORMELL_PRUEFEN]: '☑️',
  [SubProcessType.INFORMATION_BEREITSTELLEN]: '📤',
  [SubProcessType.INFORMATION_EMPFANGEN]: '📥',
  [SubProcessType.SACHVERHALT_BEARBEITEN]: '📝',
  [SubProcessType.SONSTIGE_TAETIGKEIT]: '✳️',
}

export const SUBPROCESS_DESCRIPTIONS: Record<SubProcessType, string> = {
  [SubProcessType.BETEILIGUNG_DURCHFUEHREN]:
    'Beteiligung von Dritten (andere Behörden, Unternehmen, Bürger) zum Austausch von Informationen.',
  [SubProcessType.ENTSCHEIDEN_MIT_SPIELRAUM]: 'Inhaltliche Prüfung mit Beurteilungs- bzw. Ermessensspielraum.',
  [SubProcessType.ENTSCHEIDEN_OHNE_SPIELRAUM]:
    'Prüfung auf inhaltliche Richtigkeit der Angaben sowie Rechtmäßigkeit hinsichtlich der Handlungsgrundlagen.',
  [SubProcessType.FORMELL_PRUEFEN]:
    'Formelle Prüfung eines Sachverhaltes, wie z.B. der Vollständigkeit, Fristeinhaltung und/oder Zuständigkeit.',
  [SubProcessType.INFORMATION_BEREITSTELLEN]:
    'Ausgang von Informationen an Dritte (Bürger, Unternehmen, andere Behörde).',
  [SubProcessType.INFORMATION_EMPFANGEN]:
    'Eingang von Informationen (z.B. Eingang eines Antragsformulars oder die telefonische Anfrage).',
  [SubProcessType.SACHVERHALT_BEARBEITEN]:
    'Aufgaben, in denen Daten/Informationen erstellt, aktualisiert, archiviert, gelöscht bzw. ausgesondert werden.',
  [SubProcessType.SONSTIGE_TAETIGKEIT]:
    'Darf nur genutzt werden, wenn kein anderer Kartentyp für die Abbildung geeignet ist.',
}

export const SUBPROCESS_SHORT_LABELS: Record<SubProcessType, string> = {
  [SubProcessType.BETEILIGUNG_DURCHFUEHREN]: 'Beteiligung durchf.',
  [SubProcessType.ENTSCHEIDEN_MIT_SPIELRAUM]: 'Entsch. m. Spielr.',
  [SubProcessType.ENTSCHEIDEN_OHNE_SPIELRAUM]: 'Entsch. o. Spielr.',
  [SubProcessType.FORMELL_PRUEFEN]: 'Formell prüfen',
  [SubProcessType.INFORMATION_BEREITSTELLEN]: 'Info bereitstellen',
  [SubProcessType.INFORMATION_EMPFANGEN]: 'Info empfangen',
  [SubProcessType.SACHVERHALT_BEARBEITEN]: 'Sachverh. bearb.',
  [SubProcessType.SONSTIGE_TAETIGKEIT]: 'Sonstige Tätigkeit',
}

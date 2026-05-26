export enum ControlType {
  START = 'start',
  ENDE = 'ende',
  ODER = 'oder',
  UND = 'und',
  WIEDERHOLUNG_BEGINN = 'wiederholung_beginn',
  WIEDERHOLUNG_ENDE = 'wiederholung_ende',
  NACHRICHT = 'nachricht',
  ZEIT = 'zeit',
}

export const CONTROL_LABELS: Record<ControlType, string> = {
  [ControlType.START]: 'Start',
  [ControlType.ENDE]: 'Ende',
  [ControlType.ODER]: 'Oder',
  [ControlType.UND]: 'Und',
  [ControlType.WIEDERHOLUNG_BEGINN]: 'Wdh. Beginn',
  [ControlType.WIEDERHOLUNG_ENDE]: 'Wdh. Ende',
  [ControlType.NACHRICHT]: 'Nachricht',
  [ControlType.ZEIT]: 'Zeit',
}

export const CONTROL_DESCRIPTIONS: Record<ControlType, string> = {
  [ControlType.START]: 'Startereignis — markiert den Beginn eines Prozesses.',
  [ControlType.ENDE]: 'Endereignis — markiert das Ende eines Prozesses.',
  [ControlType.ODER]: 'Exklusives Gateway (XOR) — genau ein Pfad wird gewählt.',
  [ControlType.UND]: 'Paralleles Gateway (AND) — alle Pfade werden gleichzeitig durchlaufen.',
  [ControlType.WIEDERHOLUNG_BEGINN]: 'Beginn einer Schleife — markiert den Anfang eines wiederholten Abschnitts.',
  [ControlType.WIEDERHOLUNG_ENDE]: 'Ende einer Schleife — markiert das Ende eines wiederholten Abschnitts.',
  [ControlType.NACHRICHT]: 'Nachricht-Zwischenereignis — Empfang oder Versand einer Nachricht.',
  [ControlType.ZEIT]: 'Zeit-Zwischenereignis — zeitbasiertes Warten oder Auslösen.',
}

export const CONTROL_SYMBOLS: Record<ControlType, string> = {
  [ControlType.START]: '▶',
  [ControlType.ENDE]: '■',
  [ControlType.ODER]: '◇',
  [ControlType.UND]: '✕',
  [ControlType.WIEDERHOLUNG_BEGINN]: '↻',
  [ControlType.WIEDERHOLUNG_ENDE]: '↺',
  [ControlType.NACHRICHT]: '✉',
  [ControlType.ZEIT]: '🕐',
}

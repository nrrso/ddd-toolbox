import { ActivityType } from './activity-types'

export interface BackSideCategory {
  label: string
  options: string[]
}

export type BackSideSchema = BackSideCategory[]

const UEBERMITTLUNGSART: BackSideCategory = {
  label: 'Übermittlungsart',
  options: ['Mündlich-persönlich', 'Mündlich-elektronisch', 'Schriftlich-postalisch', 'Schriftlich-elektronisch'],
}

const AUSFERTIGUNGSFORM: BackSideCategory = {
  label: 'Ausfertigungsform',
  options: ['Original/Urschrift', 'Ausfertigung', 'Beglaubigte Abschrift/Kopie', 'Einfache Abschrift/Kopie'],
}

const DURCHFUEHRUNGSART: BackSideCategory = {
  label: 'Durchführungsart',
  options: ['Manuell', 'Automatisch'],
}

const ZEICHNUNGSFORM: BackSideCategory = {
  label: 'Zeichnungsform',
  options: ['Analog zu erstellen', 'Digital zu erstellen'],
}

export const BACK_SIDE_CATEGORY_HINTS: Record<string, string> = {
  Übermittlungsart: 'Auf welchem Weg wird die Information übermittelt?',
  Ausfertigungsform: 'In welcher Dokumentenform liegt das Schriftstück vor?',
  Durchführungsart: 'Wird die Aktivität manuell oder automatisch durchgeführt?',
  Zeichnungsform: 'Wird das Dokument analog oder digital erstellt?',
  Ablageart: 'Wie wird das Schriftstück abgelegt oder entsorgt?',
  Bezahlart: 'Welche Zahlungsmethode wird verwendet?',
  'Entscheidung mit Spielraum': 'Welche Art von Ermessensspielraum besteht?',
  'Entscheidung ohne Spielraum': 'Welche rechtlichen Vorgaben sind zu prüfen?',
  Erfassungsart: 'Wie werden die Daten erfasst?',
  Ermittlungsart: 'Auf welchem Weg wird ermittelt?',
  Ermittlungsform: 'Wer führt die Ermittlung durch?',
  Zeichnungsart: 'Welche Art der Zeichnung wird vorgenommen?',
  Transformationsart: 'Welche Medientransformation wird durchgeführt?',
  Fortbewegungsmittel: 'Welches Verkehrsmittel wird genutzt?',
}

export const BACK_SIDE_SCHEMAS: Partial<Record<ActivityType, BackSideSchema>> = {
  [ActivityType.ABLEGEN_ABSCHLIESSEN]: [
    {
      label: 'Ablageart',
      options: ['Aufbewahren (z.d.A.)', 'Archivieren', 'Vernichten', 'Aussondern'],
    },
    AUSFERTIGUNGSFORM,
  ],
  [ActivityType.ABSTIMMEN_VEREINBAREN]: [UEBERMITTLUNGSART],
  [ActivityType.AUSLOESEN_VERFUEGEN]: [UEBERMITTLUNGSART],
  [ActivityType.BERATEN_ERLAEUTERN]: [UEBERMITTLUNGSART],
  [ActivityType.BERECHNEN_KALKULIEREN]: [DURCHFUEHRUNGSART],
  [ActivityType.BEZAHLEN]: [
    {
      label: 'Bezahlart',
      options: ['Barzahlung', 'Kartenzahlung', 'Einzugsermächtigung', 'Online-Zahlung'],
    },
  ],
  [ActivityType.ENTGEGEN_ANNEHMEN]: [UEBERMITTLUNGSART, AUSFERTIGUNGSFORM],
  [ActivityType.ENTSCHEIDEN_BEURTEILEN]: [
    {
      label: 'Entscheidung mit Spielraum',
      options: ['Beurteilungsspielraum', 'Entschließungsermessen', 'Auswahlermessen'],
    },
    {
      label: 'Entscheidung ohne Spielraum',
      options: ['Tatbestandsmerkmale', 'Rechtsfolge'],
    },
  ],
  [ActivityType.ERFASSEN_AUFNEHMEN]: [
    {
      label: 'Erfassungsart',
      options: ['Papierbasiert', 'Elektronisch-halbautomatisch', 'Elektronisch-automatisch'],
    },
  ],
  [ActivityType.ERMITTELN_RECHERCHIEREN]: [
    {
      label: 'Ermittlungsart',
      options: ['(Fern-)mündlich', 'Papierbasiert', 'Elektronisch-halbautomatisch', 'Elektronisch-automatisch'],
    },
    {
      label: 'Ermittlungsform',
      options: ['Persönlich', 'Zuhilfenahme Dritter'],
    },
  ],
  [ActivityType.ERSTELLEN_ANLEGEN]: [DURCHFUEHRUNGSART, ZEICHNUNGSFORM],
  [ActivityType.FORDERN_VERLANGEN]: [UEBERMITTLUNGSART, AUSFERTIGUNGSFORM],
  [ActivityType.FREIGEBEN_UNTERZEICHNEN]: [
    {
      label: 'Zeichnungsart',
      options: ['Mitzeichnen', 'Schlusszeichnen', 'Stempeln', 'Siegeln'],
    },
    ZEICHNUNGSFORM,
  ],
  [ActivityType.INFORMIEREN_MITTEILEN]: [UEBERMITTLUNGSART],
  [ActivityType.ORT_WECHSELN]: [
    {
      label: 'Fortbewegungsmittel',
      options: ['Dienstliches', 'Öffentliches', 'Privates'],
    },
  ],
  [ActivityType.TRANSFORMIEREN_DRUCK_SCAN]: [
    {
      label: 'Transformationsart',
      options: ['Scannen', 'Fotografieren', 'Drucken'],
    },
    DURCHFUEHRUNGSART,
  ],
  [ActivityType.UEBERMITTELN_BEKANNTGEBEN]: [UEBERMITTLUNGSART, AUSFERTIGUNGSFORM],
  [ActivityType.VERMERKEN_DOKUMENTIEREN]: [ZEICHNUNGSFORM],
  [ActivityType.VERVIELFAELTIGEN_KOPIEREN]: [DURCHFUEHRUNGSART],
  [ActivityType.ZUORDNEN_ZUWEISEN]: [UEBERMITTLUNGSART],
}

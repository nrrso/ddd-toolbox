import { Editor, StateNode, track, useEditor, useValue } from 'tldraw'
import { ReactNode, useState } from 'react'
import { cn } from '@ddd-toolbox/util'
import {
  PlayIcon,
  SquareIcon,
  SplitIcon,
  AmpersandIcon,
  RepeatIcon,
  Repeat1Icon,
  MailIcon,
  ClockIcon,
  ColumnsIcon,
} from 'lucide-react'
import { ActivityType, ACTIVITY_ICONS, ACTIVITY_SHORT_LABELS } from '../types/activity-types'
import { SubProcessType, SUBPROCESS_ICONS, SUBPROCESS_SHORT_LABELS } from '../types/subprocess-types'
import { ControlType, CONTROL_LABELS } from '../types/control-types'
import { ActivityCardToolUtil } from '../tools/activity-card-tool-util'
import { SubProcessCardToolUtil } from '../tools/subprocess-card-tool-util'
import { ControlCardToolUtil } from '../tools/control-card-tool-util'
import { SwimLaneToolUtil } from '../tools/swim-lane-tool-util'
import { NoteToolUtil } from '../tools/note-tool-util'
import { ActorToolUtil } from '../tools/actor-tool-util'

const CONTROL_ICONS: Record<ControlType, ReactNode> = {
  [ControlType.START]: <PlayIcon size={14} />,
  [ControlType.ENDE]: <SquareIcon size={14} />,
  [ControlType.ODER]: <SplitIcon size={14} />,
  [ControlType.UND]: <AmpersandIcon size={14} />,
  [ControlType.WIEDERHOLUNG_BEGINN]: <RepeatIcon size={14} />,
  [ControlType.WIEDERHOLUNG_ENDE]: <Repeat1Icon size={14} />,
  [ControlType.NACHRICHT]: <MailIcon size={14} />,
  [ControlType.ZEIT]: <ClockIcon size={14} />,
}

type Tab = 'activities' | 'subprocesses' | 'control'

const TAB_LABELS: Record<Tab, string> = {
  activities: 'Aktivitäten',
  subprocesses: 'Teilprozesse',
  control: 'Steuerung',
}

const ACTIVITY_GROUPS: { label: string; types: ActivityType[] }[] = [
  {
    label: 'Eingang',
    types: [
      ActivityType.ENTGEGEN_ANNEHMEN,
      ActivityType.IDENTIFIZIEREN_AUTHENTIFIZIEREN,
      ActivityType.SICHTEN_KENNTNISNEHMEN,
      ActivityType.ERFASSEN_AUFNEHMEN,
      ActivityType.ERMITTELN_RECHERCHIEREN,
    ],
  },
  {
    label: 'Bearbeitung',
    types: [
      ActivityType.ERSTELLEN_ANLEGEN,
      ActivityType.BERECHNEN_KALKULIEREN,
      ActivityType.VERMERKEN_DOKUMENTIEREN,
      ActivityType.VERVIELFAELTIGEN_KOPIEREN,
      ActivityType.TRANSFORMIEREN_DRUCK_SCAN,
      ActivityType.PRUEFEN_FORMELL,
    ],
  },
  {
    label: 'Kommunikation',
    types: [
      ActivityType.ABSTIMMEN_VEREINBAREN,
      ActivityType.BERATEN_ERLAEUTERN,
      ActivityType.INFORMIEREN_MITTEILEN,
      ActivityType.FORDERN_VERLANGEN,
      ActivityType.UEBERMITTELN_BEKANNTGEBEN,
      ActivityType.AUSLOESEN_VERFUEGEN,
    ],
  },
  {
    label: 'Entscheidung & Abschluss',
    types: [
      ActivityType.ENTSCHEIDEN_BEURTEILEN,
      ActivityType.FREIGEBEN_UNTERZEICHNEN,
      ActivityType.BEZAHLEN,
      ActivityType.ZUORDNEN_ZUWEISEN,
      ActivityType.STEUERN_KOORDINIEREN,
      ActivityType.ABLEGEN_ABSCHLIESSEN,
      ActivityType.ORT_WECHSELN,
    ],
  },
]

export const CardPalette = track(function CardPalette() {
  const [activeTab, setActiveTab] = useState<Tab>('activities')
  const editor = useEditor()
  const currentTool = useValue('current tool', () => editor.getCurrentTool(), [editor])

  return (
    <div className="absolute top-16 left-4 z-[300] w-[272px]">
      <div
        className="border-border/40 bg-background flex flex-col overflow-hidden rounded-lg border shadow-md"
        style={{ maxHeight: 'calc(100vh - 140px)' }}
      >
        {/* Segment Control — mirrors tldraw toolbar style */}
        <div className="border-border/40 border-b p-2">
          <div className="flex gap-1">
            {(Object.keys(TAB_LABELS) as Tab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  'focus-visible:ring-primary/50 flex-1 rounded-md px-2 py-1.5 text-[11px] font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none',
                  activeTab === tab
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                {TAB_LABELS[tab]}
              </button>
            ))}
          </div>
        </div>

        {/* Card Grid */}
        <div className="overflow-y-auto p-2" style={{ maxHeight: 'calc(100vh - 220px)' }}>
          {activeTab === 'activities' && <ActivityCards editor={editor} currentTool={currentTool} />}
          {activeTab === 'subprocesses' && (
            <div className="grid grid-cols-2 gap-1">
              <SubProcessCards editor={editor} currentTool={currentTool} />
            </div>
          )}
          {activeTab === 'control' && (
            <div className="grid grid-cols-2 gap-1">
              <ControlCards editor={editor} currentTool={currentTool} />
            </div>
          )}

          {/* Utilities */}
          <div className="border-border/40 mt-2 grid grid-cols-2 gap-1 border-t pt-2">
            <PaletteButton
              icon="📝"
              label="Notiz"
              isActive={currentTool instanceof NoteToolUtil}
              largeIcon
              onClick={() => {
                editor.setCurrentTool('select')
                editor.setCurrentTool(NoteToolUtil.id)
              }}
            />
            <PaletteButton
              icon="👤"
              label="Akteur"
              isActive={currentTool instanceof ActorToolUtil}
              largeIcon
              onClick={() => {
                editor.setCurrentTool('select')
                editor.setCurrentTool(ActorToolUtil.id)
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )
})

function ActivityCards({ editor, currentTool }: { editor: Editor; currentTool: StateNode }) {
  return (
    <div className="space-y-2">
      {ACTIVITY_GROUPS.map((group) => (
        <div key={group.label}>
          <div className="text-muted-foreground/70 mb-1 px-0.5 text-[9px] font-semibold tracking-wider uppercase">
            {group.label}
          </div>
          <div className="grid grid-cols-2 gap-1">
            {group.types.map((type) => {
              const isActive = currentTool instanceof ActivityCardToolUtil && currentTool.activityType === type
              return (
                <PaletteButton
                  key={type}
                  icon={ACTIVITY_ICONS[type]}
                  label={ACTIVITY_SHORT_LABELS[type]}
                  isActive={isActive}
                  largeIcon
                  onClick={() => {
                    editor.setCurrentTool('select')
                    editor.setCurrentTool(ActivityCardToolUtil.id, {
                      activityType: type,
                    })
                  }}
                />
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

function SubProcessCards({ editor, currentTool }: { editor: Editor; currentTool: StateNode }) {
  return (
    <>
      {Object.values(SubProcessType).map((type) => {
        const isActive = currentTool instanceof SubProcessCardToolUtil && currentTool.subProcessType === type
        return (
          <PaletteButton
            key={type}
            icon={SUBPROCESS_ICONS[type]}
            label={SUBPROCESS_SHORT_LABELS[type]}
            isActive={isActive}
            dashed
            largeIcon
            onClick={() => {
              editor.setCurrentTool('select')
              editor.setCurrentTool(SubProcessCardToolUtil.id, {
                subProcessType: type,
              })
            }}
          />
        )
      })}
    </>
  )
}

function ControlCards({ editor, currentTool }: { editor: Editor; currentTool: StateNode }) {
  return (
    <>
      {Object.values(ControlType).map((type) => {
        const isActive = currentTool instanceof ControlCardToolUtil && currentTool.controlType === type
        return (
          <PaletteButton
            key={type}
            icon={CONTROL_ICONS[type]}
            label={CONTROL_LABELS[type]}
            isActive={isActive}
            onClick={() => {
              editor.setCurrentTool('select')
              editor.setCurrentTool(ControlCardToolUtil.id, {
                controlType: type,
              })
            }}
          />
        )
      })}
      <PaletteButton
        icon={<ColumnsIcon size={14} />}
        label="Swim Lane"
        isActive={currentTool instanceof SwimLaneToolUtil}
        onClick={() => {
          editor.setCurrentTool('select')
          editor.setCurrentTool(SwimLaneToolUtil.id)
        }}
      />
    </>
  )
}

function PaletteButton({
  icon,
  label,
  isActive,
  dashed = false,
  largeIcon = false,
  onClick,
}: {
  icon: ReactNode
  label: string
  isActive: boolean
  dashed?: boolean
  largeIcon?: boolean
  onClick: () => void
}) {
  return (
    <button
      title={label}
      onClick={onClick}
      className={cn(
        'focus-visible:ring-primary/50 flex w-full items-center gap-2 rounded-md border text-left transition-colors focus-visible:ring-2 focus-visible:outline-none',
        largeIcon ? 'px-2 py-2' : 'px-2 py-1.5',
        isActive
          ? 'border-primary/40 bg-primary text-primary-foreground'
          : cn(
              'hover:bg-muted',
              dashed ? 'border-border/60 bg-background border-dashed' : 'bg-muted/40 border-transparent',
            ),
      )}
    >
      <span
        className="shrink-0 leading-none [&_svg]:size-[15px]"
        style={largeIcon ? { fontSize: 28, lineHeight: 1 } : { fontSize: 15, lineHeight: 1 }}
      >
        {icon}
      </span>
      <span
        className={cn(
          'truncate text-[11px] leading-tight font-medium',
          isActive ? 'text-primary-foreground' : 'text-foreground/70',
        )}
      >
        {label}
      </span>
    </button>
  )
}

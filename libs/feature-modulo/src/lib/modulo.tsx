import { TLComponents, Tldraw } from 'tldraw'
import 'tldraw/tldraw.css'
import { useThemeSync } from '@ddd-toolbox/ui'
import {
  BrowserListener,
  OnMountListener,
  setDefaultUserPreferencesWhenNotExisting,
  ToolBar,
  ZoomPanel,
} from '@ddd-toolbox/shared-canvas'
import { Menubar } from './menubar/menubar'
import { ActivityCardShapeUtil } from './shapes/activity-card-shape-util'
import { SubProcessCardShapeUtil } from './shapes/subprocess-card-shape-util'
import { ControlCardShapeUtil } from './shapes/control-card-shape-util'
import { SwimLaneShapeUtil } from './shapes/swim-lane-shape-util'
import { NoteShapeUtil } from './shapes/note-shape-util'
import { ActorShapeUtil } from './shapes/actor-shape-util'
import { ActivityCardToolUtil } from './tools/activity-card-tool-util'
import { SubProcessCardToolUtil } from './tools/subprocess-card-tool-util'
import { ControlCardToolUtil } from './tools/control-card-tool-util'
import { SwimLaneToolUtil } from './tools/swim-lane-tool-util'
import { NoteToolUtil } from './tools/note-tool-util'
import { ActorToolUtil } from './tools/actor-tool-util'
import { CardPalette } from './panels/card-palette'
import { RightPanel } from './panels/right-panel'
import { LoopOverlay } from './overlays/loop-overlay'

const components: TLComponents = {
  Toolbar: null,
  MenuPanel: null,
  NavigationPanel: null,
  StylePanel: null,
  ContextMenu: null,
  InFrontOfTheCanvas: LoopOverlay,
}

const shapeUtils = [
  ActivityCardShapeUtil,
  SubProcessCardShapeUtil,
  ControlCardShapeUtil,
  SwimLaneShapeUtil,
  NoteShapeUtil,
  ActorShapeUtil,
]

const tools = [
  ActivityCardToolUtil,
  SubProcessCardToolUtil,
  ControlCardToolUtil,
  SwimLaneToolUtil,
  NoteToolUtil,
  ActorToolUtil,
]

export function Modulo({ licenseKey }: { licenseKey?: string }) {
  useThemeSync()

  return (
    <div style={{ position: 'fixed', inset: 0 }}>
      <Tldraw
        licenseKey={licenseKey}
        shapeUtils={shapeUtils}
        components={components}
        tools={tools}
        onMount={(editor) => {
          setDefaultUserPreferencesWhenNotExisting()
        }}
        persistenceKey={process.env.NODE_ENV === 'development' ? 'modulo' : undefined}
      >
        <OnMountListener />
        <BrowserListener />
        <Menubar />
        <CardPalette />
        <RightPanel />
        <ToolBar />
        <ZoomPanel />
      </Tldraw>
    </div>
  )
}

export default Modulo

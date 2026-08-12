import { useEffect } from 'react'
import { DefaultSizeStyle, Editor, TLComponents, Tldraw, useEditor } from 'tldraw'
import 'tldraw/tldraw.css'
import { useThemeSync } from '@ddd-toolbox/ui'
import {
  BrowserListener,
  events,
  NEW_DOCUMENT_CREATED,
  OnMountListener,
  setDefaultUserPreferencesWhenNotExisting,
  ZoomPanel,
} from '@ddd-toolbox/shared-canvas'
import { Menubar } from './menubar/menubar'
import { ToolBar } from './tool-bar'
import { CardsPanel } from './panels/cards-panel'
import { PlacementAssistantPanel } from './panels/placement-assistant-panel'
import { LabelsDialog } from './panels/labels-dialog'
import { RoadmapShapeMenu } from './shape-menu'
import { JourneyStepper } from './journey/journey-stepper'
import { RoadmapFrameShapeUtil } from './shapes/frame-shape-util'
import { RoadmapZoneShapeUtil } from './shapes/zone-shape-util'
import { RoadmapLegendShapeUtil } from './shapes/legend-shape-util'
import { RoadmapCardShapeUtil } from './shapes/card-shape-util'
import { NeedsEdgeShapeUtil } from './shapes/needs-edge-shape-util'
import { registerSideEffects } from './shapes/side-effects'
import { goToRoadmap, initializeTemplate } from './shapes/initialize-template'
import { RoadmapCardToolUtil } from './tools/card-tool-util'
import { ClickedNeedsEdgeToolUtil } from './tools/clicked-needs-edge-tool-util'
import { buildRoadmapModel } from './export/roadmap-model'
import { renderMarkdown } from './export/render-markdown'

const components: TLComponents = {
  InFrontOfTheCanvas: RoadmapOverlays,
  Toolbar: null,
  MenuPanel: null,
  NavigationPanel: null,
  StylePanel: null,
  ContextMenu: null,
}

function RoadmapOverlays() {
  return (
    <>
      <RoadmapShapeMenu />
      <JourneyStepper />
      <PlacementAssistantPanel />
      <LabelsDialog />
    </>
  )
}

function NewDocumentListener() {
  const editor = useEditor()

  useEffect(() => {
    // The roadmap frame is the landing zone — also after OnMountListener has
    // restored a shared document (its goToContent frames ALL zones, too far out).
    goToRoadmap(editor, false)

    const handleNewDocument = () => {
      initializeTemplate(editor)
    }

    events.on(NEW_DOCUMENT_CREATED, handleNewDocument)

    return () => {
      events.off(NEW_DOCUMENT_CREATED, handleNewDocument)
    }
  }, [editor])

  return null
}

export function VisualRoadmap({ licenseKey }: { licenseKey?: string }) {
  useThemeSync()

  return (
    <div className="visual-roadmap" style={{ position: 'fixed', inset: 0 }}>
      <Tldraw
        licenseKey={licenseKey}
        shapeUtils={[
          RoadmapFrameShapeUtil,
          RoadmapZoneShapeUtil,
          RoadmapLegendShapeUtil,
          RoadmapCardShapeUtil,
          NeedsEdgeShapeUtil,
        ]}
        tools={[RoadmapCardToolUtil, ClickedNeedsEdgeToolUtil]}
        components={components}
        onMount={(editor: Editor) => {
          setDefaultUserPreferencesWhenNotExisting()

          registerSideEffects(editor)
          initializeTemplate(editor)

          editor.setStyleForNextShapes(DefaultSizeStyle, 's')

          if (process.env.NODE_ENV === 'development') {
            // Used to author the example document and verify exports from the console
            const devWindow = window as unknown as { __roadmapEditor?: Editor; __roadmapExport?: unknown }
            devWindow.__roadmapEditor = editor
            devWindow.__roadmapExport = { buildRoadmapModel, renderMarkdown }
          }
        }}
        persistenceKey={process.env.NODE_ENV === 'development' ? 'visual-roadmap' : undefined}
      >
        <OnMountListener defaultPageName="untitled" />
        <NewDocumentListener />
        <BrowserListener />
        <Menubar />
        <CardsPanel />
        <ToolBar />
        <ZoomPanel />
      </Tldraw>
    </div>
  )
}

export default VisualRoadmap

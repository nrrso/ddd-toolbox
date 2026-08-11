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
import { NodesPanel } from './panels/nodes-panel'
import { EvolutionAssistantPanel } from './panels/evolution-assistant-panel'
import { WardleyShapeMenu } from './shape-menu'
import { JourneyStepper } from './journey/journey-stepper'
import { WardleyFrameShapeUtil } from './shapes/frame-shape-util'
import { WardleyZoneShapeUtil } from './shapes/zone-shape-util'
import { WardleyNodeShapeUtil } from './shapes/node-shape-util'
import { WardleyConnectionShapeUtil } from './shapes/connection-shape-util'
import { registerSideEffects } from './shapes/side-effects'
import { goToMap, initializeTemplate } from './shapes/initialize-template'
import { WardleyComponentToolUtil, WardleyNeedToolUtil, WardleyUserToolUtil } from './tools/node-tool-utils'
import { ClickedNeedsLineToolUtil } from './tools/clicked-needs-line-tool-util'

const components: TLComponents = {
  InFrontOfTheCanvas: WardleyOverlays,
  Toolbar: null,
  MenuPanel: null,
  NavigationPanel: null,
  StylePanel: null,
  ContextMenu: null,
}

function WardleyOverlays() {
  return (
    <>
      <WardleyShapeMenu />
      <JourneyStepper />
      <EvolutionAssistantPanel />
    </>
  )
}

function NewDocumentListener() {
  const editor = useEditor()

  useEffect(() => {
    // The map is the landing zone — also after OnMountListener has restored a
    // shared document (its goToContent frames ALL zones, which is too far out).
    goToMap(editor, false)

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

export function WardleyMaps({ licenseKey }: { licenseKey?: string }) {
  useThemeSync()

  return (
    <div className="wardley-maps" style={{ position: 'fixed', inset: 0 }}>
      <Tldraw
        licenseKey={licenseKey}
        shapeUtils={[WardleyFrameShapeUtil, WardleyZoneShapeUtil, WardleyNodeShapeUtil, WardleyConnectionShapeUtil]}
        tools={[WardleyUserToolUtil, WardleyNeedToolUtil, WardleyComponentToolUtil, ClickedNeedsLineToolUtil]}
        components={components}
        onMount={(editor: Editor) => {
          setDefaultUserPreferencesWhenNotExisting()

          registerSideEffects(editor)
          initializeTemplate(editor)

          editor.setStyleForNextShapes(DefaultSizeStyle, 's')

          if (process.env.NODE_ENV === 'development') {
            // Used by tools/author-example.mjs to build the example document
            ;(window as unknown as { __wardleyEditor?: Editor }).__wardleyEditor = editor
          }
        }}
        persistenceKey={process.env.NODE_ENV === 'development' ? 'wardley-maps' : undefined}
      >
        <OnMountListener defaultPageName="untitled" />
        <NewDocumentListener />
        <BrowserListener />
        <Menubar />
        <NodesPanel />
        <ToolBar />
        <ZoomPanel />
      </Tldraw>
    </div>
  )
}

export default WardleyMaps

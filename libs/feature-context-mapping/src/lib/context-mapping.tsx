import { DefaultSizeStyle, TLComponents, Tldraw } from 'tldraw'
import 'tldraw/tldraw.css'
import { useThemeSync } from '@ddd-toolbox/ui'
import {
  BrowserListener,
  OnMountListener,
  setDefaultUserPreferencesWhenNotExisting,
  ZoomPanel,
} from '@ddd-toolbox/shared-canvas'
import { ToolBar } from './tool-bar'
import { Menubar } from './menubar/menubar'
import { BoundedContextShapeUtil } from './shapes/bounded-context-shape-util'
import { RelationshipShapeUtil } from './shapes/relationship-shape-util'
import { registerSideEffects } from './shapes/side-effects'
import { BoundedContextToolUtil } from './tools/bounded-context-tool-util'
import { ClickedRelationshipToolUtil } from './tools/clicked-relationship-tool-util'
import { ContextsPanel } from './panels/contexts-panel'
import { ContextMappingShapeMenu } from './shape-menu'

const components: TLComponents = {
  InFrontOfTheCanvas: ContextMappingShapeMenu,
  Toolbar: null,
  MenuPanel: null,
  NavigationPanel: null,
  StylePanel: null,
  ContextMenu: null,
}

export function ContextMapping({ licenseKey }: { licenseKey?: string }) {
  useThemeSync()

  return (
    <div className="context-mapping" style={{ position: 'fixed', inset: 0 }}>
      <Tldraw
        licenseKey={licenseKey}
        shapeUtils={[BoundedContextShapeUtil, RelationshipShapeUtil]}
        tools={[BoundedContextToolUtil, ClickedRelationshipToolUtil]}
        components={components}
        onMount={(editor) => {
          setDefaultUserPreferencesWhenNotExisting()

          registerSideEffects(editor)

          editor.setStyleForNextShapes(DefaultSizeStyle, 's')
        }}
        persistenceKey={process.env.NODE_ENV === 'development' ? 'context-mapping' : undefined}
      >
        <OnMountListener defaultPageName="untitled" />
        <BrowserListener />
        <Menubar />
        <ContextsPanel />
        <ToolBar />
        <ZoomPanel />
      </Tldraw>
    </div>
  )
}

export default ContextMapping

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
import { $hiddenShapesState } from './states/use-flow-play'
import { FlowStepHighlightStyles } from './step-highlight-styles'
import { Menubar } from './menubar/menubar'
import { ActorShapeUtil } from './shapes/actor-shape-util'
import { MessageArrowShapeUtil } from './shapes/message-arrow-shape-util'
import { BoundedContextShapeUtil } from './shapes/bounded-context-shape-util'
import { SystemShapeUtil } from './shapes/system-shape-util'
import { registerSideEffects } from './shapes/side-effects'
import { ActorToolUtil } from './tools/actor-tool-util'
import { BoundedContextToolUtil } from './tools/bounded-context-tool-util'
import { SystemToolUtil } from './tools/system-tool-util'
import { ClickedArrowToolUtil } from './tools/clicked-arrow-tool-util'
import { NodesPanel } from './panels/nodes-panel'
import { NodeShapeMenu } from './shape-menu'

const components: TLComponents = {
  InFrontOfTheCanvas: NodeShapeMenu,
  Toolbar: null,
  MenuPanel: null,
  NavigationPanel: null,
  StylePanel: null,
  ContextMenu: null,
}

export function DomainMessageFlow({ licenseKey }: { licenseKey?: string }) {
  useThemeSync()

  return (
    <div style={{ position: 'fixed', inset: 0 }}>
      <Tldraw
        licenseKey={licenseKey}
        shapeUtils={[ActorShapeUtil, BoundedContextShapeUtil, SystemShapeUtil]}
        tools={[ActorToolUtil, BoundedContextToolUtil, SystemToolUtil, ClickedArrowToolUtil]}
        components={components}
        onMount={(editor) => {
          setDefaultUserPreferencesWhenNotExisting()

          // @ts-expect-error it's the only way to override the arrow shape util at the moment
          editor.shapeUtils.arrow = new MessageArrowShapeUtil(editor)

          registerSideEffects(editor)

          editor.setStyleForNextShapes(DefaultSizeStyle, 's')
        }}
        getShapeVisibility={(shape) => {
          return $hiddenShapesState.get().has(shape.id) ? 'hidden' : 'inherit'
        }}
        persistenceKey={process.env.NODE_ENV === 'development' ? 'domain-message-flow' : undefined}
      >
        <FlowStepHighlightStyles />
        <OnMountListener defaultPageName="untitled" />
        <BrowserListener />
        <Menubar />
        <NodesPanel />
        <ToolBar />
        <ZoomPanel />
      </Tldraw>
    </div>
  )
}

export default DomainMessageFlow

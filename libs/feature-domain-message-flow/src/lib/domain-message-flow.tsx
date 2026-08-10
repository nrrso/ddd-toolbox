import { DefaultSizeStyle, TLComponents, Tldraw } from 'tldraw'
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

const components: TLComponents = {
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
        components={components}
        onMount={(editor) => {
          setDefaultUserPreferencesWhenNotExisting()

          editor.setStyleForNextShapes(DefaultSizeStyle, 's')
        }}
        persistenceKey={process.env.NODE_ENV === 'development' ? 'domain-message-flow' : undefined}
      >
        <OnMountListener defaultPageName="untitled" />
        <BrowserListener />
        <Menubar />
        <ToolBar />
        <ZoomPanel />
      </Tldraw>
    </div>
  )
}

export default DomainMessageFlow

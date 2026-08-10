import { ContextMenu } from './shape-menu/context-menu'
import { RelationshipMenu } from './shape-menu/relationship-menu'

export function ContextMappingShapeMenu() {
  return (
    <>
      <ContextMenu />
      <RelationshipMenu />
    </>
  )
}

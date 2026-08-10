import { Editor, TLArrowShape } from 'tldraw'

export type RelationshipKind = 'unspecified' | 'upstream-downstream' | 'partnership' | 'shared-kernel' | 'separate-ways'
export type DownstreamPattern = 'acl' | 'cf' | 'none'
export type RelationshipEnd = 'start' | 'end'

export interface RelationshipMeta {
  kind: RelationshipKind
  upstreamEnd: RelationshipEnd
  ohs: boolean
  pl: boolean
  downstreamPattern: DownstreamPattern
  customerSupplier: boolean
}

export const DEFAULT_RELATIONSHIP_META: RelationshipMeta = {
  kind: 'unspecified',
  upstreamEnd: 'start',
  ohs: false,
  pl: false,
  downstreamPattern: 'none',
  customerSupplier: false,
}

export function getRelationshipMeta(arrow: TLArrowShape): RelationshipMeta {
  const meta = arrow.meta
  return {
    kind: (meta.kind as RelationshipKind) ?? 'unspecified',
    upstreamEnd: meta.upstreamEnd === 'end' ? 'end' : 'start',
    ohs: meta.ohs === true,
    pl: meta.pl === true,
    downstreamPattern: (meta.downstreamPattern as DownstreamPattern) ?? 'none',
    customerSupplier: meta.customerSupplier === true,
  }
}

export function updateRelationship(editor: Editor, arrow: TLArrowShape, partialMeta: Partial<RelationshipMeta>): void {
  const meta = { ...getRelationshipMeta(arrow), ...partialMeta }

  editor.run(() => {
    editor.updateShape<TLArrowShape>({
      id: arrow.id,
      type: arrow.type as 'arrow',
      meta: { ...meta },
      // Separate Ways is the only kind drawn as a dashed line
      props: { dash: meta.kind === 'separate-ways' ? 'dashed' : 'draw' },
    })
  })
}

export interface RelationshipPreset {
  id: string
  label: string
  meta: Omit<RelationshipMeta, 'upstreamEnd'>
}

export const RELATIONSHIP_PRESETS: RelationshipPreset[] = [
  {
    id: 'ohs-pl',
    label: 'OHS + PL',
    meta: { kind: 'upstream-downstream', ohs: true, pl: true, downstreamPattern: 'none', customerSupplier: false },
  },
  {
    id: 'acl',
    label: 'ACL',
    meta: { kind: 'upstream-downstream', ohs: false, pl: false, downstreamPattern: 'acl', customerSupplier: false },
  },
  {
    id: 'cf',
    label: 'Conformist',
    meta: { kind: 'upstream-downstream', ohs: false, pl: false, downstreamPattern: 'cf', customerSupplier: false },
  },
  {
    id: 'partnership',
    label: 'Partnership',
    meta: { kind: 'partnership', ohs: false, pl: false, downstreamPattern: 'none', customerSupplier: false },
  },
  {
    id: 'shared-kernel',
    label: 'Shared Kernel',
    meta: { kind: 'shared-kernel', ohs: false, pl: false, downstreamPattern: 'none', customerSupplier: false },
  },
  {
    id: 'separate-ways',
    label: 'Separate Ways',
    meta: { kind: 'separate-ways', ohs: false, pl: false, downstreamPattern: 'none', customerSupplier: false },
  },
]

import { TLShapeId } from 'tldraw'
import { ActivityType } from '../types/activity-types'
import { ControlType } from '../types/control-types'
import { SubProcessType } from '../types/subprocess-types'

export type ProcessNodeType = 'activity' | 'subprocess' | 'control'

export interface ProcessNode {
  id: TLShapeId
  type: ProcessNodeType
  activityType?: ActivityType
  subProcessType?: SubProcessType
  controlType?: ControlType
  label: string
  x: number
  y: number
  width: number
  height: number
  backSideData?: Record<string, boolean>
  notes?: string
  laneId?: TLShapeId
}

export interface ProcessEdge {
  id: TLShapeId
  sourceId: TLShapeId
  targetId: TLShapeId
  label?: string
  waypoints: { x: number; y: number }[]
}

export interface ProcessLane {
  id: TLShapeId
  label: string
  x: number
  y: number
  width: number
  height: number
}

export interface ProcessGraph {
  nodes: ProcessNode[]
  edges: ProcessEdge[]
  lanes: ProcessLane[]
}

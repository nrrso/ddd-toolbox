export const ACTOR_SHAPE_SIZE = 100
export const CONTEXT_SHAPE_WIDTH = 220
export const CONTEXT_SHAPE_HEIGHT = 110

export const NODE_SHAPE_SIZES: Record<string, { width: number; height: number }> = {
  actor: { width: ACTOR_SHAPE_SIZE, height: ACTOR_SHAPE_SIZE },
  'bounded-context': { width: CONTEXT_SHAPE_WIDTH, height: CONTEXT_SHAPE_HEIGHT },
  system: { width: CONTEXT_SHAPE_WIDTH, height: CONTEXT_SHAPE_HEIGHT },
}

export type MessageType = 'command' | 'event' | 'query'

export const MESSAGE_TYPES: MessageType[] = ['command', 'event', 'query']

export const MESSAGE_TYPE_LABELS: Record<MessageType, string> = {
  command: 'Command',
  event: 'Event',
  query: 'Query',
}

// Event Storming color convention, matching the sticky note palette of the event storming tool
export const MESSAGE_TYPE_COLORS: Record<MessageType, string> = {
  command: '#60a5fa', // blue-400
  event: '#fb923c', // orange-400
  query: '#4ade80', // green-400
}

export const MESSAGE_CARD_MIN_WIDTH = 160
export const MESSAGE_CARD_HEADER_HEIGHT = 36
export const MESSAGE_CARD_PAYLOAD_ROW_HEIGHT = 22
export const MESSAGE_CARD_PAYLOAD_PADDING = 8

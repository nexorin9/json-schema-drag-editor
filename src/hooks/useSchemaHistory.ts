import { useReducer, useCallback } from 'react'
import { SchemaNode } from '../models/SchemaNode'

interface HistoryState {
  past: SchemaNode[]
  present: SchemaNode
  future: SchemaNode[]
}

type Action =
  | { type: 'SET'; payload: SchemaNode }
  | { type: 'UNDO' }
  | { type: 'REDO' }

const MAX_HISTORY = 50

function reducer(state: HistoryState, action: Action): HistoryState {
  switch (action.type) {
    case 'SET': {
      const newPast = [...state.past, state.present].slice(-MAX_HISTORY)
      return { past: newPast, present: action.payload, future: [] }
    }
    case 'UNDO': {
      if (state.past.length === 0) return state
      const previous = state.past[state.past.length - 1]
      const newPast = state.past.slice(0, -1)
      return { past: newPast, present: previous, future: [state.present, ...state.future] }
    }
    case 'REDO': {
      if (state.future.length === 0) return state
      const next = state.future[0]
      const newFuture = state.future.slice(1)
      return { past: [...state.past, state.present], present: next, future: newFuture }
    }
    default:
      return state
  }
}

export function useSchemaHistory(initial: SchemaNode) {
  const [state, dispatch] = useReducer(reducer, {
    past: [],
    present: initial,
    future: [],
  })

  const set = useCallback((schema: SchemaNode) => dispatch({ type: 'SET', payload: schema }), [])
  const undo = useCallback(() => dispatch({ type: 'UNDO' }), [])
  const redo = useCallback(() => dispatch({ type: 'REDO' }), [])

  return { schema: state.present, set, undo, redo, canUndo: state.past.length > 0, canRedo: state.future.length > 0 }
}
import React, { useEffect } from 'react'
import Toolbar from './components/Toolbar'
import SchemaTree from './components/SchemaTree'
import PropertyPanel from './components/PropertyPanel'
import StatusBar from './components/StatusBar'
import { SchemaNode, createEmptySchema } from './models/SchemaNode'
import { useSchemaHistory } from './hooks/useSchemaHistory'

const App: React.FC = () => {
  const { schema, set, undo, redo, canUndo, canRedo } = useSchemaHistory(createEmptySchema())
  const [selectedNodeId, setSelectedNodeId] = React.useState<string | null>(null)

  const selectedNode = selectedNodeId ? schema.findNodeById(selectedNodeId) : null

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z') {
          e.preventDefault()
          canUndo && undo()
        } else if (e.key === 'y') {
          e.preventDefault()
          canRedo && redo()
        }
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [canUndo, canRedo, undo, redo])

  return (
    <div className="flex flex-col h-screen">
      <Toolbar schema={schema} onSchemaChange={set} onUndo={undo} onRedo={redo} canUndo={canUndo} canRedo={canRedo} />
      <div className="flex flex-1 overflow-hidden">
        <div className="w-1/2 border-r border-gray-200 overflow-auto p-4 bg-white">
          <SchemaTree
            schema={schema}
            selectedNodeId={selectedNodeId}
            onSelect={setSelectedNodeId}
            onSchemaChange={set}
          />
        </div>
        <div className="w-1/2 overflow-auto p-4 bg-gray-50">
          <PropertyPanel
            selectedNode={selectedNode}
            schema={schema}
            onSchemaChange={set}
          />
        </div>
      </div>
      <StatusBar schema={schema} />
    </div>
  )
}

export default App
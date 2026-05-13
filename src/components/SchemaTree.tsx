import React, { useState } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { SchemaNode } from '../models/SchemaNode'

interface Props {
  schema: SchemaNode
  selectedNodeId: string | null
  onSelect: (id: string) => void
  onSchemaChange: (s: SchemaNode) => void
}

interface SortableItemProps {
  node: SchemaNode
  selectedNodeId: string | null
  onSelect: (id: string) => void
  isDragTarget: boolean
}

const SortableItem: React.FC<SortableItemProps> = ({ node, selectedNodeId, onSelect, isDragTarget }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: node.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  const isSelected = selectedNodeId === node.id

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`flex items-center gap-2 px-3 py-2 mb-1 rounded border cursor-pointer transition-all duration-150 ${
        isDragTarget ? 'ring-2 ring-blue-400 ring-offset-1' : ''
      } ${
        isSelected ? 'bg-blue-100 border-blue-400 shadow-sm' : 'bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300'
      } ${isDragging ? 'shadow-lg z-10' : ''}`}
      onClick={() => onSelect(node.id)}
      tabIndex={0}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect(node.id)
        }
      }}
    >
      <span className="text-gray-400 cursor-grab select-none hover:text-gray-600" title="拖拽排序">⋮⋮</span>
      <span className="font-mono text-sm text-gray-800">{node.fieldName || '(未命名)'}</span>
      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
        node.type === 'string' ? 'bg-green-100 text-green-700' :
        node.type === 'number' || node.type === 'integer' ? 'bg-blue-100 text-blue-700' :
        node.type === 'boolean' ? 'bg-yellow-100 text-yellow-700' :
        node.type === 'object' ? 'bg-purple-100 text-purple-700' :
        node.type === 'array' ? 'bg-orange-100 text-orange-700' :
        'bg-gray-100 text-gray-700'
      }`}>
        {node.type}
      </span>
      {node.required && <span className="text-red-500 text-xs font-medium">*必填</span>}
      {node.enum && node.enum.length > 0 && (
        <span className="px-1.5 py-0.5 bg-gray-100 text-gray-500 text-xs rounded">enum</span>
      )}
      {node.pattern && (
        <span className="px-1.5 py-0.5 bg-indigo-100 text-indigo-600 text-xs rounded">regex</span>
      )}
    </div>
  )
}

const SchemaTree: React.FC<Props> = ({ schema, selectedNodeId, onSelect, onSchemaChange }) => {
  const [activeId, setActiveId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null)
    const { active, over } = event
    if (over && active.id !== over.id) {
      const oldIndex = schema.children.findIndex(n => n.id === active.id)
      const newIndex = schema.children.findIndex(n => n.id === over.id)
      const newChildren = arrayMove(schema.children, oldIndex, newIndex)
      onSchemaChange({ ...schema, children: newChildren })
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.key === 'Delete' || e.key === 'Backspace') && selectedNodeId) {
      const { removeField } = require('../models/SchemaNode')
      const newSchema = { ...schema }
      removeField(newSchema, selectedNodeId)
      onSchemaChange(newSchema)
    }
  }

  return (
    <div className="font-sans text-sm" onKeyDown={handleKeyDown}>
      <div className="mb-3 text-gray-600 text-sm flex items-center gap-2">
        <span className="font-semibold text-gray-800">根节点</span>
        <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded">{schema.type}</span>
      </div>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={schema.children.map(n => n.id)}
          strategy={verticalListSortingStrategy}
        >
          {schema.children.map(node => (
            <SortableItem
              key={node.id}
              node={node}
              selectedNodeId={selectedNodeId}
              onSelect={onSelect}
              isDragTarget={activeId !== null && activeId !== node.id}
            />
          ))}
        </SortableContext>
      </DndContext>
      {schema.children.length === 0 && (
        <div className="text-gray-400 text-center py-8 border-2 border-dashed border-gray-200 rounded">
          暂无字段，点击「添加字段」或「加载示例」开始
        </div>
      )}
    </div>
  )
}

export default SchemaTree
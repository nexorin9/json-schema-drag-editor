import React, { useState } from 'react'
import { SchemaNode } from '../models/SchemaNode'
import { serializeToYaml } from '../utils/schemaParser'

interface Props {
  selectedNode: SchemaNode | null
  schema: SchemaNode
  onSchemaChange: (s: SchemaNode) => void
}

const PropertyPanel: React.FC<Props> = ({ selectedNode, schema, onSchemaChange }) => {
  const [previewExpanded, setPreviewExpanded] = useState(false)

  if (!selectedNode) {
    return (
      <div className="text-gray-400 text-center py-8">
        选择左侧字段以编辑属性
      </div>
    )
  }

  const handleChange = (field: string, value: any) => {
    const updateFieldInTree = (node: SchemaNode, fieldId: string, updates: Partial<SchemaNode>): SchemaNode => {
      if (node.id === fieldId) {
        return { ...node, ...updates }
      }
      return {
        ...node,
        children: node.children.map(child => updateFieldInTree(child, fieldId, updates))
      }
    }
    onSchemaChange(updateFieldInTree(schema, selectedNode.id, { [field]: value }))
  }

  const handleEnumChange = (value: string) => {
    const enumValues = value.split('\n').map(v => v.trim()).filter(v => v)
    handleChange('enum', enumValues)
  }

  const yaml = serializeToYaml(schema)

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-gray-700">字段属性</h3>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">字段名</label>
        <input
          type="text"
          value={selectedNode.fieldName}
          onChange={e => handleChange('fieldName', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
          placeholder="字段名"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">类型</label>
        <select
          value={selectedNode.type}
          onChange={e => handleChange('type', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
        >
          <option value="string">string</option>
          <option value="number">number</option>
          <option value="integer">integer</option>
          <option value="boolean">boolean</option>
          <option value="object">object</option>
          <option value="array">array</option>
          <option value="null">null</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">描述</label>
        <textarea
          value={selectedNode.description || ''}
          onChange={e => handleChange('description', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
          rows={2}
          placeholder="字段描述"
        />
      </div>

      {selectedNode.type === 'string' && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">format</label>
            <input
              type="text"
              value={selectedNode.format || ''}
              onChange={e => handleChange('format', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
              placeholder="如: date-time, email, uuid"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">pattern (正则)</label>
            <input
              type="text"
              value={selectedNode.pattern || ''}
              onChange={e => handleChange('pattern', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm font-mono"
              placeholder="如: ^[A-Z0-9]{10}$"
            />
          </div>

          <div className="flex gap-2">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-600 mb-1">minLength</label>
              <input
                type="number"
                value={selectedNode.minLength ?? ''}
                onChange={e => handleChange('minLength', e.target.value === '' ? undefined : Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-600 mb-1">maxLength</label>
              <input
                type="number"
                value={selectedNode.maxLength ?? ''}
                onChange={e => handleChange('maxLength', e.target.value === '' ? undefined : Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">枚举值（每行一个）</label>
            <textarea
              value={(selectedNode.enum || []).join('\n')}
              onChange={e => handleEnumChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm font-mono"
              rows={4}
              placeholder="选项1\n选项2"
            />
          </div>
        </>
      )}

      {(selectedNode.type === 'number' || selectedNode.type === 'integer') && (
        <div className="flex gap-2">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-600 mb-1">minimum</label>
            <input
              type="number"
              value={selectedNode.minimum ?? ''}
              onChange={e => handleChange('minimum', e.target.value === '' ? undefined : Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-600 mb-1">maximum</label>
            <input
              type="number"
              value={selectedNode.maximum ?? ''}
              onChange={e => handleChange('maximum', e.target.value === '' ? undefined : Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
            />
          </div>
        </div>
      )}

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="required-check"
          checked={selectedNode.required}
          onChange={e => handleChange('required', e.target.checked)}
          className="w-4 h-4"
        />
        <label htmlFor="required-check" className="text-sm font-medium text-gray-600">必填字段</label>
      </div>

      <div className="pt-4 border-t border-gray-200">
        <button
          onClick={() => {
            const newSchema = { ...schema }
            const removeField = (parent: SchemaNode, fieldId: string): boolean => {
              const idx = parent.children.findIndex(f => f.id === fieldId)
              if (idx !== -1) {
                parent.children.splice(idx, 1)
                return true
              }
              for (const child of parent.children) {
                if (removeField(child, fieldId)) return true
              }
              return false
            }
            removeField(newSchema, selectedNode.id)
            onSchemaChange(newSchema)
          }}
          className="px-3 py-1.5 bg-red-100 text-red-700 rounded text-sm hover:bg-red-200"
        >
          删除此字段
        </button>
      </div>

      {/* Schema Preview */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <button
          onClick={() => setPreviewExpanded(!previewExpanded)}
          className="flex items-center gap-1 text-sm font-medium text-gray-600 mb-2 hover:text-gray-800"
        >
          <span className="transform transition-transform text-xs" style={{ transform: previewExpanded ? 'rotate(90deg)' : 'none' }}>▶</span>
          Schema 预览
        </button>
        {previewExpanded && (
          <pre className="bg-gray-900 text-green-400 p-3 rounded text-xs font-mono overflow-auto max-h-48">
            {yaml}
          </pre>
        )}
      </div>
    </div>
  )
}

export default PropertyPanel
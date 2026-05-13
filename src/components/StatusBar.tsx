import React from 'react'
import { SchemaNode, flatten } from '../models/SchemaNode'

interface Props {
  schema: SchemaNode
}

const StatusBar: React.FC<Props> = ({ schema }) => {
  const allNodes = flatten(schema)
  const typeCounts: Record<string, number> = {}
  let requiredCount = 0

  for (const node of allNodes) {
    typeCounts[node.type] = (typeCounts[node.type] || 0) + 1
    if (node.required) requiredCount++
  }

  return (
    <div className="bg-gray-100 border-t border-gray-200 px-4 py-1.5 flex items-center gap-4 text-xs text-gray-600">
      <span>字段总数: <strong>{allNodes.length}</strong></span>
      <span>必填: <strong>{requiredCount}</strong></span>
      {Object.entries(typeCounts).map(([type, count]) => (
        <span key={type}>{type}: <strong>{count}</strong></span>
      ))}
    </div>
  )
}

export default StatusBar
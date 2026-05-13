import yaml from 'js-yaml'
import { SchemaNode, createFieldNode } from '../models/SchemaNode'

export function parseYamlToSchema(content: string): SchemaNode {
  const raw = yaml.load(content) as Record<string, any>
  return rawToSchemaNode(raw)
}

export function parseJsonToSchema(content: string): SchemaNode {
  const raw = JSON.parse(content)
  return rawToSchemaNode(raw)
}

function rawToSchemaNode(raw: any): SchemaNode {
  if (!raw || typeof raw !== 'object') {
    return createFieldNode({ fieldName: 'unknown', type: 'string' })
  }

  const node = createFieldNode({
    fieldName: raw.title || raw.description || 'root',
    type: raw.type || 'object',
    format: raw.format,
    description: raw.description,
    enum: raw.enum,
    pattern: raw.pattern,
    minLength: raw.minLength,
    maxLength: raw.maxLength,
    minimum: raw.minimum,
    maximum: raw.maximum,
    required: !raw.nullable,
  })

  if (raw.items && typeof raw.items === 'object') {
    node.items = rawToSchemaNode(raw.items)
  }

  if (raw.properties && typeof raw.properties === 'object') {
    node.properties = Object.entries(raw.properties).map(([name, val]: [string, any]) => {
      const child = rawToSchemaNode(val)
      child.fieldName = name
      if (Array.isArray(raw.required) && raw.required.includes(name)) {
        child.required = true
      }
      return child
    })
    node.children = node.properties
  }

  return node
}

export function serializeToYaml(node: SchemaNode): string {
  const raw = schemaNodeToRaw(node)
  return yaml.dump(raw, { indent: 2, lineWidth: -1 })
}

export function serializeToJson(node: SchemaNode): string {
  const raw = schemaNodeToRaw(node)
  return JSON.stringify(raw, null, 2)
}

export function schemaNodeToRaw(node: SchemaNode): any {
  const raw: Record<string, any> = {}
  if (node.fieldName && node.fieldName !== 'root') {
    raw.title = node.fieldName
  }
  if (node.description) {
    raw.description = node.description
  }
  raw.type = node.type
  if (node.format) raw.format = node.format
  if (node.enum && node.enum.length > 0) raw.enum = node.enum
  if (node.pattern) raw.pattern = node.pattern
  if (node.minLength !== undefined) raw.minLength = node.minLength
  if (node.maxLength !== undefined) raw.maxLength = node.maxLength
  if (node.minimum !== undefined) raw.minimum = node.minimum
  if (node.maximum !== undefined) raw.maximum = node.maximum

  if (node.type === 'object' && node.children.length > 0) {
    raw.properties = {}
    raw.required = []
    for (const child of node.children) {
      const key = child.fieldName || 'unnamed'
      raw.properties[key] = schemaNodeToRaw(child)
      if (child.required) {
        raw.required.push(key)
      }
    }
    if (raw.required.length === 0) delete raw.required
  }

  if (node.type === 'array' && node.items) {
    raw.items = schemaNodeToRaw(node.items)
  }

  return raw
}
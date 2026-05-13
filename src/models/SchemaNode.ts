export interface SchemaNode {
  id: string
  fieldName: string
  type: 'string' | 'number' | 'integer' | 'boolean' | 'object' | 'array' | 'null'
  format?: string
  description?: string
  enum?: string[]
  pattern?: string
  minLength?: number
  maxLength?: number
  minimum?: number
  maximum?: number
  required: boolean
  items?: SchemaNode
  properties?: SchemaNode[]
  children: SchemaNode[]
}

let idCounter = 0
export function generateId(): string {
  return `node_${Date.now()}_${idCounter++}`
}

export function createEmptySchema(): SchemaNode {
  return {
    id: generateId(),
    fieldName: 'root',
    type: 'object',
    required: true,
    children: [],
  }
}

export function createFieldNode(overrides: Partial<SchemaNode> = {}): SchemaNode {
  return {
    id: generateId(),
    fieldName: '',
    type: 'string',
    required: false,
    children: [],
    ...overrides,
  }
}

export function findNodeById(node: SchemaNode, id: string): SchemaNode | null {
  if (node.id === id) return node
  for (const child of node.children) {
    const found = findNodeById(child, id)
    if (found) return found
  }
  if (node.properties) {
    for (const prop of node.properties) {
      const found = findNodeById(prop, id)
      if (found) return found
    }
  }
  if (node.items) {
    const found = findNodeById(node.items, id)
    if (found) return found
  }
  return null
}

export function addField(parent: SchemaNode, field: SchemaNode): void {
  parent.children.push(field)
}

export function removeField(parent: SchemaNode, fieldId: string): boolean {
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

export function updateField(root: SchemaNode, fieldId: string, updates: Partial<SchemaNode>): void {
  const node = findNodeById(root, fieldId)
  if (node) {
    Object.assign(node, updates)
  }
}

export function moveField(parent: SchemaNode, fromIndex: number, toIndex: number): void {
  const [item] = parent.children.splice(fromIndex, 1)
  parent.children.splice(toIndex, 0, item)
}

export function flatten(root: SchemaNode): SchemaNode[] {
  const result: SchemaNode[] = [root]
  for (const child of root.children) {
    result.push(...flatten(child))
  }
  return result
}
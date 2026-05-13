import Ajv from 'ajv'
import addFormats from 'ajv-formats'
import { SchemaNode } from '../models/SchemaNode'
import { schemaNodeToRaw } from './schemaParser'

const ajv = new Ajv({ allErrors: true })
addFormats(ajv)

export interface ValidationResult {
  valid: boolean
  errors: string[]
}

export function validateSchema(node: SchemaNode): ValidationResult {
  try {
    const raw = schemaNodeToRaw(node)
    const validate = ajv.compile(raw)
    const testData = generateTestData(node)
    const valid = validate(testData)
    return {
      valid: !!valid,
      errors: valid ? [] : formatAjvErrors(validate.errors || []),
    }
  } catch (e: any) {
    return {
      valid: false,
      errors: [e.message],
    }
  }
}

function generateTestData(node: SchemaNode): any {
  switch (node.type) {
    case 'string':
      return 'test string'
    case 'number':
    case 'integer':
      return 123
    case 'boolean':
      return true
    case 'null':
      return null
    case 'object': {
      const obj: Record<string, any> = {}
      for (const child of node.children) {
        obj[child.fieldName || 'key'] = generateTestData(child)
      }
      return obj
    }
    case 'array':
      return node.items ? [generateTestData(node.items)] : ['item']
    default:
      return null
  }
}

function formatAjvErrors(errors: any[]): string[] {
  return errors.map(e => `${e.instancePath || '/'} ${e.message}`)
}
import React from 'react'
import { SchemaNode, createEmptySchema, createFieldNode } from '../models/SchemaNode'
import { parseYamlToSchema, serializeToYaml, serializeToJson } from '../utils/schemaParser'
import { validateSchema } from '../utils/schemaValidator'

declare global {
  interface Window {
    electronAPI: {
      openFile: () => Promise<{ path: string; content: string } | null>
      saveFile: (data: { content: string; defaultPath?: string }) => Promise<string | null>
    }
  }
}

interface Props {
  schema: SchemaNode
  onSchemaChange: (s: SchemaNode) => void
  onUndo?: () => void
  onRedo?: () => void
  canUndo?: boolean
  canRedo?: boolean
}

const Toolbar: React.FC<Props> = ({ schema, onSchemaChange, onUndo, onRedo, canUndo, canRedo }) => {
  const [filePath, setFilePath] = React.useState<string | null>(null)
  const [message, setMessage] = React.useState<string>('')

  const handleLoad = async () => {
    if (window.electronAPI) {
      const result = await window.electronAPI.openFile()
      if (result) {
        try {
          const loaded = parseYamlToSchema(result.content)
          onSchemaChange(loaded)
          setFilePath(result.path)
          setMessage(`已加载: ${result.path}`)
        } catch (e: any) {
          setMessage(`加载失败: ${e.message}`)
        }
      }
    } else {
      setMessage('Electron API 不可用')
    }
  }

  const handleSave = async () => {
    const yamlContent = serializeToYaml(schema)
    if (window.electronAPI) {
      const path = await window.electronAPI.saveFile({
        content: yamlContent,
        defaultPath: filePath || undefined,
      })
      if (path) {
        setFilePath(path)
        setMessage(`已保存: ${path}`)
      }
    } else {
      setMessage('Electron API 不可用')
    }
  }

  const handleExportYaml = async () => {
    const yamlContent = serializeToYaml(schema)
    if (window.electronAPI) {
      await window.electronAPI.saveFile({ content: yamlContent, defaultPath: 'schema.yaml' })
      setMessage('已导出 YAML')
    } else {
      setMessage('Electron API 不可用')
    }
  }

  const handleExportJson = async () => {
    const jsonContent = serializeToJson(schema)
    if (window.electronAPI) {
      await window.electronAPI.saveFile({ content: jsonContent, defaultPath: 'schema.json' })
      setMessage('已导出 JSON')
    } else {
      setMessage('Electron API 不可用')
    }
  }

  const handleValidate = () => {
    const result = validateSchema(schema)
    if (result.valid) {
      setMessage('Schema 校验通过')
    } else {
      setMessage(`校验失败: ${result.errors.join('; ')}`)
    }
  }

  const handleLoadExample = () => {
    const exampleYaml = `type: object
title: 患者信息
description: 患者基础信息表
properties:
  patientId:
    type: string
    description: 患者ID
    pattern: "^[A-Z0-9]{10}$"
  name:
    type: string
    description: 患者姓名
  age:
    type: integer
    description: 年龄
    minimum: 0
    maximum: 150
  gender:
    type: string
    enum:
      - 男
      - 女
      - 未知
required:
  - patientId
  - name
`
    try {
      const loaded = parseYamlToSchema(exampleYaml)
      onSchemaChange(loaded)
      setMessage('已加载示例 Schema')
    } catch (e: any) {
      setMessage(`加载失败: ${e.message}`)
    }
  }

  const handleAddField = () => {
    const newField = createFieldNode({ fieldName: '新字段', type: 'string' })
    const updated = { ...schema, children: [...schema.children, newField] }
    onSchemaChange(updated)
  }

  const toggleDarkMode = () => {
    document.documentElement.classList.toggle('dark')
  }

  return (
    <div className="bg-white border-b border-gray-200 px-4 py-2 flex items-center gap-2 flex-wrap">
      <button onClick={handleLoad} className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600">
        加载文件
      </button>
      <button onClick={handleSave} className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600">
        保存
      </button>
      <button onClick={handleAddField} className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600">
        添加字段
      </button>
      <button onClick={handleLoadExample} className="px-3 py-1 bg-gray-500 text-white rounded text-sm hover:bg-gray-600">
        加载示例
      </button>
      <div className="h-6 w-px bg-gray-300" />
      <button onClick={handleExportYaml} className="px-3 py-1 bg-purple-500 text-white rounded text-sm hover:bg-purple-600">
        导出 YAML
      </button>
      <button onClick={handleExportJson} className="px-3 py-1 bg-purple-500 text-white rounded text-sm hover:bg-purple-600">
        导出 JSON
      </button>
      <button onClick={handleValidate} className="px-3 py-1 bg-orange-500 text-white rounded text-sm hover:bg-orange-600">
        校验
      </button>
      <button onClick={toggleDarkMode} className="px-3 py-1 bg-gray-700 text-white rounded text-sm hover:bg-gray-600">
        深色
      </button>
      {onUndo && (
        <button onClick={onUndo} disabled={!canUndo} className="px-3 py-1 bg-gray-300 text-gray-700 rounded text-sm hover:bg-gray-400 disabled:opacity-50">
          撤销
        </button>
      )}
      {onRedo && (
        <button onClick={onRedo} disabled={!canRedo} className="px-3 py-1 bg-gray-300 text-gray-700 rounded text-sm hover:bg-gray-400 disabled:opacity-50">
          重做
        </button>
      )}
      {filePath && <span className="text-gray-500 text-sm ml-2">{filePath}</span>}
      {message && <span className="text-gray-600 text-sm ml-2">{message}</span>}
    </div>
  )
}

export default Toolbar
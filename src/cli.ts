import { parseYamlToSchema, serializeToYaml, serializeToJson } from './utils/schemaParser'
import { validateSchema } from './utils/schemaValidator'
import { readFileSync, writeFileSync } from 'fs'
import { resolve } from 'path'

interface CliArgs {
  command: string
  file?: string
  output?: string
}

function runCli(args: CliArgs) {
  const { command, file, output } = args

  switch (command) {
    case 'load': {
      if (!file) {
        console.error('请指定文件路径: --file <path>')
        process.exit(1)
      }
      const content = readFileSync(resolve(file), 'utf-8')
      const schema = parseYamlToSchema(content)
      console.log('✓ Schema 加载成功')
      console.log(`  字段数: ${schema.children.length}`)
      console.log(`  类型: ${schema.type}`)
      break
    }
    case 'validate': {
      if (!file) {
        console.error('请指定文件路径: --file <path>')
        process.exit(1)
      }
      const content = readFileSync(resolve(file), 'utf-8')
      const schema = parseYamlToSchema(content)
      const result = validateSchema(schema)
      if (result.valid) {
        console.log('✓ Schema 校验通过')
      } else {
        console.error('✗ Schema 校验失败:')
        result.errors.forEach(e => console.error(`  - ${e}`))
        process.exit(1)
      }
      break
    }
    case 'export-yaml': {
      if (!file) {
        console.error('请指定文件路径: --file <path>')
        process.exit(1)
      }
      const content = readFileSync(resolve(file), 'utf-8')
      const schema = parseYamlToSchema(content)
      const yaml = serializeToYaml(schema)
      const outPath = output || file.replace(/\.(yaml|yml|json)$/, '_out.yaml')
      writeFileSync(outPath, yaml, 'utf-8')
      console.log(`✓ 已导出: ${outPath}`)
      break
    }
    case 'export-json': {
      if (!file) {
        console.error('请指定文件路径: --file <path>')
        process.exit(1)
      }
      const content = readFileSync(resolve(file), 'utf-8')
      const schema = parseYamlToSchema(content)
      const json = serializeToJson(schema)
      const outPath = output || file.replace(/\.(yaml|yml|json)$/, '_out.json')
      writeFileSync(outPath, json, 'utf-8')
      console.log(`✓ 已导出: ${outPath}`)
      break
    }
    default:
      console.error(`未知命令: ${command}`)
      console.error('可用命令: load, validate, export-yaml, export-json')
      process.exit(1)
  }
}

// Simple CLI parser
const argv = process.argv.slice(2)
const command = argv[0]
const getOpt = (opt: string) => {
  const idx = argv.indexOf(opt)
  return idx !== -1 ? argv[idx + 1] : undefined
}

if (!command) {
  console.error('用法: node cli.js <command> [options]')
  console.error('命令: load, validate, export-yaml, export-json')
  process.exit(1)
}

runCli({ command, file: getOpt('--file'), output: getOpt('--output') })
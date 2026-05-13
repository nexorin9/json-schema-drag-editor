# 接口契约拖拽编辑器

JSON Schema 可视化编辑器 —— 零编码拖拽填写，生成合规契约文件。

## 功能特性

- 拖拽式字段编辑，无需手写 JSON Schema YAML
- 支持 type、format、enum、pattern、minLength、maxLength 等约束配置
- 树形结构展示，父子嵌套一目了然
- Schema 合法性校验（基于 ajv）
- 导出合规 YAML 契约文件
- Rich CLI 辅助工具（加载文件、校验、导出）

## 技术栈

- Electron + React + Vite
- @dnd-kit 拖拽库
- TailwindCSS 样式
- ajv JSON Schema 校验
- js-yaml YAML 序列化

## 快速开始

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 构建桌面应用
npm run build
```

## 使用说明

1. 启动应用后，点击「加载示例」或自行导入现有 JSON Schema YAML 文件
2. 在左侧树形结构中拖拽字段调整顺序
3. 选中字段后在右侧面板配置属性（type、format、约束等）
4. 点击「导出」生成合规 YAML 契约文件
5. 使用内置校验功能验证 Schema 合法性

---

## 支持作者

如果您觉得这个项目对您有帮助，欢迎打赏支持！
Wechat:gdgdmp
![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| 币种 | 地址 |
|------|------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |
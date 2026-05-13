# Interface Contract Drag Editor

JSON Schema Visual Editor — Zero-code drag-and-fill to generate compliant contract files.

## Features

- Drag-and-drop field editing, no need to write JSON Schema YAML manually
- Supports type, format, enum, pattern, minLength, maxLength and other constraint configurations
- Tree structure display, parent-child nesting at a glance
- Schema validity validation (based on ajv)
- Export compliant YAML contract files
- Rich CLI helper tools (load files, validate, export)

## Tech Stack

- Electron + React + Vite
- @dnd-kit for drag and drop
- TailwindCSS styling
- ajv JSON Schema validation
- js-yaml YAML serialization

## Quick Start

```bash
# Install dependencies
npm install

# Development mode
npm run dev

# Build desktop application
npm run build
```

## Usage

1. After launching the app, click "Load Example" or import an existing JSON Schema YAML file
2. Drag fields in the left tree structure to reorder them
3. Select a field and configure properties (type, format, constraints, etc.) in the right panel
4. Click "Export" to generate a compliant YAML contract file
5. Use the built-in validation feature to verify Schema legality
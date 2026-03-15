# MCP Sample Server

A sample Model Context Protocol (MCP) server demonstrating how to build MCP integrations.

## What This Server Provides

### 1. Resources
- **note://welcome** - A welcome message
- **note://tips** - MCP tips and information

Resources are read-only data sources that LLMs can access.

### 2. Tools
- **calculate** - Perform basic math (add, subtract, multiply, divide)
- **save_note** - Save notes to the server's memory

Tools are functions that LLMs can call to perform actions.

### 3. Prompts
- **summarize_notes** - Generate a summary of all notes
- **math_tutor** - Get help with a math topic (requires topic argument)

Prompts are pre-defined templates that can be reused.

## Installation

```bash
npm install
npm run build
```

## Usage

### Running Standalone
```bash
npm start
```

### Integrating with Claude Desktop

Add to your Claude Desktop config file:

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "sample-server": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-sample-server/dist/index.js"]
    }
  }
}
```

Then restart Claude Desktop.

## How It Works

1. **Server Initialization** - Creates an MCP server with stdio transport
2. **Capability Declaration** - Declares support for resources, tools, and prompts
3. **Request Handlers** - Implements handlers for:
   - `ListResources` / `ReadResource`
   - `ListTools` / `CallTool`
   - `ListPrompts` / `GetPrompt`

## Project Structure

```
mcp-sample-server/
├── src/
│   └── index.ts          # Main server implementation
├── dist/                 # Compiled JavaScript (generated)
├── package.json
├── tsconfig.json
└── README.md
```

## Key Concepts

### Resources
Resources are data sources (files, databases, APIs) that the LLM can read. Each resource has:
- **URI** - Unique identifier (e.g., `note://welcome`)
- **Name** - Human-readable name
- **MIME type** - Content type

### Tools
Tools are functions the LLM can execute. Each tool defines:
- **Name** - Unique identifier
- **Description** - What the tool does
- **Input Schema** - JSON Schema for parameters

### Prompts
Prompts are reusable templates. They can:
- Accept arguments
- Return pre-formatted messages
- Provide consistent interactions

## Next Steps

1. **Add more resources** - Connect to real databases, APIs, or file systems
2. **Create custom tools** - Add domain-specific functionality
3. **Design prompts** - Create templates for common tasks
4. **Error handling** - Add robust error handling and validation
5. **Authentication** - Implement secure access controls

## Learn More

- [MCP Documentation](https://modelcontextprotocol.io)
- [MCP Specification](https://spec.modelcontextprotocol.io)
- [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)

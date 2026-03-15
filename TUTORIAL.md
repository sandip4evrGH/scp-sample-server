# MCP Tutorial: Understanding Model Context Protocol

## What is MCP?

**Model Context Protocol (MCP)** is an open standard that enables seamless integration between LLM applications and external data sources or tools. Think of it as USB-C for AI applications - one protocol, unlimited connections.

## Architecture Overview

```
┌─────────────┐
│   Claude    │
│   Desktop   │  ← MCP Client
└──────┬──────┘
       │ MCP Protocol (stdio/HTTP)
       ├─────────────┬─────────────┬──────────────┐
       │             │             │              │
┌──────▼──────┐ ┌───▼─────┐ ┌─────▼──────┐ ┌────▼─────┐
│   File      │ │Database │ │   APIs     │ │  Tools   │
│   Server    │ │ Server  │ │   Server   │ │  Server  │
└─────────────┘ └─────────┘ └────────────┘ └──────────┘
                     ▲ MCP Servers
```

## Core Components

### 1. Resources (Read-Only Data)
Resources provide data that LLMs can read:
- Files from a filesystem
- Database records
- API responses
- Documentation

**Example from our server:**
```typescript
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: [
      {
        uri: "note://welcome",
        name: "Welcome Note",
        mimeType: "text/plain",
      }
    ]
  };
});
```

### 2. Tools (Actions)
Tools allow LLMs to perform operations:
- Run calculations
- Execute API calls
- Modify data
- Trigger workflows

**Example from our server:**
```typescript
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "calculate") {
    const { operation, a, b } = args;
    // Perform calculation...
  }
});
```

### 3. Prompts (Templates)
Prompts are reusable conversation starters:
- Task templates
- Workflows
- Context injection

**Example from our server:**
```typescript
server.setRequestHandler(GetPromptRequestSchema, async (request) => {
  if (request.params.name === "math_tutor") {
    return {
      messages: [{
        role: "user",
        content: {
          type: "text",
          text: `I need help with ${topic}...`
        }
      }]
    };
  }
});
```

## How Communication Works

### Request-Response Flow

1. **Client connects** to MCP server via stdio or HTTP
2. **Client discovers** capabilities (resources, tools, prompts)
3. **Client requests** data or action
4. **Server responds** with results

### Example Flow: Using the Calculator Tool

```
Client: "List available tools"
Server: [{name: "calculate", description: "...", inputSchema: {...}}]

Client: "Call tool 'calculate' with {operation: 'add', a: 5, b: 3}"
Server: {content: [{type: "text", text: "Result: 8"}]}
```

## Testing Your Server

### Method 1: Using MCP Inspector
The official MCP Inspector provides a GUI for testing:

```bash
npx @modelcontextprotocol/inspector node dist/index.js
```

This opens a web interface where you can:
- List and read resources
- Call tools with parameters
- Test prompts
- See all requests/responses

### Method 2: Integrate with Claude Desktop

1. Open Claude Desktop config:
   - **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`
   - **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`

2. Add server configuration:
```json
{
  "mcpServers": {
    "sample-server": {
      "command": "node",
      "args": ["D:\\workspace\\antigravity_projects\\mcp-sample-server\\dist\\index.js"]
    }
  }
}
```

3. Restart Claude Desktop

4. Look for the 🔌 icon indicating connected servers

## Real-World Use Cases

### 1. Database Integration
```typescript
// Expose database as MCP resources
{
  uri: "postgres://users/123",
  name: "User Record",
  mimeType: "application/json"
}
```

### 2. API Wrapper
```typescript
// Turn REST API into MCP tools
{
  name: "create_ticket",
  description: "Create a support ticket in Jira"
}
```

### 3. File System Access
```typescript
// Provide filesystem as resources
{
  uri: "file:///project/README.md",
  name: "Project Documentation"
}
```

### 4. Custom Workflows
```typescript
// Define multi-step processes
{
  name: "deploy_to_production",
  description: "Run tests, build, and deploy"
}
```

## Key Design Principles

### 1. Separation of Concerns
- **MCP Servers**: Focus on providing data/capabilities
- **LLM Applications**: Focus on AI reasoning
- **Protocol**: Standardizes communication

### 2. Discoverability
Clients can discover capabilities at runtime:
- No hardcoded knowledge needed
- Dynamic tool/resource registration
- Self-documenting interfaces

### 3. Security
- Servers control what's exposed
- Tools can require authentication
- Input validation via JSON Schema

### 4. Flexibility
- Multiple transport options (stdio, HTTP)
- Language-agnostic protocol
- Extensible design

## Common Patterns

### Pattern 1: Read-Only Data Provider
Best for: Documentation, logs, monitoring
```typescript
// Only implement resource handlers
ListResourcesRequestSchema
ReadResourceRequestSchema
```

### Pattern 2: Action Executor
Best for: Automations, integrations
```typescript
// Only implement tool handlers
ListToolsRequestSchema
CallToolRequestSchema
```

### Pattern 3: Hybrid Server
Best for: Complete systems
```typescript
// Implement all handlers
// Resources for reading
// Tools for actions
// Prompts for workflows
```

## Debugging Tips

### Enable Logging
```typescript
console.error("Debug info");  // Goes to stderr, not stdout
```

### Test with Inspector
```bash
npx @modelcontextprotocol/inspector node dist/index.js
```

### Check Schemas
Validate input/output against MCP schemas to ensure compliance.

### Handle Errors Gracefully
```typescript
try {
  // Operation
} catch (error) {
  throw new Error(`Descriptive message: ${error}`);
}
```

## Next Steps

1. **Explore official servers**: Check the [MCP servers repository](https://github.com/modelcontextprotocol/servers) for examples
2. **Build your own**: Start with a simple use case (file reader, API wrapper)
3. **Share with community**: Publish your server for others to use
4. **Read the spec**: [MCP Specification](https://spec.modelcontextprotocol.io)

## Further Reading

- [Official MCP Documentation](https://modelcontextprotocol.io)
- [TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)
- [Python SDK](https://github.com/modelcontextprotocol/python-sdk)
- [Community Servers](https://github.com/modelcontextprotocol/servers)





Great question! MCP and n8n serve very different purposes, though they both involve connecting things together. Let me break down the key differences:

n8n: Workflow Automation
n8n is a workflow automation platform (like Zapier or Make):

Purpose: Automate business processes and connect apps
User: Humans design workflows visually
Execution: Pre-defined triggers → actions → outputs
Example: "When a form is submitted → save to database → send email → post to Slack"

Trigger (Form Submit) 
  → Node (Save to DB)
    → Node (Send Email)
      → Node (Post to Slack)
MCP: AI-First Integration
MCP is a protocol for LLMs to access data and tools:

Purpose: Extend LLM capabilities with external resources
User: AI decides what to use based on context
Execution: LLM reasons → chooses tools → performs actions
Example: User asks "What's in my database?" → LLM uses MCP to query database → returns answer

User Question
  → LLM reasoning
    → LLM discovers available MCP tools
      → LLM calls appropriate tool(s)
        → LLM synthesizes response
Key Differences
Aspect	n8n	MCP
Who decides	Human pre-programs workflow	AI decides dynamically
Flexibility	Fixed workflow	AI adapts to context
Interface	Visual drag-and-drop	Protocol/API
Execution	Triggered by events	Called by LLM as needed
Use case	Automate repetitive tasks	Extend AI capabilities
Concrete Example
n8n Workflow:

EVERY DAY at 9 AM:
  1. Fetch new GitHub issues
  2. Create Notion page for each
  3. Send Slack summary
→ Fixed, scheduled, predictable

MCP Server:

// Expose GitHub & Notion as MCP resources/tools
// LLM can now:
- "Show me high-priority GitHub issues"
- "Create a Notion page for issue #123"
- "Summarize this week's issues"
→ Dynamic, conversational, context-aware

Can They Work Together?
Yes! You could:

Build an n8n workflow that triggers when certain events happen
Build an MCP server that lets an AI query/control n8n workflows
Use n8n to orchestrate complex processes that MCP tools call
When to Use Each
Use n8n when:

You need scheduled/triggered automation
Workflows are predictable and repeatable
You want a visual interface for non-developers
Example: "Every time someone signs up, add them to CRM and email list"
Use MCP when:

You want AI to access your data/tools
Tasks require reasoning and context
You want conversational interfaces
Example: "Ask Claude about my database, files, or APIs naturally"
Does this clarify the difference? Are you thinking about building something that combines both approaches?
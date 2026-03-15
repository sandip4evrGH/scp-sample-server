#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

// In-memory note storage
const notes: Record<string, string> = {
  "welcome": "Welcome to the MCP Sample Server!",
  "tips": "MCP allows LLMs to access external resources and tools seamlessly."
};

// Create an MCP server
const server = new Server(
  {
    name: "mcp-sample-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      resources: {},
      tools: {},
      prompts: {},
    },
  }
);

// Handler 1: List available resources
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: [
      {
        uri: "note://welcome",
        name: "Welcome Note",
        description: "A welcome message",
        mimeType: "text/plain",
      },
      {
        uri: "note://tips",
        name: "MCP Tips",
        description: "Helpful tips about MCP",
        mimeType: "text/plain",
      },
    ],
  };
});

// Handler 2: Read a specific resource
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const uri = request.params.uri;

  if (uri.startsWith("note://")) {
    const noteId = uri.replace("note://", "");
    const content = notes[noteId];

    if (!content) {
      throw new Error(`Note not found: ${noteId}`);
    }

    return {
      contents: [
        {
          uri,
          mimeType: "text/plain",
          text: content,
        },
      ],
    };
  }

  throw new Error(`Unsupported URI scheme: ${uri}`);
});

// Handler 3: List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "calculate",
        description: "Perform basic mathematical calculations (add, subtract, multiply, divide)",
        inputSchema: {
          type: "object",
          properties: {
            operation: {
              type: "string",
              enum: ["add", "subtract", "multiply", "divide"],
              description: "The mathematical operation to perform",
            },
            a: {
              type: "number",
              description: "First number",
            },
            b: {
              type: "number",
              description: "Second number",
            },
          },
          required: ["operation", "a", "b"],
        },
      },
      {
        name: "save_note",
        description: "Save a note with a given ID and content",
        inputSchema: {
          type: "object",
          properties: {
            id: {
              type: "string",
              description: "Unique identifier for the note",
            },
            content: {
              type: "string",
              description: "The content of the note",
            },
          },
          required: ["id", "content"],
        },
      },
    ],
  };
});

// Handler 4: Execute a tool
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "calculate") {
    const { operation, a, b } = args as { operation: string; a: number; b: number };
    let result: number;

    switch (operation) {
      case "add":
        result = a + b;
        break;
      case "subtract":
        result = a - b;
        break;
      case "multiply":
        result = a * b;
        break;
      case "divide":
        if (b === 0) {
          throw new Error("Division by zero");
        }
        result = a / b;
        break;
      default:
        throw new Error(`Unknown operation: ${operation}`);
    }

    return {
      content: [
        {
          type: "text",
          text: `Result: ${result}`,
        },
      ],
    };
  }

  if (name === "save_note") {
    const { id, content } = args as { id: string; content: string };
    notes[id] = content;

    return {
      content: [
        {
          type: "text",
          text: `Note saved successfully with ID: ${id}`,
        },
      ],
    };
  }

  throw new Error(`Unknown tool: ${name}`);
});

// Handler 5: List available prompts
server.setRequestHandler(ListPromptsRequestSchema, async () => {
  return {
    prompts: [
      {
        name: "summarize_notes",
        description: "Summarize all available notes",
      },
      {
        name: "math_tutor",
        description: "Get help with math problems",
        arguments: [
          {
            name: "topic",
            description: "The math topic you need help with",
            required: true,
          },
        ],
      },
    ],
  };
});

// Handler 6: Get a specific prompt
server.setRequestHandler(GetPromptRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "summarize_notes") {
    const notesList = Object.entries(notes)
      .map(([id, content]) => `- ${id}: ${content}`)
      .join("\n");

    return {
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Please summarize these notes:\n\n${notesList}`,
          },
        },
      ],
    };
  }

  if (name === "math_tutor") {
    const topic = (args as { topic: string })?.topic || "general math";

    return {
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `I need help with ${topic}. Please explain the concept clearly and provide examples.`,
          },
        },
      ],
    };
  }

  throw new Error(`Unknown prompt: ${name}`);
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("MCP Sample Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});

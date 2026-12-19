import { Router } from "express";
import { GoogleGenAI, type Content, type Part } from "@google/genai";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { verifyToken } from "../middleware/auth";
import { createMcpServer } from "../mcp/server";

const router = Router();

const SYSTEM_PROMPT =
  "You answer questions about a vacations database. Always use the provided " +
  "tools to get data and never invent numbers. Answer in English, short and " +
  "clear. If the question is not about the vacations database, say that you " +
  "can only answer questions about the vacations. For questions about " +
  "countries, regions or continents (for example Europe), list the matching " +
  "vacations and decide from the destination names which ones fit. " +
  "Write every date as DD/MM/YYYY. " +
  "Use plain text only, never markdown symbols such as asterisks; for " +
  "lists, write one item per line starting with a dash.";

// POST /api/mcp/ask   body: { question }
router.post("/ask", verifyToken, async (req, res) => {
  const question = String(req.body?.question ?? "").trim();

  if (!question) {
    res.status(400).json({ message: "Question is required" });
    return;
  }
  if (question.length > 300) {
    res.status(400).json({ message: "Question is too long" });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ message: "AI is not configured on the server" });
    return;
  }

  const server = createMcpServer();
  const client = new Client({ name: "vacations-backend", version: "1.0.0" });
  const [clientTransport, serverTransport] =
    InMemoryTransport.createLinkedPair();

  try {
    await Promise.all([
      server.connect(serverTransport),
      client.connect(clientTransport),
    ]);

    const { tools } = await client.listTools();
    const functionDeclarations = tools.map((tool) => {
      const { $schema, ...schema } = tool.inputSchema as Record<
        string,
        unknown
      >;
      return {
        name: tool.name,
        description: tool.description,
        parametersJsonSchema: schema,
      };
    });

    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";
    const config = {
      systemInstruction: SYSTEM_PROMPT,
      tools: [{ functionDeclarations }],
    };

    const contents: Content[] = [{ role: "user", parts: [{ text: question }] }];
    const toolsUsed: { name: string; args: unknown }[] = [];
    let answer = "";

    for (let step = 0; step < 5; step++) {
      const response = await ai.models.generateContent({
        model,
        contents,
        config,
      });
      const calls = response.functionCalls;

      if (!calls || calls.length === 0) {
        answer = response.text ?? "";
        break;
      }

      contents.push(response.candidates![0].content as Content);

      const parts: Part[] = [];
      for (const call of calls) {
        const result = await client.callTool({
          name: call.name!,
          arguments: call.args ?? {},
        });
        const text = (result.content as { text?: string }[])
          .map((c) => c.text ?? "")
          .join("");
        toolsUsed.push({ name: call.name!, args: call.args });
        parts.push({
          functionResponse: { name: call.name!, response: { result: text } },
        });
      }
      contents.push({ role: "user", parts });
    }

    res.json({ answer, toolsUsed });
  } catch (err) {
    console.error("MCP error:", err);
    res
      .status(502)
      .json({ message: "The AI service is not available right now" });
  } finally {
    await client.close().catch(() => {});
    await server.close().catch(() => {});
  }
});

export default router;

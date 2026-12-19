// @ts-nocheck
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { RowDataPacket } from "mysql2";
import { pool } from "../db";

const statusSchema = z
  .enum(["all", "active", "upcoming", "past"])
  .describe(
    "active = currently running, upcoming = not started yet, past = already ended, all = every vacation",
  );

function statusClause(status: string): string {
  switch (status) {
    case "active":
      return "start_date <= CURDATE() AND end_date >= CURDATE()";
    case "upcoming":
      return "start_date > CURDATE()";
    case "past":
      return "end_date < CURDATE()";
    default:
      return "1 = 1";
  }
}

function asText(data: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(data) }] };
}

export function createMcpServer(): McpServer {
  const server = new McpServer({ name: "vacations-db", version: "1.0.0" });
  // Simplifies the SDK types (avoids TS2589 "excessively deep")
  const registerTool = server.registerTool.bind(server) as (
    name: string,
    config: unknown,
    handler: (args: any) => Promise<unknown>,
  ) => void;

  registerTool(
    "count_vacations",
    {
      description: "Count the vacations in the database by status.",
      inputSchema: { status: statusSchema },
    },
    async ({ status }) => {
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT COUNT(*) AS total FROM vacations WHERE ${statusClause(status)}`,
      );
      return asText({ status, total: rows[0].total });
    },
  );

  registerTool(
    "average_price",
    {
      description: "Average price of the vacations, filtered by status.",
      inputSchema: { status: statusSchema },
    },
    async ({ status }) => {
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT ROUND(AVG(price), 2) AS averagePrice, COUNT(*) AS vacationsCount
         FROM vacations WHERE ${statusClause(status)}`,
      );
      return asText({ status, ...rows[0] });
    },
  );

  registerTool(
    "list_vacations",
    {
      description:
        "List vacations (destination with country, dates, price) filtered by status. " +
        "Use it for questions about countries, regions or continents: read the " +
        "destination names and decide yourself which ones match.",
      inputSchema: { status: statusSchema },
    },
    async ({ status }) => {
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT destination, start_date AS startDate, end_date AS endDate, price
         FROM vacations WHERE ${statusClause(status)}
         ORDER BY start_date ASC`,
      );
      return asText({ status, vacations: rows });
    },
  );

  registerTool(
    "most_liked_vacations",
    {
      description: "The vacations with the most likes, with their like count.",
      inputSchema: { limit: z.number().int().min(1).max(12).optional() },
    },
    async ({ limit }) => {
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT v.destination, COUNT(l.user_id) AS likes
         FROM vacations v
         LEFT JOIN likes l ON l.vacation_id = v.id
         GROUP BY v.id, v.destination
         ORDER BY likes DESC, v.destination ASC
         LIMIT ?`,
        [limit ?? 3],
      );
      return asText({ vacations: rows });
    },
  );

  return server;
}

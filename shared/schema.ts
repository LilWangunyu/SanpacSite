import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, decimal, jsonb, serial, boolean } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull(), // operator, technician, team-leader, engineer, director
  createdAt: timestamp("created_at").defaultNow(),
});

export const tickets = pgTable("tickets", {
  id: serial("id").primaryKey(),
  ticketNumber: text("ticket_number").notNull().unique(), // SAN0001, SAN0002, etc.
  type: text("type").notNull(), // breakdown, planned
  status: text("status").notNull().default("created"), // created, authorized, in-progress, completed, reviewed, approved, closed
  priority: text("priority").default("normal"), // low, normal, high, urgent
  
  // Basic ticket info
  operatorName: text("operator_name").notNull(),
  machineName: text("machine_name").notNull(),
  problemDescription: text("problem_description").notNull(),
  issueType: text("issue_type"), // electrical, mechanical, other
  timeOccurred: timestamp("time_occurred"),
  
  // Workflow data stored as JSON
  operatorData: jsonb("operator_data"),
  technicianData: jsonb("technician_data"),
  teamLeaderData: jsonb("team_leader_data"),
  engineerData: jsonb("engineer_data"),
  directorData: jsonb("director_data"),
  
  // Cost tracking
  totalCost: decimal("total_cost", { precision: 10, scale: 2 }).default("0"),
  spareParts: jsonb("spare_parts"), // Array of spare parts with costs
  
  // Tracking
  shift: text("shift"), // day, night
  assignedTechnician: text("assigned_technician"),
  startedBy: text("started_by"),
  completedBy: text("completed_by"),
  
  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  authorizedAt: timestamp("authorized_at"),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  reviewedAt: timestamp("reviewed_at"),
  approvedAt: timestamp("approved_at"),
  closedAt: timestamp("closed_at"),
});

export const ticketFiles = pgTable("ticket_files", {
  id: serial("id").primaryKey(),
  ticketId: integer("ticket_id").notNull().references(() => tickets.id),
  filename: text("filename").notNull(),
  originalName: text("original_name").notNull(),
  mimeType: text("mime_type").notNull(),
  size: integer("size").notNull(),
  uploadedBy: text("uploaded_by").notNull(),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

export const ticketCounter = pgTable("ticket_counter", {
  id: serial("id").primaryKey(),
  lastTicketNumber: integer("last_ticket_number").notNull().default(0),
});

// Relations
export const ticketRelations = relations(tickets, ({ many }) => ({
  files: many(ticketFiles),
}));

export const ticketFileRelations = relations(ticketFiles, ({ one }) => ({
  ticket: one(tickets, {
    fields: [ticketFiles.ticketId],
    references: [tickets.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  role: true,
});

export const insertTicketSchema = createInsertSchema(tickets).omit({
  id: true,
  ticketNumber: true,
  createdAt: true,
  authorizedAt: true,
  startedAt: true,
  completedAt: true,
  reviewedAt: true,
  approvedAt: true,
  closedAt: true,
});

export const updateTicketSchema = insertTicketSchema.partial().extend({
  authorizedAt: z.date().optional(),
  startedAt: z.date().optional(),
  completedAt: z.date().optional(),
  reviewedAt: z.date().optional(),
  approvedAt: z.date().optional(),
  closedAt: z.date().optional(),
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertTicket = z.infer<typeof insertTicketSchema>;
export type UpdateTicket = z.infer<typeof updateTicketSchema>;
export type Ticket = typeof tickets.$inferSelect;
export type TicketFile = typeof ticketFiles.$inferSelect;

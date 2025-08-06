import { tickets, ticketFiles, ticketCounter, users, type User, type InsertUser, type Ticket, type InsertTicket, type UpdateTicket, type TicketFile } from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and, or, gte, lte } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Ticket management
  createTicket(ticket: InsertTicket): Promise<Ticket>;
  getTicket(id: number): Promise<Ticket | undefined>;
  getTicketByNumber(ticketNumber: string): Promise<Ticket | undefined>;
  updateTicket(id: number, updates: UpdateTicket): Promise<Ticket>;
  getTickets(filters?: {
    status?: string;
    type?: string;
    assignedTechnician?: string;
    dateFrom?: Date;
    dateTo?: Date;
  }): Promise<Ticket[]>;
  getTicketStats(): Promise<{
    activeTickets: number;
    breakdownTickets: number;
    plannedMaintenance: number;
    monthlyCosts: number;
    urgentBreakdowns: number;
    avgResponseTime: number;
    upcomingMaintenance: number;
    pendingAuthorizations: number;
    workInProgress: number;
    pendingReview: number;
    directorApproval: number;
  }>;

  // File management
  addTicketFile(file: Omit<TicketFile, 'id' | 'uploadedAt'>): Promise<TicketFile>;
  getTicketFiles(ticketId: number): Promise<TicketFile[]>;
  deleteTicketFile(id: number): Promise<void>;

  // Utility
  generateTicketNumber(): Promise<string>;
  getCurrentShift(): string;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async generateTicketNumber(): Promise<string> {
    const [counter] = await db
      .select()
      .from(ticketCounter)
      .limit(1);

    let nextNumber: number;
    if (!counter) {
      await db.insert(ticketCounter).values({ lastTicketNumber: 1 });
      nextNumber = 1;
    } else {
      nextNumber = counter.lastTicketNumber + 1;
      await db
        .update(ticketCounter)
        .set({ lastTicketNumber: nextNumber })
        .where(eq(ticketCounter.id, counter.id));
    }

    return `SAN${nextNumber.toString().padStart(4, '0')}`;
  }

  getCurrentShift(): string {
    // Get current hour in East Africa Time using Intl API
    const now = new Date();
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Africa/Nairobi',
      hour: 'numeric',
      minute: 'numeric',
      hour12: false
    });
    
    const timeString = formatter.format(now);
    const [hourStr, minuteStr] = timeString.split(':');
    const hour = parseInt(hourStr);
    const minutes = parseInt(minuteStr);
    
    // Day Shift: 7:00 AM - 6:30 PM, Night Shift: 6:30 PM - 7:00 AM (EAT)
    if (hour >= 7 && hour < 18) {
      return 'day';
    } else if (hour === 18 && minutes < 30) {
      return 'day'; 
    } else {
      return 'night';
    }
  }

  async createTicket(insertTicket: InsertTicket): Promise<Ticket> {
    const ticketNumber = await this.generateTicketNumber();
    const shift = this.getCurrentShift();

    const [ticket] = await db
      .insert(tickets)
      .values({
        ...insertTicket,
        ticketNumber,
        shift,
      })
      .returning();
    return ticket;
  }

  async getTicket(id: number): Promise<Ticket | undefined> {
    const [ticket] = await db.select().from(tickets).where(eq(tickets.id, id));
    return ticket || undefined;
  }

  async getTicketByNumber(ticketNumber: string): Promise<Ticket | undefined> {
    const [ticket] = await db.select().from(tickets).where(eq(tickets.ticketNumber, ticketNumber));
    return ticket || undefined;
  }

  async updateTicket(id: number, updates: UpdateTicket): Promise<Ticket> {
    const [ticket] = await db
      .update(tickets)
      .set(updates)
      .where(eq(tickets.id, id))
      .returning();
    return ticket;
  }

  async getTickets(filters?: {
    status?: string;
    type?: string;
    assignedTechnician?: string;
    dateFrom?: Date;
    dateTo?: Date;
  }): Promise<Ticket[]> {
    let query = db.select().from(tickets);

    const conditions = [];
    if (filters?.status) {
      conditions.push(eq(tickets.status, filters.status));
    }
    if (filters?.type) {
      conditions.push(eq(tickets.type, filters.type));
    }
    if (filters?.assignedTechnician) {
      conditions.push(eq(tickets.assignedTechnician, filters.assignedTechnician));
    }
    if (filters?.dateFrom) {
      conditions.push(gte(tickets.createdAt, filters.dateFrom));
    }
    if (filters?.dateTo) {
      conditions.push(lte(tickets.createdAt, filters.dateTo));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    return await query.orderBy(desc(tickets.createdAt));
  }

  async getTicketStats() {
    const activeTickets = await db
      .select({ count: sql<number>`count(*)` })
      .from(tickets)
      .where(or(
        eq(tickets.status, 'created'),
        eq(tickets.status, 'authorized'),
        eq(tickets.status, 'in-progress'),
        eq(tickets.status, 'completed'),
        eq(tickets.status, 'reviewed'),
        eq(tickets.status, 'approved')
      ));

    const breakdownTickets = await db
      .select({ count: sql<number>`count(*)` })
      .from(tickets)
      .where(and(
        eq(tickets.type, 'breakdown'),
        or(
          eq(tickets.status, 'created'),
          eq(tickets.status, 'authorized'),
          eq(tickets.status, 'in-progress'),
          eq(tickets.status, 'completed'),
          eq(tickets.status, 'reviewed'),
          eq(tickets.status, 'approved')
        )
      ));

    const plannedMaintenance = await db
      .select({ count: sql<number>`count(*)` })
      .from(tickets)
      .where(and(
        eq(tickets.type, 'planned'),
        or(
          eq(tickets.status, 'created'),
          eq(tickets.status, 'authorized'),
          eq(tickets.status, 'in-progress'),
          eq(tickets.status, 'completed'),
          eq(tickets.status, 'reviewed'),
          eq(tickets.status, 'approved')
        )
      ));

    const monthlyCosts = await db
      .select({ total: sql<number>`COALESCE(SUM(CAST(total_cost AS DECIMAL)), 0)` })
      .from(tickets)
      .where(gte(tickets.createdAt, new Date(new Date().getFullYear(), new Date().getMonth(), 1)));

    const urgentBreakdowns = await db
      .select({ count: sql<number>`count(*)` })
      .from(tickets)
      .where(and(
        eq(tickets.type, 'breakdown'),
        eq(tickets.priority, 'urgent'),
        or(
          eq(tickets.status, 'created'),
          eq(tickets.status, 'authorized'),
          eq(tickets.status, 'in-progress')
        )
      ));

    const pendingAuthorizations = await db
      .select({ count: sql<number>`count(*)` })
      .from(tickets)
      .where(eq(tickets.status, 'created'));

    const workInProgress = await db
      .select({ count: sql<number>`count(*)` })
      .from(tickets)
      .where(eq(tickets.status, 'in-progress'));

    const pendingReview = await db
      .select({ count: sql<number>`count(*)` })
      .from(tickets)
      .where(eq(tickets.status, 'completed'));

    const directorApproval = await db
      .select({ count: sql<number>`count(*)` })
      .from(tickets)
      .where(eq(tickets.status, 'reviewed'));

    return {
      activeTickets: activeTickets[0]?.count || 0,
      breakdownTickets: breakdownTickets[0]?.count || 0,
      plannedMaintenance: plannedMaintenance[0]?.count || 0,
      monthlyCosts: monthlyCosts[0]?.total || 0,
      urgentBreakdowns: urgentBreakdowns[0]?.count || 0,
      avgResponseTime: 12, // Calculate based on actual data
      upcomingMaintenance: 5, // Calculate based on scheduled maintenance
      pendingAuthorizations: pendingAuthorizations[0]?.count || 0,
      workInProgress: workInProgress[0]?.count || 0,
      pendingReview: pendingReview[0]?.count || 0,
      directorApproval: directorApproval[0]?.count || 0,
    };
  }

  async addTicketFile(file: Omit<TicketFile, 'id' | 'uploadedAt'>): Promise<TicketFile> {
    const [ticketFile] = await db
      .insert(ticketFiles)
      .values(file)
      .returning();
    return ticketFile;
  }

  async getTicketFiles(ticketId: number): Promise<TicketFile[]> {
    return db.select().from(ticketFiles).where(eq(ticketFiles.ticketId, ticketId));
  }

  async deleteTicketFile(id: number): Promise<void> {
    await db.delete(ticketFiles).where(eq(ticketFiles.id, id));
  }
}

export const storage = new DatabaseStorage();

import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTicketSchema, updateTicketSchema } from "@shared/schema";
import { z } from "zod";
import multer from "multer";
import path from "path";
import fs from "fs/promises";

const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Dashboard statistics
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getTicketStats();
      res.json(stats);
    } catch (error) {
      console.error("Error getting stats:", error);
      res.status(500).json({ message: "Failed to get statistics" });
    }
  });

  // Get all tickets with optional filters
  app.get("/api/tickets", async (req, res) => {
    try {
      const { status, type, assignedTechnician, dateFrom, dateTo } = req.query;
      
      const filters = {
        ...(status && { status: status as string }),
        ...(type && { type: type as string }),
        ...(assignedTechnician && { assignedTechnician: assignedTechnician as string }),
        ...(dateFrom && { dateFrom: new Date(dateFrom as string) }),
        ...(dateTo && { dateTo: new Date(dateTo as string) }),
      };

      const tickets = await storage.getTickets(Object.keys(filters).length > 0 ? filters : undefined);
      res.json(tickets);
    } catch (error) {
      console.error("Error getting tickets:", error);
      res.status(500).json({ message: "Failed to get tickets" });
    }
  });

  // Get specific ticket
  app.get("/api/tickets/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid ticket ID" });
      }

      const ticket = await storage.getTicket(id);
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }

      const files = await storage.getTicketFiles(id);
      res.json({ ...ticket, files });
    } catch (error) {
      console.error("Error getting ticket:", error);
      res.status(500).json({ message: "Failed to get ticket" });
    }
  });

  // Create new ticket
  app.post("/api/tickets", async (req, res) => {
    try {
      // Convert timeOccurred string to Date if needed
      if (req.body.timeOccurred && typeof req.body.timeOccurred === 'string') {
        req.body.timeOccurred = new Date(req.body.timeOccurred);
      }
      const ticketData = insertTicketSchema.parse(req.body);
      const ticket = await storage.createTicket(ticketData);
      
      // Simulate SMS notification
      console.log(`SMS: New ${ticket.type} ticket ${ticket.ticketNumber} created for ${ticket.machineName}`);
      
      res.status(201).json(ticket);
    } catch (error) {
      console.error("Error creating ticket:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid ticket data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create ticket" });
    }
  });

  // Update ticket
  app.patch("/api/tickets/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid ticket ID" });
      }

      const updates = updateTicketSchema.parse(req.body);
      
      // Add timestamp based on status change
      if (updates.status) {
        const now = new Date();
        switch (updates.status) {
          case 'authorized':
            updates.authorizedAt = now;
            break;
          case 'in-progress':
            updates.startedAt = now;
            break;
          case 'completed':
            updates.completedAt = now;
            break;
          case 'reviewed':
            updates.reviewedAt = now;
            break;
          case 'approved':
            updates.approvedAt = now;
            break;
          case 'closed':
            updates.closedAt = now;
            break;
        }
      }

      const ticket = await storage.updateTicket(id, updates);
      
      // Send SMS notifications based on ticket type and status
      if (updates.status) {
        let smsMessage = '';
        switch (updates.status) {
          case 'authorized':
            const issueType = ticket.issueType || 'general';
            if (issueType === 'electrical') {
              smsMessage = `SMS to ELECTRICAL technicians: Ticket ${ticket.ticketNumber} authorized for ${ticket.machineName}. Estimated cost: KSh ${updates.teamLeaderData?.estimatedCost || 'TBD'}`;
            } else if (issueType === 'mechanical') {
              smsMessage = `SMS to MECHANICAL technicians: Ticket ${ticket.ticketNumber} authorized for ${ticket.machineName}. Estimated cost: KSh ${updates.teamLeaderData?.estimatedCost || 'TBD'}`;
            } else {
              smsMessage = `SMS to ALL technicians: Ticket ${ticket.ticketNumber} authorized for ${ticket.machineName}. Estimated cost: KSh ${updates.teamLeaderData?.estimatedCost || 'TBD'}`;
            }
            break;
          default:
            smsMessage = `SMS: Ticket ${ticket.ticketNumber} status updated to ${updates.status}`;
        }
        console.log(smsMessage);
      }
      
      res.json(ticket);
    } catch (error) {
      console.error("Error updating ticket:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid update data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update ticket" });
    }
  });

  // Upload files for ticket
  app.post("/api/tickets/:id/files", upload.array('files', 10), async (req, res) => {
    try {
      const ticketId = parseInt(req.params.id);
      if (isNaN(ticketId)) {
        return res.status(400).json({ message: "Invalid ticket ID" });
      }

      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) {
        return res.status(400).json({ message: "No files uploaded" });
      }

      const uploadedFiles = [];
      for (const file of files) {
        const ticketFile = await storage.addTicketFile({
          ticketId,
          filename: file.filename,
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size,
          uploadedBy: req.body.uploadedBy || 'Unknown',
        });
        uploadedFiles.push(ticketFile);
      }

      res.status(201).json(uploadedFiles);
    } catch (error) {
      console.error("Error uploading files:", error);
      res.status(500).json({ message: "Failed to upload files" });
    }
  });

  // Get ticket files
  app.get("/api/tickets/:id/files", async (req, res) => {
    try {
      const ticketId = parseInt(req.params.id);
      if (isNaN(ticketId)) {
        return res.status(400).json({ message: "Invalid ticket ID" });
      }

      const files = await storage.getTicketFiles(ticketId);
      res.json(files);
    } catch (error) {
      console.error("Error getting ticket files:", error);
      res.status(500).json({ message: "Failed to get ticket files" });
    }
  });

  // Serve uploaded files
  app.get("/api/files/:filename", async (req, res) => {
    try {
      const filename = req.params.filename;
      const filePath = path.join("uploads", filename);
      
      try {
        await fs.access(filePath);
        res.sendFile(path.resolve(filePath));
      } catch {
        res.status(404).json({ message: "File not found" });
      }
    } catch (error) {
      console.error("Error serving file:", error);
      res.status(500).json({ message: "Failed to serve file" });
    }
  });

  // Get current shift
  app.get("/api/shift", (req, res) => {
    const shift = storage.getCurrentShift();
    const now = new Date();
    res.json({
      shift,
      time: now.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        timeZone: 'Africa/Nairobi',
        hour12: true
      }) + ' EAT'
    });
  });

  // Export endpoints
  app.get("/api/export/pdf", async (req, res) => {
    // TODO: Implement PDF export using PDFKit
    res.json({ message: "PDF export functionality to be implemented" });
  });

  app.get("/api/export/csv", async (req, res) => {
    // TODO: Implement CSV export
    res.json({ message: "CSV export functionality to be implemented" });
  });

  const httpServer = createServer(app);
  return httpServer;
}

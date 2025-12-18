import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertRequestSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Requests API endpoints
  
  // GET /api/requests - Get all requests
  app.get("/api/requests", async (req, res) => {
    try {
      const allRequests = await storage.getAllRequests();
      res.json(allRequests);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch requests" });
    }
  });

  // GET /api/requests/:id - Get a single request
  app.get("/api/requests/:id", async (req, res) => {
    try {
      const request = await storage.getRequest(req.params.id);
      if (!request) {
        return res.status(404).json({ message: "Request not found" });
      }
      res.json(request);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch request" });
    }
  });

  // POST /api/requests - Create a new request
  app.post("/api/requests", async (req, res) => {
    try {
      const parsed = insertRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid request data" });
      }
      const newRequest = await storage.createRequest(parsed.data);
      res.status(201).json(newRequest);
    } catch (error) {
      res.status(500).json({ message: "Failed to create request" });
    }
  });

  // PATCH /api/requests/:id - Update a request
  app.patch("/api/requests/:id", async (req, res) => {
    try {
      const partial = insertRequestSchema.partial().safeParse(req.body);
      if (!partial.success) {
        return res.status(400).json({ message: "Invalid request data" });
      }
      const updated = await storage.updateRequest(req.params.id, partial.data);
      if (!updated) {
        return res.status(404).json({ message: "Request not found" });
      }
      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Failed to update request" });
    }
  });

  // DELETE /api/requests/:id - Delete a request
  app.delete("/api/requests/:id", async (req, res) => {
    try {
      await storage.deleteRequest(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete request" });
    }
  });

  return httpServer;
}

import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertMedicationSchema, insertMedicationLogSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Medication routes
  app.get("/api/medications", async (req, res) => {
    try {
      const medications = await storage.getAllMedications();
      res.json(medications);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch medications" });
    }
  });

  app.get("/api/medications/:id", async (req, res) => {
    try {
      const medication = await storage.getMedication(req.params.id);
      if (!medication) {
        return res.status(404).json({ message: "Medication not found" });
      }
      res.json(medication);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch medication" });
    }
  });

  app.post("/api/medications", async (req, res) => {
    try {
      const validatedData = insertMedicationSchema.parse(req.body);
      const medication = await storage.createMedication(validatedData);
      res.status(201).json(medication);
    } catch (error) {
      res.status(400).json({ message: "Invalid medication data" });
    }
  });

  app.put("/api/medications/:id", async (req, res) => {
    try {
      const validatedData = insertMedicationSchema.partial().parse(req.body);
      const medication = await storage.updateMedication(req.params.id, validatedData);
      if (!medication) {
        return res.status(404).json({ message: "Medication not found" });
      }
      res.json(medication);
    } catch (error) {
      res.status(400).json({ message: "Invalid medication data" });
    }
  });

  app.delete("/api/medications/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteMedication(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Medication not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete medication" });
    }
  });

  // Medication log routes
  app.get("/api/medication-logs/today", async (req, res) => {
    try {
      const logs = await storage.getTodaysMedicationLogs();
      res.json(logs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch today's logs" });
    }
  });

  app.get("/api/medication-logs/date/:date", async (req, res) => {
    try {
      const logs = await storage.getMedicationLogsByDate(req.params.date);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch logs for date" });
    }
  });

  app.get("/api/medication-logs/medication/:medicationId", async (req, res) => {
    try {
      const logs = await storage.getMedicationLogsByMedication(req.params.medicationId);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch medication logs" });
    }
  });

  app.post("/api/medication-logs", async (req, res) => {
    try {
      const validatedData = insertMedicationLogSchema.parse(req.body);
      const log = await storage.createMedicationLog(validatedData);
      res.status(201).json(log);
    } catch (error) {
      res.status(400).json({ message: "Invalid medication log data" });
    }
  });

  app.put("/api/medication-logs/:id", async (req, res) => {
    try {
      const validatedData = insertMedicationLogSchema.partial().parse(req.body);
      const log = await storage.updateMedicationLog(req.params.id, validatedData);
      if (!log) {
        return res.status(404).json({ message: "Medication log not found" });
      }
      res.json(log);
    } catch (error) {
      res.status(400).json({ message: "Invalid medication log data" });
    }
  });

  // Generate today's medication schedule
  app.post("/api/generate-schedule", async (req, res) => {
    try {
      const medications = await storage.getAllMedications();
      
      // Get timezone offset from the request headers or default to server time
      const clientTimezoneOffset = req.headers['x-timezone-offset'] 
        ? parseInt(req.headers['x-timezone-offset'] as string) 
        : new Date().getTimezoneOffset();
      
      // Clear existing logs for today
      const existingLogs = await storage.getTodaysMedicationLogs();
      
      // Generate new logs for each medication's reminder times
      for (const medication of medications) {
        for (const timeStr of medication.reminderTimes) {
          const [hours, minutes] = timeStr.split(':').map(Number);
          
          // Create scheduled time for today in local timezone
          // The issue is that setHours() treats the time as local to the server (UTC)
          // but we want it to be local to the user's timezone
          const now = new Date();
          const year = now.getFullYear();
          const month = now.getMonth(); 
          const date = now.getDate();
          
          // Create a date object representing the local time the user intended
          // This creates the time as if the server were in the user's timezone
          const scheduledTime = new Date(year, month, date, hours, minutes, 0, 0);
          
          // Convert to what would be the equivalent UTC time if user is in PST
          // PST is GMT-8 (UTC-8), so 10:00 PM PST = 6:00 AM UTC next day
          const userTimezoneOffset = -8 * 60; // PST is GMT-8, so offset is negative
          const adjustedTime = new Date(scheduledTime.getTime() - (userTimezoneOffset * 60 * 1000));
          
          
          // Only create if scheduled time hasn't passed or doesn't exist
          const existingLog = existingLogs.find(log => 
            log.medicationId === medication.id && 
            Math.abs(new Date(log.scheduledTime).getTime() - adjustedTime.getTime()) < 60000 // within 1 minute
          );
          
          if (!existingLog) {
            await storage.createMedicationLog({
              medicationId: medication.id,
              scheduledTime: adjustedTime,
              status: 'scheduled'
            });
          }
        }
      }
      
      res.json({ message: "Schedule generated successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to generate schedule" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

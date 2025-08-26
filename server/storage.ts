import { type Medication, type InsertMedication, type MedicationLog, type InsertMedicationLog } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Medication CRUD
  getMedication(id: string): Promise<Medication | undefined>;
  getAllMedications(): Promise<Medication[]>;
  createMedication(medication: InsertMedication): Promise<Medication>;
  updateMedication(id: string, medication: Partial<InsertMedication>): Promise<Medication | undefined>;
  deleteMedication(id: string): Promise<boolean>;
  
  // Medication Log CRUD
  getMedicationLog(id: string): Promise<MedicationLog | undefined>;
  getMedicationLogsByDate(date: string): Promise<MedicationLog[]>;
  getMedicationLogsByMedication(medicationId: string): Promise<MedicationLog[]>;
  createMedicationLog(log: InsertMedicationLog): Promise<MedicationLog>;
  updateMedicationLog(id: string, log: Partial<InsertMedicationLog>): Promise<MedicationLog | undefined>;
  getTodaysMedicationLogs(): Promise<MedicationLog[]>;
}

export class MemStorage implements IStorage {
  private medications: Map<string, Medication>;
  private medicationLogs: Map<string, MedicationLog>;

  constructor() {
    this.medications = new Map();
    this.medicationLogs = new Map();
  }

  async getMedication(id: string): Promise<Medication | undefined> {
    return this.medications.get(id);
  }

  async getAllMedications(): Promise<Medication[]> {
    return Array.from(this.medications.values()).sort((a, b) => a.name.localeCompare(b.name));
  }

  async createMedication(insertMedication: InsertMedication): Promise<Medication> {
    const id = randomUUID();
    const medication: Medication = { 
      ...insertMedication, 
      id, 
      createdAt: new Date() 
    };
    this.medications.set(id, medication);
    return medication;
  }

  async updateMedication(id: string, updates: Partial<InsertMedication>): Promise<Medication | undefined> {
    const medication = this.medications.get(id);
    if (!medication) return undefined;
    
    const updated = { ...medication, ...updates };
    this.medications.set(id, updated);
    return updated;
  }

  async deleteMedication(id: string): Promise<boolean> {
    return this.medications.delete(id);
  }

  async getMedicationLog(id: string): Promise<MedicationLog | undefined> {
    return this.medicationLogs.get(id);
  }

  async getMedicationLogsByDate(date: string): Promise<MedicationLog[]> {
    const targetDate = new Date(date + 'T00:00:00');
    const startOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate(), 0, 0, 0, 0);
    const endOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate(), 23, 59, 59, 999);

    return Array.from(this.medicationLogs.values()).filter(log => {
      const logDate = new Date(log.scheduledTime);
      return logDate >= startOfDay && logDate <= endOfDay;
    });
  }

  async getMedicationLogsByMedication(medicationId: string): Promise<MedicationLog[]> {
    return Array.from(this.medicationLogs.values()).filter(log => log.medicationId === medicationId);
  }

  async createMedicationLog(insertLog: InsertMedicationLog): Promise<MedicationLog> {
    const id = randomUUID();
    const log: MedicationLog = { 
      ...insertLog, 
      id, 
      createdAt: new Date() 
    };
    this.medicationLogs.set(id, log);
    return log;
  }

  async updateMedicationLog(id: string, updates: Partial<InsertMedicationLog>): Promise<MedicationLog | undefined> {
    const log = this.medicationLogs.get(id);
    if (!log) return undefined;
    
    const updated = { ...log, ...updates };
    this.medicationLogs.set(id, updated);
    return updated;
  }

  async getTodaysMedicationLogs(): Promise<MedicationLog[]> {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    return this.getMedicationLogsByDate(today);
  }
}

export const storage = new MemStorage();

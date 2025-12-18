import { type Request, type InsertRequest, requests } from "@shared/schema";
import { type User, type InsertUser, users } from "@shared/schema";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is not set");
}

const client = postgres(connectionString);
export const db = drizzle(client);

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Requests
  getRequest(id: string): Promise<Request | undefined>;
  getAllRequests(): Promise<Request[]>;
  createRequest(request: InsertRequest): Promise<Request>;
  updateRequest(id: string, request: Partial<InsertRequest>): Promise<Request | undefined>;
  deleteRequest(id: string): Promise<boolean>;
}

export class DBStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where((t) => t.id === id);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where((t) => t.username === username);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  // Requests
  async getRequest(id: string): Promise<Request | undefined> {
    const result = await db.select().from(requests).where((t) => t.id === id);
    return result[0];
  }

  async getAllRequests(): Promise<Request[]> {
    return db.select().from(requests);
  }

  async createRequest(insertRequest: InsertRequest): Promise<Request> {
    const result = await db.insert(requests).values(insertRequest).returning();
    return result[0];
  }

  async updateRequest(id: string, insertRequest: Partial<InsertRequest>): Promise<Request | undefined> {
    const result = await db
      .update(requests)
      .set(insertRequest)
      .where((t) => t.id === id)
      .returning();
    return result[0];
  }

  async deleteRequest(id: string): Promise<boolean> {
    const result = await db.delete(requests).where((t) => t.id === id);
    return true;
  }
}

export const storage = new DBStorage();

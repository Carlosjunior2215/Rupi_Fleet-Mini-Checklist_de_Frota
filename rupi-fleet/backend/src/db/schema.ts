import { pgTable, uuid, varchar, boolean, timestamp, text } from "drizzle-orm/pg-core";

export const vehicles = pgTable("vehicles", {
  id: uuid("id").defaultRandom().primaryKey(),
  plate: varchar("plate", { length: 20 }).notNull().unique(),
  name: varchar("name", { length: 100 }).notNull(),
  brand: varchar("brand", { length: 50 }),
  model: varchar("model", { length: 50 }),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const checklists = pgTable("checklists", {
  id: uuid("id").defaultRandom().primaryKey(),
  vehicleId: uuid("vehicle_id")
    .references(() => vehicles.id)
    .notNull(),
  tires: varchar("tires", { length: 20 }).notNull(),
  oil: varchar("oil", { length: 20 }).notNull(),
  lights: varchar("lights", { length: 20 }).notNull(),
  notes: text("notes"),
  photoS3Key: varchar("photo_s3_key", { length: 500 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Vehicle = typeof vehicles.$inferSelect;
export type NewVehicle = typeof vehicles.$inferInsert;
export type Checklist = typeof checklists.$inferSelect;
export type NewChecklist = typeof checklists.$inferInsert;

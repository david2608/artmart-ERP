import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

const timestamps = {
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
};

export const teachers = sqliteTable("teachers", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  specialty: text("specialty").notNull().default(""),
  email: text("email").notNull().default(""),
  phone: text("phone").notNull().default(""),
  legalName: text("legal_name").notNull().default(""),
  taxId: text("tax_id").notNull().default(""),
  bankAccount: text("bank_account").notNull().default(""),
  fee: integer("fee").notNull().default(0),
  paidAmount: integer("paid_amount").notNull().default(0),
  paymentStatus: text("payment_status").notNull().default("unpaid"),
  status: text("status").notNull().default("active"),
  ...timestamps,
});

export const courses = sqliteTable("courses", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  teacherId: text("teacher_id").notNull().default(""),
  durationWeeks: integer("duration_weeks").notNull().default(6),
  startDate: text("start_date").notNull().default(""),
  endDate: text("end_date").notNull().default(""),
  capacity: integer("capacity").notNull().default(10),
  defaultClassMinutes: integer("default_class_minutes").notNull().default(120),
  location: text("location").notNull().default("artmart studio"),
  status: text("status").notNull().default("planning"),
  program: text("program").notNull().default(""),
  assignments: text("assignments").notNull().default(""),
  ...timestamps,
});

export const students = sqliteTable("students", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().default(""),
  phone: text("phone").notNull().default(""),
  passport: text("passport").notNull().default(""),
  instagram: text("instagram").notNull().default(""),
  courseId: text("course_id").notNull().default(""),
  status: text("status").notNull().default("active"),
  historyNote: text("history_note").notNull().default(""),
  ...timestamps,
});

export const financeEntries = sqliteTable("finance_entries", {
  id: text("id").primaryKey(),
  kind: text("kind").notNull(),
  category: text("category").notNull().default("other"),
  amount: integer("amount").notNull().default(0),
  date: text("date").notNull(),
  counterpartyType: text("counterparty_type").notNull().default(""),
  counterpartyId: text("counterparty_id").notNull().default(""),
  status: text("status").notNull().default("planned"),
  note: text("note").notNull().default(""),
  ...timestamps,
});

export const calendarEvents = sqliteTable("calendar_events", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  courseId: text("course_id").notNull().default(""),
  teacherId: text("teacher_id").notNull().default(""),
  startAt: text("start_at").notNull(),
  endAt: text("end_at").notNull(),
  location: text("location").notNull().default(""),
  status: text("status").notNull().default("scheduled"),
  syncStatus: text("sync_status").notNull().default("local"),
  ...timestamps,
});

export const reminders = sqliteTable("reminders", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  dueAt: text("due_at").notNull(),
  repeatRule: text("repeat_rule").notNull().default("once"),
  linkedType: text("linked_type").notNull().default(""),
  linkedId: text("linked_id").notNull().default(""),
  status: text("status").notNull().default("open"),
  priority: text("priority").notNull().default("normal"),
  ...timestamps,
});

export const checklistItems = sqliteTable("checklist_items", {
  id: text("id").primaryKey(),
  courseId: text("course_id").notNull(),
  phase: text("phase").notNull().default("setup"),
  phaseOrder: integer("phase_order").notNull().default(1),
  position: integer("position").notNull().default(1),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  owner: text("owner").notNull().default(""),
  dueDate: text("due_date").notNull().default(""),
  status: text("status").notNull().default("open"),
  required: integer("required").notNull().default(1),
  automation: text("automation").notNull().default(""),
  ...timestamps,
});

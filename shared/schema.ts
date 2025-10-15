import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Anonymous users with persistent session IDs
export const anonymousUsers = pgTable("anonymous_users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  gradientSeed: integer("gradient_seed").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Confessions posted anonymously
export const confessions = pgTable("confessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  content: text("content").notNull(),
  userId: varchar("user_id").notNull().references(() => anonymousUsers.id),
  likesCount: integer("likes_count").default(0).notNull(),
  commentsCount: integer("comments_count").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Likes on confessions
export const likes = pgTable("likes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  confessionId: varchar("confession_id").notNull().references(() => confessions.id),
  userId: varchar("user_id").notNull().references(() => anonymousUsers.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Comments on confessions
export const comments = pgTable("comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  confessionId: varchar("confession_id").notNull().references(() => confessions.id),
  userId: varchar("user_id").notNull().references(() => anonymousUsers.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Private messages between anonymous users
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fromUserId: varchar("from_user_id").notNull().references(() => anonymousUsers.id),
  toUserId: varchar("to_user_id").notNull().references(() => anonymousUsers.id),
  content: text("content").notNull(),
  isRead: boolean("is_read").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Insert schemas
export const insertAnonymousUserSchema = createInsertSchema(anonymousUsers).omit({
  id: true,
  createdAt: true,
});

export const insertConfessionSchema = createInsertSchema(confessions).omit({
  id: true,
  likesCount: true,
  commentsCount: true,
  createdAt: true,
});

export const insertLikeSchema = createInsertSchema(likes).omit({
  id: true,
  createdAt: true,
});

export const insertCommentSchema = createInsertSchema(comments).omit({
  id: true,
  createdAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  isRead: true,
  createdAt: true,
});

// Types
export type AnonymousUser = typeof anonymousUsers.$inferSelect;
export type InsertAnonymousUser = z.infer<typeof insertAnonymousUserSchema>;

export type Confession = typeof confessions.$inferSelect;
export type InsertConfession = z.infer<typeof insertConfessionSchema>;

export type Like = typeof likes.$inferSelect;
export type InsertLike = z.infer<typeof insertLikeSchema>;

export type Comment = typeof comments.$inferSelect;
export type InsertComment = z.infer<typeof insertCommentSchema>;

export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

// Extended types for API responses
export type ConfessionWithDetails = Confession & {
  userGradientSeed: number;
  isLikedByCurrentUser?: boolean;
  comments?: CommentWithUser[];
};

export type CommentWithUser = Comment & {
  userGradientSeed: number;
};

export type MessageWithUser = Message & {
  fromUserGradientSeed: number;
  toUserGradientSeed: number;
};

export type Conversation = {
  otherUserId: string;
  otherUserGradientSeed: number;
  lastMessage: string;
  lastMessageTime: Date;
  unreadCount: number;
};

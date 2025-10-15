import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertConfessionSchema, insertCommentSchema, insertMessageSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Helper middleware to get or create anonymous user session
  app.use("/api", async (req, res, next) => {
    if (!req.session.userId) {
      // Create new anonymous user with random gradient seed
      const gradientSeed = Math.floor(Math.random() * 10000);
      const user = await storage.createAnonymousUser({ gradientSeed });
      req.session.userId = user.id;
    }
    next();
  });

  // Get current user
  app.get("/api/users/current", async (req, res) => {
    const user = await storage.getAnonymousUser(req.session.userId!);
    res.json(user);
  });

  // Get all confessions
  app.get("/api/confessions", async (req, res) => {
    try {
      const confessions = await storage.getConfessions();
      
      // Add isLikedByCurrentUser flag
      const confessionsWithLikeStatus = await Promise.all(
        confessions.map(async (confession) => {
          const like = await storage.getLike(confession.id, req.session.userId!);
          return {
            ...confession,
            isLikedByCurrentUser: !!like,
          };
        })
      );

      res.json(confessionsWithLikeStatus);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch confessions" });
    }
  });

  // Create confession
  app.post("/api/confessions", async (req, res) => {
    try {
      const validation = insertConfessionSchema.safeParse({
        content: req.body.content,
        userId: req.session.userId,
      });

      if (!validation.success) {
        return res.status(400).json({ error: validation.error });
      }

      const confession = await storage.createConfession(validation.data);
      res.json(confession);
    } catch (error) {
      res.status(500).json({ error: "Failed to create confession" });
    }
  });

  // Like/Unlike confession
  app.post("/api/confessions/:id/like", async (req, res) => {
    try {
      const confessionId = req.params.id;
      const userId = req.session.userId!;

      const existingLike = await storage.getLike(confessionId, userId);

      if (existingLike) {
        // Unlike
        await storage.deleteLike(confessionId, userId);
        res.json({ liked: false });
      } else {
        // Like
        await storage.createLike({
          confessionId,
          userId,
        });
        res.json({ liked: true });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to toggle like" });
    }
  });

  // Create comment
  app.post("/api/confessions/:id/comments", async (req, res) => {
    try {
      const validation = insertCommentSchema.safeParse({
        confessionId: req.params.id,
        userId: req.session.userId,
        content: req.body.content,
      });

      if (!validation.success) {
        return res.status(400).json({ error: validation.error });
      }

      const comment = await storage.createComment(validation.data);
      res.json(comment);
    } catch (error) {
      res.status(500).json({ error: "Failed to create comment" });
    }
  });

  // Get conversations
  app.get("/api/messages/conversations", async (req, res) => {
    try {
      const conversations = await storage.getConversations(req.session.userId!);
      res.json(conversations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  // Get messages with specific user
  app.get("/api/messages/:userId", async (req, res) => {
    try {
      const messages = await storage.getMessagesBetweenUsers(
        req.session.userId!,
        req.params.userId
      );

      // Mark messages as read
      await storage.markMessagesAsRead(req.session.userId!, req.params.userId);

      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  // Send message
  app.post("/api/messages", async (req, res) => {
    try {
      const validation = insertMessageSchema.safeParse({
        fromUserId: req.session.userId,
        toUserId: req.body.toUserId,
        content: req.body.content,
      });

      if (!validation.success) {
        return res.status(400).json({ error: validation.error });
      }

      const message = await storage.createMessage(validation.data);
      res.json(message);
    } catch (error) {
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}

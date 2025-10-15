import { randomUUID } from "crypto";
import type {
  AnonymousUser,
  InsertAnonymousUser,
  Confession,
  InsertConfession,
  Like,
  InsertLike,
  Comment,
  InsertComment,
  Message,
  InsertMessage,
  ConfessionWithDetails,
  CommentWithUser,
  MessageWithUser,
  Conversation,
} from "@shared/schema";

export interface IStorage {
  // Anonymous Users
  createAnonymousUser(user: InsertAnonymousUser): Promise<AnonymousUser>;
  getAnonymousUser(id: string): Promise<AnonymousUser | undefined>;

  // Confessions
  createConfession(confession: InsertConfession): Promise<Confession>;
  getConfessions(): Promise<ConfessionWithDetails[]>;
  getConfession(id: string): Promise<Confession | undefined>;
  incrementConfessionCommentCount(id: string): Promise<void>;

  // Likes
  createLike(like: InsertLike): Promise<Like>;
  deleteLike(confessionId: string, userId: string): Promise<void>;
  getLike(confessionId: string, userId: string): Promise<Like | undefined>;
  getLikesCountByConfession(confessionId: string): Promise<number>;

  // Comments
  createComment(comment: InsertComment): Promise<Comment>;
  getCommentsByConfession(confessionId: string): Promise<CommentWithUser[]>;

  // Messages
  createMessage(message: InsertMessage): Promise<Message>;
  getMessagesBetweenUsers(user1Id: string, user2Id: string): Promise<MessageWithUser[]>;
  getConversations(userId: string): Promise<Conversation[]>;
  markMessagesAsRead(userId: string, fromUserId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private anonymousUsers: Map<string, AnonymousUser>;
  private confessions: Map<string, Confession>;
  private likes: Map<string, Like>;
  private comments: Map<string, Comment>;
  private messages: Map<string, Message>;

  constructor() {
    this.anonymousUsers = new Map();
    this.confessions = new Map();
    this.likes = new Map();
    this.comments = new Map();
    this.messages = new Map();
  }

  // Anonymous Users
  async createAnonymousUser(insertUser: InsertAnonymousUser): Promise<AnonymousUser> {
    const id = randomUUID();
    const user: AnonymousUser = {
      ...insertUser,
      id,
      createdAt: new Date(),
    };
    this.anonymousUsers.set(id, user);
    return user;
  }

  async getAnonymousUser(id: string): Promise<AnonymousUser | undefined> {
    return this.anonymousUsers.get(id);
  }

  // Confessions
  async createConfession(insertConfession: InsertConfession): Promise<Confession> {
    const id = randomUUID();
    const confession: Confession = {
      ...insertConfession,
      id,
      likesCount: 0,
      commentsCount: 0,
      createdAt: new Date(),
    };
    this.confessions.set(id, confession);
    return confession;
  }

  async getConfessions(): Promise<ConfessionWithDetails[]> {
    const confessionsArray = Array.from(this.confessions.values());
    const confessionsWithDetails: ConfessionWithDetails[] = [];

    for (const confession of confessionsArray) {
      const user = await this.getAnonymousUser(confession.userId);
      const comments = await this.getCommentsByConfession(confession.id);
      
      confessionsWithDetails.push({
        ...confession,
        userGradientSeed: user?.gradientSeed || 0,
        comments,
      });
    }

    return confessionsWithDetails.sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  async getConfession(id: string): Promise<Confession | undefined> {
    return this.confessions.get(id);
  }

  async incrementConfessionCommentCount(id: string): Promise<void> {
    const confession = this.confessions.get(id);
    if (confession) {
      confession.commentsCount += 1;
    }
  }

  // Likes
  async createLike(insertLike: InsertLike): Promise<Like> {
    const id = randomUUID();
    const like: Like = {
      ...insertLike,
      id,
      createdAt: new Date(),
    };
    this.likes.set(id, like);

    // Update confession likes count
    const confession = await this.getConfession(insertLike.confessionId);
    if (confession) {
      confession.likesCount += 1;
    }

    return like;
  }

  async deleteLike(confessionId: string, userId: string): Promise<void> {
    const like = await this.getLike(confessionId, userId);
    if (like) {
      this.likes.delete(like.id);

      // Update confession likes count
      const confession = await this.getConfession(confessionId);
      if (confession && confession.likesCount > 0) {
        confession.likesCount -= 1;
      }
    }
  }

  async getLike(confessionId: string, userId: string): Promise<Like | undefined> {
    return Array.from(this.likes.values()).find(
      (like) => like.confessionId === confessionId && like.userId === userId
    );
  }

  async getLikesCountByConfession(confessionId: string): Promise<number> {
    return Array.from(this.likes.values()).filter(
      (like) => like.confessionId === confessionId
    ).length;
  }

  // Comments
  async createComment(insertComment: InsertComment): Promise<Comment> {
    const id = randomUUID();
    const comment: Comment = {
      ...insertComment,
      id,
      createdAt: new Date(),
    };
    this.comments.set(id, comment);

    // Increment confession comment count
    await this.incrementConfessionCommentCount(insertComment.confessionId);

    return comment;
  }

  async getCommentsByConfession(confessionId: string): Promise<CommentWithUser[]> {
    const comments = Array.from(this.comments.values()).filter(
      (comment) => comment.confessionId === confessionId
    );

    const commentsWithUser: CommentWithUser[] = [];
    for (const comment of comments) {
      const user = await this.getAnonymousUser(comment.userId);
      commentsWithUser.push({
        ...comment,
        userGradientSeed: user?.gradientSeed || 0,
      });
    }

    return commentsWithUser.sort(
      (a, b) => a.createdAt.getTime() - b.createdAt.getTime()
    );
  }

  // Messages
  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = {
      ...insertMessage,
      id,
      isRead: false,
      createdAt: new Date(),
    };
    this.messages.set(id, message);
    return message;
  }

  async getMessagesBetweenUsers(user1Id: string, user2Id: string): Promise<MessageWithUser[]> {
    const messages = Array.from(this.messages.values()).filter(
      (msg) =>
        (msg.fromUserId === user1Id && msg.toUserId === user2Id) ||
        (msg.fromUserId === user2Id && msg.toUserId === user1Id)
    );

    const messagesWithUser: MessageWithUser[] = [];
    for (const message of messages) {
      const fromUser = await this.getAnonymousUser(message.fromUserId);
      const toUser = await this.getAnonymousUser(message.toUserId);
      
      messagesWithUser.push({
        ...message,
        fromUserGradientSeed: fromUser?.gradientSeed || 0,
        toUserGradientSeed: toUser?.gradientSeed || 0,
      });
    }

    return messagesWithUser.sort(
      (a, b) => a.createdAt.getTime() - b.createdAt.getTime()
    );
  }

  async getConversations(userId: string): Promise<Conversation[]> {
    const userMessages = Array.from(this.messages.values()).filter(
      (msg) => msg.fromUserId === userId || msg.toUserId === userId
    );

    const conversationMap = new Map<string, Conversation>();

    for (const message of userMessages) {
      const otherUserId = message.fromUserId === userId ? message.toUserId : message.fromUserId;
      
      const existing = conversationMap.get(otherUserId);
      
      if (!existing || message.createdAt > existing.lastMessageTime) {
        const otherUser = await this.getAnonymousUser(otherUserId);
        const unreadCount = Array.from(this.messages.values()).filter(
          (msg) => msg.fromUserId === otherUserId && msg.toUserId === userId && !msg.isRead
        ).length;

        conversationMap.set(otherUserId, {
          otherUserId,
          otherUserGradientSeed: otherUser?.gradientSeed || 0,
          lastMessage: message.content,
          lastMessageTime: message.createdAt,
          unreadCount,
        });
      }
    }

    return Array.from(conversationMap.values()).sort(
      (a, b) => b.lastMessageTime.getTime() - a.lastMessageTime.getTime()
    );
  }

  async markMessagesAsRead(userId: string, fromUserId: string): Promise<void> {
    const messages = Array.from(this.messages.values()).filter(
      (msg) => msg.fromUserId === fromUserId && msg.toUserId === userId && !msg.isRead
    );

    for (const message of messages) {
      message.isRead = true;
    }
  }
}

export const storage = new MemStorage();

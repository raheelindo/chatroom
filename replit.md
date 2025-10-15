# Anonymous Confession Platform

## Overview
An anonymous social media platform where users can share confessions, interact through likes and comments, and send private messages - all without revealing their identity. Built with React, Express, and in-memory storage.

## Features
- **Anonymous Posting**: Share confessions without creating an account
- **Like System**: Express support for confessions with heart animations
- **Comment System**: Reply to confessions anonymously with threaded view
- **Private Messaging**: Send direct messages to other anonymous users
- **Dark/Light Mode**: Full theme support with beautiful transitions
- **Anonymous Identity**: Each user gets a unique gradient avatar and anonymous ID based on session

## Tech Stack
- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn UI, React Query
- **Backend**: Express.js, TypeScript
- **Storage**: In-memory (MemStorage)
- **Session**: Express-session with memorystore

## Architecture

### Data Models
- **Anonymous Users**: Session-based users with unique gradient seeds
- **Confessions**: Text posts with like/comment counts
- **Comments**: Threaded responses to confessions
- **Likes**: User engagement on confessions
- **Messages**: Private DMs between anonymous users

### API Endpoints
- `GET /api/users/current` - Get current session user
- `GET /api/confessions` - Fetch all confessions with details
- `POST /api/confessions` - Create new confession
- `POST /api/confessions/:id/like` - Toggle like on confession
- `POST /api/confessions/:id/comments` - Add comment to confession
- `GET /api/messages/conversations` - Get user's conversations
- `GET /api/messages/:userId` - Get messages with specific user
- `POST /api/messages` - Send new message

### Key Components
- **Navigation**: Responsive nav with theme toggle and post button
- **ConfessionCard**: Interactive card with like/comment/message actions
- **AnonymousAvatar**: Gradient-based avatar system
- **PostConfessionDialog**: Modal for creating confessions
- **CommentDialog**: Modal for adding comments
- **Home**: Main feed with confession list
- **Inbox**: Messaging interface with conversations

## Design System
- **Primary Color**: Soft purple (280 85% 65%) - intimacy and mystery
- **Accent Color**: Warm pink (335 80% 60%) - for likes/hearts
- **Font**: Inter for all text
- **Spacing**: Consistent 4, 6, 8, 12, 16px units
- **Cards**: Rounded (xl) with subtle shadows
- **Interactions**: Hover elevate and pulse animations

## Recent Changes
- **Oct 15, 2024**: Initial MVP implementation
  - Complete schema and data models
  - Full backend API with session management
  - Beautiful frontend with dark/light mode
  - Anonymous identity system with gradients
  - Like, comment, and messaging features

## User Preferences
- Dark mode is default
- Anonymous-first design philosophy
- Minimal, distraction-free UI

## Development
- Run `npm run dev` to start development server
- Frontend and backend served on port 5000
- Session persists for 30 days
- Gradient colors generated from seed for consistent anonymous identities

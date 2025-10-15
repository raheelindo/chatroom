# Anonymous Confession Platform - Design Guidelines

## Design Approach
**Reference-Based Approach** inspired by Instagram's visual feed, Twitter's conversation patterns, and Reddit's anonymous community feel. The design creates an intimate, safe space for anonymous sharing with modern social media interactions.

## Core Design Principles
- **Anonymous First**: Design reinforces privacy and anonymity at every touchpoint
- **Emotional Safety**: Warm, non-judgmental visual language
- **Engagement Focus**: Clear interaction patterns for likes, comments, and messaging
- **Distraction-Free**: Content-first approach with minimal chrome

## Color Palette

### Dark Mode (Primary)
- **Background**: 222 15% 12% (deep charcoal)
- **Surface/Cards**: 222 15% 16% (elevated dark)
- **Primary Brand**: 280 85% 65% (soft purple - evokes intimacy and mystery)
- **Accent**: 335 80% 60% (warm pink for hearts/likes)
- **Text Primary**: 0 0% 95% (near white)
- **Text Secondary**: 0 0% 65% (muted gray)

### Light Mode (Secondary)
- **Background**: 0 0% 98% (soft white)
- **Surface/Cards**: 0 0% 100% (pure white)
- **Primary Brand**: 280 70% 55% (deeper purple)
- **Text**: Standard dark grays

## Typography
**Font Stack**: Inter (primary), SF Pro Display (headings via system fonts)

- **Confessions Text**: text-base md:text-lg, font-normal, leading-relaxed (readable, comfortable)
- **Usernames/Anonymous Tags**: text-sm, font-medium, tracking-wide, uppercase
- **Timestamps**: text-xs, text-muted
- **Comment Text**: text-sm, leading-snug
- **CTAs/Buttons**: text-sm, font-semibold

## Layout System
**Spacing Primitives**: Use Tailwind units of 2, 3, 4, 6, 8, 12, 16

- **Container**: max-w-2xl (confession feed optimized for reading)
- **Card Padding**: p-4 md:p-6
- **Section Spacing**: space-y-4 (feed items), space-y-3 (comments)
- **Element Gaps**: gap-3 (interaction buttons), gap-2 (metadata)

## Component Library

### Confession Cards
- Rounded corners (rounded-xl)
- Subtle shadow (shadow-lg in dark mode for depth)
- Hover state: subtle scale (hover:scale-[1.01]) and border glow
- Anonymous avatar: Gradient circle with first letter of randomized anonymous ID

### Interaction Bar
- Like button: Heart icon with count, animated pulse on click
- Comment button: Bubble icon with count
- Share/DM button: Paper plane icon
- Horizontal layout with gap-6, text-sm icons

### Comment Section
- Nested with left border indicator (border-l-2 border-primary/30)
- Threaded view with pl-4 indentation
- Inline reply button on hover
- Anonymous commenter badges

### Inbox/Messages
- Chat bubble design (left/right alignment)
- Timestamp below each message
- Typing indicators (three animated dots)
- Conversation list with avatar, preview, unread badge

### Navigation
- Fixed top bar: Logo, search, inbox icon (with notification badge), post button
- Bottom mobile nav: Home, Explore, Post (center, elevated), Inbox, Profile
- Blur backdrop (backdrop-blur-md) for both navs

### Forms
- Confession textarea: min-h-32, focus:ring-2 ring-primary
- Character counter: bottom-right absolute positioning
- Tags/categories: pill buttons (rounded-full, bg-primary/10)
- Submit button: Full-width, bg-primary, py-3, rounded-lg

## Images
**Hero Image**: None - This is a feed-first app. Content starts immediately after navigation.

**Avatar Placeholders**: Use geometric gradient circles generated with CSS (conic-gradient based on anonymous ID hash)

**Empty States**: Illustrative SVG graphics for empty inbox, no confessions yet

## Animations
**Minimal & Purposeful**:
- Like heart: Scale bounce animation (scale 0.8 → 1.2 → 1)
- New confession: Fade-in from top (slide down effect)
- Page transitions: Crossfade only
- Loading states: Pulsing skeleton screens

## Accessibility
- All interactive elements: min-height 44px
- Focus rings: 2px primary color with offset
- Dark mode contrast ratio: WCAG AAA where possible
- Keyboard navigation: Tab order follows visual hierarchy
- Screen reader: Anonymous ID announcements, interaction counts

## Key Differentiators
- **Anonymous Identity System**: Colorful, unique gradients for each anonymous user per session
- **Confession Privacy Levels**: Visual indicators (lock icons) for visibility settings
- **Empathy Reactions**: Beyond likes - support, hug, relate emoji reactions with counts
- **Mood Indicators**: Optional color-coded mood tags on confessions (subtle top border)
-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
**In Memory of Lola Teresa**

I was actually building this app for my girlfirend's grandmother, when I showed her the prototype she could not believe that I had made it. "You made this?" she asked me repeatedly, as if it was some kind of magic she couldn't comprehend. She passed away recently, before I could finish it, but that made me want to finish it even more.

-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

# Overview

This is a full-stack medication reminder application built with a React frontend and Express backend. The app helps users track and manage their medication schedules with features like medication management, reminder logs, and real-time notifications. It's designed as a mobile-first Progressive Web Application (PWA) that provides an intuitive interface for medication tracking and adherence monitoring.

I tried to use this project to force myself to learn React but out of frustration ended up building a lot of it with an agent, not quite what I was going for but I suppose it's good building my experience with different agents, hopefully I'll find some time to learn React better soon, it seems fun.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client-side is built with React 18 and TypeScript, utilizing a component-based architecture with the following key decisions:

- **Routing**: Uses Wouter for lightweight client-side routing with three main pages: Dashboard, Add Medication, and All Medications
- **State Management**: Implements TanStack React Query for server state management and caching, eliminating the need for complex global state solutions
- **UI Framework**: Built on Radix UI primitives with shadcn/ui components for consistent, accessible design patterns
- **Styling**: Tailwind CSS with CSS variables for theming, configured for mobile-first responsive design
- **Build Tool**: Vite for fast development and optimized production builds
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

## Backend Architecture
The server follows a RESTful API pattern with Express.js:

- **Storage Layer**: Implements an interface-based storage pattern with both in-memory and database implementations for flexibility
- **Data Validation**: Uses Drizzle-Zod integration for runtime type validation matching database schemas
- **API Design**: RESTful endpoints for medications and medication logs with proper HTTP status codes
- **Error Handling**: Centralized error handling middleware for consistent error responses
- **Development Setup**: Includes Vite middleware integration for seamless full-stack development

## Data Storage Solutions
The application uses a flexible storage architecture:

- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema Design**: Two main entities - medications (with reminder times) and medication logs (tracking scheduled vs actual intake)
- **Local Storage**: Client-side persistence for user preferences and settings
- **Memory Storage**: In-memory fallback implementation for development and testing

## Authentication and Authorization
Currently implements a basic session-based approach with:

- **Session Management**: Uses connect-pg-simple for PostgreSQL-backed sessions
- **Security**: Basic middleware setup for request logging and error handling
- **Future Consideration**: Architecture supports easy integration of authentication providers

## Key Design Patterns
- **Component Composition**: Reusable UI components with consistent props interfaces
- **Hook Pattern**: Custom hooks for data fetching, audio notifications, and mobile detection
- **Interface Segregation**: Storage interface allows swapping between different persistence layers
- **Mobile-First**: Responsive design optimized for mobile devices with touch-friendly interactions

# External Dependencies

## Database and ORM
- **PostgreSQL**: Primary database via @neondatabase/serverless for scalable cloud deployment
- **Drizzle ORM**: Type-safe database operations with drizzle-orm and drizzle-zod for validation
- **Session Storage**: connect-pg-simple for PostgreSQL-backed session management

## Frontend Libraries
- **UI Components**: Extensive Radix UI component library (@radix-ui/*) for accessible primitives
- **Data Fetching**: @tanstack/react-query for server state management and caching
- **Form Management**: react-hook-form with @hookform/resolvers for validation integration
- **Routing**: wouter for lightweight client-side routing
- **Styling**: Tailwind CSS with class-variance-authority for component variants

## Development Tools
- **Build System**: Vite with @vitejs/plugin-react for fast development and builds
- **Replit Integration**: @replit/vite-plugin-runtime-error-modal and cartographer for enhanced development experience
- **Type Safety**: TypeScript with comprehensive type definitions across the stack

## Utility Libraries
- **Date Handling**: date-fns for date manipulation and formatting
- **UI Utilities**: clsx and tailwind-merge for conditional class names
- **Icons**: lucide-react for consistent iconography
- **Carousel**: embla-carousel-react for touch-friendly content sliding

## Third-Party Integrations
- **Audio**: Web Audio API integration for medication reminder sounds
- **Notifications**: Browser notification API for reminder alerts
- **PWA Features**: Potential for service worker integration and offline functionality

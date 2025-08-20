# Overview

Pulse is an enterprise management system that provides comprehensive business operations management through a modern web application. The system focuses on three core areas: user access management with approval workflows, attendance tracking, and asset management. Built as a full-stack TypeScript application, it features a React frontend with shadcn/ui components and an Express.js backend with PostgreSQL database integration.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and dark mode support
- **State Management**: TanStack Query for server state management and data fetching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Session Management**: Express sessions with PostgreSQL store
- **Authentication**: Replit Auth with OpenID Connect integration
- **API Design**: RESTful endpoints with JSON responses

## Database Design
- **Database**: PostgreSQL via Neon serverless
- **Schema Management**: Drizzle migrations with shared schema definitions
- **Key Tables**: Users, user access requests, attendance records, assets, asset assignments, and sessions
- **Data Validation**: Zod schemas for runtime type checking and validation

## Authentication & Authorization
- **Provider**: Replit Auth with OpenID Connect
- **Session Storage**: PostgreSQL-backed session store
- **Role-based Access**: User roles (user, manager, admin) with department-based permissions
- **Security**: HTTP-only cookies with secure session management

## Core Business Modules

### User Access Management
- Request submission system for new access, role changes, and terminations
- Approval workflow with manager review capabilities
- Support for workgroup assignments and access level modifications
- Automated request tracking with status updates

### Attendance Management
- Daily attendance recording and tracking
- Real-time presence monitoring
- Historical attendance data with filtering capabilities
- Integration with dashboard statistics

### Asset Management
- Equipment inventory tracking (laptops, phones, accessories)
- Check-in/check-out system with user assignments
- Asset status management (available, checked out, maintenance)
- Assignment history and user tracking

## Development Environment
- **Hot Reload**: Vite dev server with HMR
- **Error Handling**: Runtime error overlay for development
- **Code Quality**: TypeScript strict mode with path mapping
- **Build Process**: Separate client and server builds with optimized bundling

# External Dependencies

## Database Services
- **Neon PostgreSQL**: Serverless PostgreSQL database hosting
- **WebSocket Support**: Real-time database connections via ws library

## Authentication Services
- **Replit Auth**: OAuth 2.0/OpenID Connect identity provider
- **Session Storage**: connect-pg-simple for PostgreSQL session management

## UI Libraries
- **Radix UI**: Comprehensive set of low-level UI primitives
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library with React components
- **shadcn/ui**: Pre-built component library

## Development Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Static type checking and compilation
- **PostCSS**: CSS processing with Autoprefixer
- **ESBuild**: Fast JavaScript bundler for production builds

## API & Data Management
- **TanStack Query**: Data fetching and caching library
- **Drizzle ORM**: Type-safe database toolkit
- **Zod**: Runtime schema validation
- **Date-fns**: Date utility library
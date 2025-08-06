# SANPAC Maintenance System

## Overview

The SANPAC Maintenance System is a comprehensive workflow management application designed for industrial maintenance operations. The system handles two primary types of maintenance tickets: breakdown (emergency repairs) and planned maintenance. It provides role-based interfaces for operators, technicians, team leaders, engineers, and directors, supporting a complete workflow from issue reporting through authorization, execution, review, and approval.

The application is built as a full-stack solution with a React frontend and Express.js backend, designed to streamline maintenance operations and provide detailed tracking of costs, timelines, and work completion status.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom SANPAC brand colors (navy blue and yellow)
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **Form Handling**: React Hook Form with Zod validation
- **Build System**: Vite with custom alias configuration for clean imports

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL
- **File Handling**: Multer for image uploads with 5MB limit
- **API Design**: RESTful endpoints with JSON responses
- **Development**: Hot reload with Vite integration in development mode
- **Error Handling**: Centralized error handling middleware

### Database Design
- **Primary Tables**: 
  - `users` - Role-based user management (operator, technician, team-leader, engineer, director)
  - `tickets` - Main workflow entity with JSON columns for role-specific data
  - `ticket_files` - File attachments for tickets
  - `ticket_counter` - Auto-incrementing ticket numbering
- **Data Storage**: Workflow data stored as JSONB for flexibility
- **Schema Management**: Drizzle migrations for version control

### Workflow System
- **Ticket Lifecycle**: Created → Authorized → In-Progress → Completed → Reviewed → Approved → Closed
- **Role-Based Access**: Each role has specific permissions and interfaces
- **Cost Tracking**: Detailed spare parts and labor cost calculation
- **File Attachments**: Image upload support for documentation

### UI Component System
- **Design System**: Consistent component library with shadcn/ui
- **Responsive Design**: Mobile-first approach with Tailwind breakpoints
- **Accessibility**: Radix UI primitives ensure WCAG compliance
- **Theming**: CSS custom properties for easy theme switching

### Development Tools
- **Type Safety**: Full TypeScript coverage across frontend and backend
- **Code Quality**: ESBuild for production bundling
- **Development Experience**: Hot reload, error overlays, and Replit integration
- **Path Aliases**: Clean import paths with @ prefixes

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: Neon PostgreSQL serverless driver for database connectivity
- **drizzle-orm**: Type-safe ORM for database operations and schema management
- **express**: Web application framework for the REST API server
- **react** & **@vitejs/plugin-react**: Frontend framework and build tooling

### UI and Styling
- **@radix-ui/***: Comprehensive set of accessible UI primitives (20+ components)
- **tailwindcss**: Utility-first CSS framework for styling
- **class-variance-authority**: Type-safe variant API for component styling
- **lucide-react**: Icon library for consistent iconography

### Development and Build Tools
- **vite**: Fast build tool and development server
- **typescript**: Type safety and enhanced developer experience
- **tsx**: TypeScript execution for Node.js development
- **esbuild**: Fast JavaScript bundler for production builds

### Form and Data Management
- **@tanstack/react-query**: Server state management and caching
- **react-hook-form**: Performant form library with validation
- **@hookform/resolvers**: Integration between React Hook Form and validation schemas
- **zod**: Runtime type validation and schema definition

### File Handling and Utilities
- **multer**: Middleware for handling multipart/form-data file uploads
- **date-fns**: Modern date utility library for time formatting
- **wouter**: Lightweight routing library for React
- **connect-pg-simple**: PostgreSQL session store for Express sessions
# CRM Platform - Outlook Integration

## Overview

This is a modern CRM (Customer Relationship Management) platform designed to integrate with Microsoft Outlook for contact management and email campaign automation. The application enables users to manage contacts, create and track email campaigns, monitor engagement analytics, and sync data with Outlook contacts.

**Core Purpose**: Provide a centralized platform for managing customer relationships with features for contact organization, targeted email campaigns, and performance analytics, all integrated with Microsoft Outlook.

**Key Capabilities**:
- Contact management with tagging and search functionality
- Email campaign creation, scheduling, and tracking
- Real-time analytics and engagement metrics
- Activity feed for recent actions
- Dashboard with performance statistics

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript
- **Routing**: Wouter for client-side navigation
- **State Management**: TanStack Query (React Query) for server state management
- **UI Framework**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens following Microsoft Fluent Design principles
- **Theme Support**: Light/dark mode with context-based theme provider

**Design System**: Microsoft Fluent Design-inspired
- Uses Inter font family (Segoe UI fallback)
- Consistent spacing system based on Tailwind units (2, 4, 6, 8, 12, 16)
- Professional color scheme with semantic color tokens
- Component elevation system (hover-elevate, active-elevate-2)

**Key Pages**:
- Dashboard: Overview with stats cards, activity timeline, and charts
- Contacts: Grid view with search/filter capabilities
- Campaigns: Campaign management with status tabs
- Analytics: Detailed performance metrics and visualizations
- Settings: Integration and preference management

### Backend Architecture

**Runtime**: Node.js with Express
- **Language**: TypeScript
- **Build Tool**: Vite for frontend bundling, esbuild for backend
- **Development**: tsx for TypeScript execution in development

**API Design**: RESTful endpoints
- `/api/contacts` - CRUD operations for contacts
- `/api/campaigns` - Campaign management
- `/api/activities` - Activity feed
- `/api/stats` - Dashboard statistics
- `/api/email-interactions` - Email engagement tracking
- `/api/auth/microsoft` - OAuth authentication flow
- `/api/auth/microsoft/status` - Connection status check
- `/api/auth/microsoft/disconnect` - Disconnect Outlook
- `/api/outlook/sync-contacts` - Sync contacts from Outlook
- `/api/outlook/send-campaign` - Send campaign via Outlook

**Data Layer**: Storage abstraction pattern
- Interface-based storage design (IStorage) for flexibility
- Snake_case to camelCase conversion layer for database/API consistency
- Support for filtering, searching, and pagination

### Data Storage

**Primary Database**: Supabase (PostgreSQL)
- **ORM**: Drizzle ORM with type-safe schema definitions
- **Connection**: Neon serverless PostgreSQL client with WebSocket support
- **Schema Management**: Drizzle Kit for migrations and schema pushing

**Database Schema**:
- `contacts`: Core contact information with tags (JSONB array), company, job title
- `campaigns`: Email campaigns with status, metrics, and segmentation criteria (JSONB)
- `email_interactions`: Tracking for sent, opened, and clicked events
- `activities`: Activity feed with flexible metadata (JSONB)
- `oauth_sessions`: Server-side OAuth token storage with CSRF state verification

**Data Characteristics**:
- UUID primary keys generated via `gen_random_uuid()`
- Timestamps for audit trails (created_at, updated_at)
- Cascade deletes for referential integrity
- JSONB fields for flexible/dynamic data (tags, segment criteria, metadata)

### Authentication & Authorization

**Microsoft OAuth Integration**: Implemented with MSAL
- **OAuth Flow**: Confidential client flow with server-side token storage
- **Security Features**:
  - CSRF protection via state parameter verification
  - Tokens stored server-side in database (not in browser)
  - Origin validation for postMessage callbacks
  - Lazy MSAL client initialization (prevents crashes when credentials not set)
- **Required Secrets**: MICROSOFT_CLIENT_ID, MICROSOFT_CLIENT_SECRET, MICROSOFT_TENANT_ID
- **Permissions**: Contacts.ReadWrite, Mail.Send, User.Read, offline_access
- **Setup**: See OUTLOOK_SETUP.md for Azure app registration instructions

**Current State**: Single-tenant design
- OAuth sessions stored globally (production would associate with user IDs)
- No user authentication implemented (OAuth is for Outlook integration only)

### External Dependencies

**Microsoft Graph API** (Implemented)
- **Purpose**: Outlook contact syncing and email sending
- **Integration Points**: 
  - OAuth 2.0 authentication with MSAL
  - Contact import from Outlook (/me/contacts endpoint)
  - Email campaign delivery via Outlook (/me/sendMail endpoint)
  - Server-side token management with refresh capability
- **Implementation**: server/microsoft-auth.ts, server/microsoft-sync.ts
- **Status**: Fully implemented, requires Azure app registration

**Supabase**
- **Purpose**: Managed PostgreSQL database and authentication
- **Configuration**: Requires SUPABASE_URL and SUPABASE_ANON_KEY environment variables
- **Features Used**: Database hosting, real-time capabilities (available but not currently used)

**Neon Database** (Alternative/Fallback)
- **Purpose**: Serverless PostgreSQL option
- **Driver**: @neondatabase/serverless with WebSocket support
- **Configuration**: Uses DATABASE_URL environment variable

**UI Component Libraries**:
- Radix UI: Headless component primitives (dialogs, dropdowns, tooltips, etc.)
- Recharts: Data visualization for analytics charts
- date-fns: Date formatting and manipulation
- Lucide React: Icon system

**Development Tools**:
- Vite plugins for Replit integration (cartographer, dev-banner, runtime-error-modal)
- Drizzle Kit for database schema management
- TypeScript for type safety across stack

**Session Management**:
- connect-pg-simple: PostgreSQL session store (configured but authentication not implemented)

### Build & Deployment

**Development**: `npm run dev` - Runs Vite dev server with hot reload
**Production Build**: 
- Frontend: Vite builds to `dist/public`
- Backend: esbuild bundles to `dist/index.js`
**Start**: `npm start` - Runs production build

**Environment Variables Required**:
- `DATABASE_URL`: PostgreSQL connection string
- `SUPABASE_URL`: Supabase project URL
- `SUPABASE_ANON_KEY`: Supabase anonymous key
- `MICROSOFT_CLIENT_ID`: Azure app client ID (optional, for Outlook integration)
- `MICROSOFT_CLIENT_SECRET`: Azure app client secret (optional, for Outlook integration)
- `MICROSOFT_TENANT_ID`: Azure tenant ID (optional, defaults to 'common')

## Recent Changes (2025-10-29)

### Microsoft Outlook OAuth Integration
- **Added secure OAuth 2.0 flow** with MSAL confidential client
  - Server-side token storage in `oauth_sessions` table
  - CSRF protection via state parameter verification
  - Origin validation for OAuth callbacks
  - Tokens never exposed to browser
- **Contact sync service** for importing Outlook contacts
- **Email campaign sending** through Microsoft Graph API
- **Settings page** updated with Connect to Outlook functionality
- **Documentation**: Comprehensive Azure setup guide (OUTLOOK_SETUP.md)

### Security Improvements (Production-Ready)
- **Cryptographic State Generation**: Uses crypto.randomUUID() for CSRF protection
- **State Replay Prevention**: State invalidated after use, rejects reused states
- **Server-Side Token Storage**: Tokens never exposed to browser
- **Automatic Token Refresh**: Refreshes tokens 5 minutes before expiration
- **Origin Validation**: postMessage callbacks validate origin
- **Lazy MSAL Initialization**: Prevents crashes when credentials not configured
- **Session Cleanup**: Automatic deletion of expired OAuth sessions
- **Error Handling**: Clear distinction between auth failures and server errors
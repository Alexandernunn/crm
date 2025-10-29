# CRM Platform Design Guidelines

## Design Approach: Microsoft Fluent Design System

**Justification**: Given the core Outlook integration and enterprise CRM context, Fluent Design provides the optimal foundation. Users familiar with Microsoft products will experience intuitive navigation, and the system excels at data-dense interfaces with excellent component patterns for tables, forms, and dashboards.

**Key Design Principles**:
- Clarity over decoration - information hierarchy drives every decision
- Consistent, predictable patterns across all views
- Efficient workflows minimize clicks to accomplish tasks
- Professional aesthetic that conveys reliability and trustworthiness

---

## Typography System

**Font Family**: Segoe UI (web-safe Fluent standard) or Inter (Google Fonts alternative)

**Type Scale**:
- **Page Titles**: 32px, semibold (Dashboard, Contacts, Campaigns)
- **Section Headers**: 24px, semibold (Campaign Builder sections, Contact Details)
- **Card/Module Titles**: 18px, semibold
- **Body Text**: 14px, regular (table content, form labels, descriptions)
- **Metadata/Captions**: 12px, regular (timestamps, counts, status indicators)
- **Table Headers**: 12px, semibold, uppercase with letter-spacing

**Line Heights**: 1.5 for body text, 1.3 for headings

---

## Layout & Spacing System

**Tailwind Spacing Primitives**: Use units of **2, 4, 6, 8, 12, 16** for consistency
- Component padding: `p-4` or `p-6`
- Section spacing: `space-y-6` or `space-y-8`
- Card margins: `m-4`
- Form field gaps: `gap-4`
- Large section breaks: `mb-12` or `mb-16`

**Container Strategy**:
- Sidebar navigation: Fixed `w-64` (256px)
- Main content area: `max-w-7xl` with `px-6` or `px-8`
- Modals/dialogs: `max-w-2xl` or `max-w-4xl` depending on content
- Forms: `max-w-3xl` for optimal readability

**Grid Systems**:
- Dashboard cards: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`
- Campaign list: Single column with full-width cards
- Contact detail split: `grid-cols-1 lg:grid-cols-3 gap-8` (2-col info + 1-col sidebar)

---

## Component Library

### Navigation
- **Sidebar Navigation**: Fixed left sidebar (w-64) with logo, main sections (Dashboard, Contacts, Campaigns, Analytics, Settings), active state indication, icon + label pattern
- **Top Bar**: Breadcrumbs on left, search bar center, user profile/notifications right
- **Tabs**: For sub-navigation within sections (All Contacts / Tagged / Recent)

### Data Display Components
- **Contact Cards**: Compact cards showing avatar, name, company, tags, last contact date, quick actions
- **Data Tables**: 
  - Sortable columns with hover states
  - Row selection with checkboxes
  - Pagination footer
  - Inline action buttons (edit, delete, tag)
  - Alternating row treatment for scannability
- **Stats Cards**: 3-4 cards in top section showing key metrics (Total Contacts, Active Campaigns, Email Open Rate, Recent Syncs) with large number, label, and trend indicator
- **Activity Timeline**: Chronological list with icons, timestamps, and descriptions for contact history

### Forms & Input Components
- **Text Inputs**: Clear labels above, helper text below, validation states
- **Segmentation Builder**: Tag selector with multi-select chips, filter criteria builder with + Add Condition button
- **Email Template Editor**: 
  - Rich text toolbar
  - Personalization token dropdown ({firstName}, {company}, etc.)
  - Preview panel side-by-side
  - Subject line field prominent at top
- **Date/Time Pickers**: For campaign scheduling
- **Toggle Switches**: For campaign status, auto-sync settings

### Action Components
- **Primary Buttons**: Prominent for main actions (Create Campaign, Sync Now, Send Email) - use `px-6 py-3 rounded-lg`
- **Secondary Buttons**: Outlined style for auxiliary actions (Cancel, Save Draft)
- **Icon Buttons**: For table actions, delete, edit - use `p-2 rounded`
- **Floating Action Button**: Bottom-right for quick "Add Contact" or "New Campaign"

### Overlays & Modals
- **Modal Dialogs**: Centered with backdrop blur, max-w-2xl for forms, max-w-4xl for campaign preview
- **Slide-out Panels**: Right-side panel (w-96 or w-1/3) for quick contact details or campaign settings
- **Toast Notifications**: Top-right corner for success/error feedback
- **Confirmation Dialogs**: Simple modal for destructive actions

### Specialized CRM Components
- **Client Profile View**: 
  - Header with avatar, name, company, tags
  - 3-column layout: Contact info | Interaction history | Quick actions
  - Related campaigns section
  - Notes/comments area
- **Campaign Builder Flow**:
  - Step indicator (1. Select Recipients → 2. Design Email → 3. Schedule → 4. Review)
  - Full-width workspace with sidebar for settings
  - Recipient count and segment preview
- **Dashboard Widgets**:
  - Recent activity feed
  - Campaign performance charts (bar charts for open rates)
  - Quick actions module
  - Sync status indicator

---

## Animations

**Minimal, purposeful motion only**:
- Hover states: Subtle scale (1.02) or opacity change on cards
- Loading states: Simple spinner for data fetching
- Transitions: 150-200ms ease for state changes
- NO scroll animations, parallax, or decorative motion

---

## Page-Specific Layouts

### Dashboard
- Top stats grid (4 cards)
- Two-column: Activity feed (left 2/3) + Quick actions sidebar (right 1/3)
- Recent campaigns table below

### Contacts List
- Search bar and filter controls at top
- Bulk action toolbar (appears when items selected)
- Grid or table view toggle
- Main content area with contact cards or table rows
- Right sidebar for filters/segments

### Campaign Builder
- Left sidebar: Template library or saved segments
- Center: Email editor with live preview
- Right sidebar: Campaign settings, scheduling, send options
- Fixed bottom bar: Save Draft, Preview, Schedule buttons

### Contact Detail Page
- Breadcrumb navigation
- Large header with contact info and primary actions
- Tabbed interface: Overview / Emails / Activities / Notes
- Timeline of interactions in main content area

### Analytics Dashboard
- Date range selector at top
- Key metrics cards
- Charts in 2-column grid (open rates, click rates, response rates)
- Campaign comparison table

---

## Critical UX Patterns

- **Empty States**: Friendly illustrations + clear CTA when no data (no contacts, no campaigns)
- **Bulk Actions**: Checkbox selection with action toolbar appearing at top
- **Inline Editing**: Click-to-edit for contact fields without modal
- **Search Everywhere**: Global search with scoped results (Contacts, Campaigns, Tags)
- **Undo Actions**: Toast with undo option for destructive actions
- **Loading States**: Skeleton screens for tables, spinners for quick actions

This design creates a professional, efficient CRM interface that prioritizes data clarity and workflow efficiency over visual decoration.
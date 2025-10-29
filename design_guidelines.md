# CRM Platform Design Guidelines - Detroit Tigers Theme

## Design Approach: Detroit Tigers Brand Identity

**Theme**: Professional CRM interface inspired by the Detroit Tigers baseball team's iconic navy and orange color scheme, creating an energetic yet professional atmosphere.

**Key Design Principles**:
- Bold Tigers colors drive visual hierarchy and brand identity
- Navy provides professional foundation with excellent readability
- Orange creates energetic accents for key actions and highlights
- Consistent patterns across all views maintain usability
- Clean, modern interface that balances sports energy with business professionalism

---

## Color System - Detroit Tigers Navy & Orange

### Primary Colors (Navy)
- **Primary**: Navy blue - main brand color for headers, primary buttons, important text
- **Primary Variants**: Lighter and darker shades for hover states and depth

### Accent Colors (Orange)
- **Accent**: Vibrant Tigers orange - calls-to-action, highlights, active states
- **Accent Variants**: Lighter tints for hover effects, darker shades for active states

### Neutral Colors
- **Background**: Clean white/light gray for content areas
- **Surface**: Subtle gray for cards and elevated elements
- **Text**: Navy for primary text, gray for secondary text
- **Borders**: Light gray for subtle dividers

### Semantic Colors
- **Success**: Green (approval, successful syncs)
- **Warning**: Amber (cautions, pending items)
- **Destructive**: Red (errors, delete actions)
- **Info**: Light blue (informational messages)

**Color Usage Guidelines**:
- Navy: Navigation, headers, primary buttons, important headings
- Orange: Call-to-action buttons, active states, highlights, badges
- White/Light backgrounds: Main content areas for maximum readability
- Use orange sparingly for maximum impact on key actions

---

## Typography System

**Font Family**: Inter (Google Fonts) with Segoe UI fallback

**Type Scale**:
- **Page Titles**: 32px, semibold, navy color
- **Section Headers**: 24px, semibold, navy color
- **Card/Module Titles**: 18px, semibold
- **Body Text**: 14px, regular
- **Metadata/Captions**: 12px, regular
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
- Sidebar navigation: Fixed `w-64` (256px) with navy background
- Main content area: `max-w-7xl` with `px-6` or `px-8`
- Modals/dialogs: `max-w-2xl` or `max-w-4xl` depending on content
- Forms: `max-w-3xl` for optimal readability

**Grid Systems**:
- Dashboard cards: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`
- Campaign list: Single column with full-width cards
- Contact detail split: `grid-cols-1 lg:grid-cols-3 gap-8`

---

## Component Library

### Navigation
- **Sidebar Navigation**: Navy background with white/light text, orange accent for active items
- **Active States**: Orange left border or background highlight
- **Hover States**: Subtle lightening of background

### Buttons
- **Primary Buttons**: Orange background, white text - for main actions (Create Campaign, Sync Now, Send)
- **Secondary Buttons**: Navy border, navy text - for auxiliary actions (Cancel, Save Draft)
- **Ghost Buttons**: Transparent with navy text for tertiary actions
- **Destructive Buttons**: Red background for delete/remove actions

### Data Display Components
- **Contact Cards**: White background with navy text, orange tags/badges
- **Stats Cards**: Large numbers in navy, orange trend indicators
- **Tables**: Navy headers, alternating row backgrounds for scannability
- **Activity Timeline**: Navy icons, orange highlights for important events

### Forms & Input Components
- **Input Fields**: Navy labels, orange focus rings
- **Segmentation Builder**: Orange tag chips, navy filter criteria
- **Toggle Switches**: Orange when active
- **Date Pickers**: Navy headers, orange selected dates

### Badges & Tags
- **Primary Badges**: Orange background for status, categories
- **Secondary Badges**: Navy outline for less prominent tags
- **Count Badges**: Orange circles with white numbers

### Charts & Visualizations
- **Primary Data**: Orange bars/lines for main metrics
- **Secondary Data**: Navy for comparison data
- **Grid Lines**: Light gray for readability
- **Backgrounds**: White/subtle gray

---

## Animations

**Minimal, purposeful motion**:
- Hover states: Subtle scale or color shift
- Loading states: Orange spinner
- Transitions: 150-200ms ease
- Orange glow effect on important CTAs

---

## Page-Specific Layouts

### Dashboard
- Navy header with white text
- Orange stat highlights
- Navy/orange chart visualizations

### Contacts List
- Orange "Add Contact" button
- Navy table headers
- Orange tag badges

### Campaign Builder
- Orange primary action buttons
- Navy text editor controls
- Orange schedule highlights

### Settings
- Orange "Save" buttons
- Navy section headers
- Orange success indicators

---

## Critical UX Patterns

- **Empty States**: Navy illustrations with orange CTA buttons
- **Success Messages**: Green checkmark with orange accent
- **Loading States**: Orange spinners and progress bars
- **Active States**: Orange highlights and indicators
- **Hover Effects**: Smooth transitions with orange accents

This design creates a bold, energetic CRM interface that celebrates Detroit Tigers branding while maintaining professional usability and clarity.

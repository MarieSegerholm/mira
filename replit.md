# Overview

This is a full-stack web application called "Mira" - a Swedish-language ADHD coaching platform built with React, Express, and TypeScript. The application provides personalized coaching through an AI-powered chat interface, menstrual cycle tracking, habit streaks, and emergency grounding exercises. It features both a main web application and an embeddable widget for third-party websites. The system implements a freemium model with usage quotas and upgrade prompts.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development/build tooling
- **Routing**: Wouter for client-side routing with pages for home, widget, privacy, and terms
- **UI Framework**: Tailwind CSS with shadcn/ui component library using Radix UI primitives
- **State Management**: TanStack Query for server state, localStorage for client-side persistence
- **Styling**: Custom CSS variables for FokusNu brand colors (pink, purple, blue, yellow) with gradient backgrounds

## Backend Architecture
- **Runtime**: Node.js with Express server
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **API Design**: RESTful endpoints with focus on chat functionality and crisis detection
- **Development**: Hot module replacement via Vite integration in development mode

## Key Features Implementation
- **Chat System**: OpenAI GPT-4o-mini integration with Swedish language prompts and crisis content detection
- **Cycle Tracking**: 28-day menstrual cycle calendar with hormone phase visualization
- **Gamification**: XP system, daily streaks, and level progression stored in localStorage
- **Emergency Kit**: Quick access grounding exercises for ADHD management
- **Widget System**: Embeddable iframe with postMessage communication for third-party integration
- **Planning Templates**: 6 ADHD-optimized printable templates with FokusNu branding, print buttons, and crash-free functionality

## Data Storage
- **Primary Database**: PostgreSQL tables for users, chat messages, user stats, and cycle data
- **Local Storage**: Client-side persistence for chat history, user progress, cycle preferences, and entitlements
- **Schema Management**: Drizzle with Zod validation for type-safe database operations

## Authentication & Authorization
- **User Management**: Basic user schema with username/password (implementation appears minimal)
- **Entitlements**: Freemium model with three tiers (free: 3 chats/day, premium/pro: unlimited)
- **Session Management**: In-memory storage with planned PostgreSQL session store integration

# External Dependencies

## Core Infrastructure
- **Database**: Neon serverless PostgreSQL for production data storage
- **AI/ML**: OpenAI API (GPT-4o-mini) for Swedish-language ADHD coaching responses
- **Hosting**: Designed for Replit deployment with development tooling integration

## Third-party Services
- **Payment Processing**: Lovable checkout integration for premium upgrades
- **Crisis Support**: References to Swedish crisis helplines (112, Mind Självmordslinjen)
- **Web APIs**: Speech Recognition and Speech Synthesis for voice interactions

## Development Tools
- **Build System**: Vite with React plugin and TypeScript support
- **Code Quality**: ESBuild for production bundling, TypeScript for type safety
- **Development**: Replit-specific plugins for cartographer and runtime error overlay

## UI/UX Libraries
- **Component System**: shadcn/ui built on Radix UI primitives
- **Icons**: Lucide React for consistent iconography
- **Animations**: Tailwind CSS with custom keyframes for smooth transitions
- **Form Handling**: React Hook Form with Zod resolvers for validation

## Widget Embedding
- **Integration**: Standalone JavaScript embed script for external websites
- **Communication**: PostMessage API for secure cross-frame messaging
- **PWA Support**: Service worker and manifest for progressive web app capabilities
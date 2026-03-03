# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 16.1.6 project bootstrapped with `create-next-app`. It uses the App Router, TypeScript, Tailwind CSS v4, and ESLint. The project is in its early stages with only the default files.

## Common Commands

- `npm run dev` – Start development server (also works with `yarn dev`, `pnpm dev`, `bun dev`)
- `npm run build` – Build for production
- `npm run start` – Start production server
- `npm run lint` – Run ESLint (no arguments; runs on all files)

## Development Environment

- **Package manager**: Any (npm, yarn, pnpm, bun)
- **TypeScript**: Strict mode enabled
- **Path alias**: `@/*` maps to `./*` (root directory)
- **Styling**: Tailwind CSS v4 via PostCSS (`@tailwindcss/postcss`). Uses `@import "tailwindcss"` in `globals.css` with `@theme inline` for custom theme variables. Includes dark mode via CSS media query.
- **Fonts**: Geist sans and mono fonts loaded via `next/font/google` with CSS custom variables (`--font-geist-sans`, `--font-geist-mono`) referenced in `@theme inline`.
- **Linting**: ESLint with Next.js core web vitals and TypeScript rules

## Project Structure

- `app/` – Next.js App Router pages and layouts
  - `layout.tsx` – Root layout with `<html>` and `<body>`
  - `page.tsx` – Home page component
  - `globals.css` – Global styles with Tailwind directives
- `public/` – Static assets (favicon, SVGs)
- Configuration files in root: `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `postcss.config.mjs`

## Architecture Notes

- **App Router**: Uses the modern Next.js App Router (no `pages/` directory)
- **No custom components yet**: The project currently has no `components/`, `lib/`, or `utils/` directories
- **No testing setup**: No test runner or test files are configured
- **Tailwind CSS v4**: Uses the new Tailwind CSS v4 with PostCSS plugin (no `tailwind.config.js` file)

## Important Configuration Details

- **TypeScript config**: `strict: true`, `jsx: "react-jsx"`, `paths` alias `@/*`
- **ESLint config**: Extends `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`
- **Next.js config**: Default empty configuration (`next.config.ts`)

## When Adding New Features

1. **Components**: Create in `app/components/` or `components/` (choose one convention)
2. **Utilities**: Create in `lib/` or `utils/` directory
3. **API routes**: Create in `app/api/` (App Router API routes)
4. **Styling**: Use Tailwind CSS classes; add custom styles to `globals.css` if needed
5. **TypeScript**: Maintain strict typing; add types for new data structures
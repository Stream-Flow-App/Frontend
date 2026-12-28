<div align="center">
  <img src="logo.png" alt="Stream Flow Logo" width="150" height="150" style="border-radius: 20px;">
  <h1>Stream Flow - Client</h1>
  <p>A modern, premium music streaming web application built with React and Vite.</p>
</div>

## Overview
Stream Flow is a sleek and highly dynamic music streaming platform featuring a modern UI with glassmorphism, vibrant gradients, and intuitive navigation. The frontend client integrates with the Stream Flow Backend API to provide user authentication, global search, playlist management, and high-quality audio playback.

## Tech Stack
- **Framework:** React + Vite
- **Styling:** Tailwind CSS
- **Routing:** React Router v7
- **State Management:** React Context API (`MusicContext`, `AuthContext`, `ThemeContext`)
- **Icons:** Lucide React
- **Forms:** Formik + Yup
- **HTTP Client:** Axios

## Core Features
- **Global Search:** Spotify-style dropdown search across songs, artists, and albums.
- **Audio Player:** Persistent audio playback across route transitions.
- **Library Management:** Users can upload audio, create/manage playlists, and like their favorite tracks.
- **Profiles:** Dedicated artist pages and public user profiles.
- **Responsive Design:** Mobile-first approach with fluid layouts and micro-animations.

## Getting Started
1. `npm install`
2. `npm run dev`

Before you push: `npm run lint`, `npm test` and `npm run build`. GitHub Actions runs the three on every push to `main` and on every pull request.

## File Structure
- `/src/api/` - Every call to the backend, one file per subject
- `/src/context/` - Global state (account, theme, music)
- `/src/hooks/` - Reusable behaviour (loading, playing, liking, closing menus)
- `/src/utils/` - Small functions without React
- `/src/components/common/` - The design system. Pages are built from these parts
- `/src/components/<feature>/` - Pages and the parts only they use

### Design system
Use these before writing new markup, so every screen stays the same:

| Need | Part in `common/` |
| --- | --- |
| Buttons, tabs, chips, menu lines, switches | `Button.jsx` |
| Drop-down menus | `Dropdown.jsx` |
| Pop-ups and questions | `Modal.jsx`, `ConfirmModal.jsx` |
| Titles and notes | `Text.jsx` |
| Form fields and file pickers | `Field.jsx`, `FormField.jsx`, `FilePicker.jsx` |
| Cards, banners, badges, tables | `Card.jsx`, `Banner.jsx`, `Badge.jsx`, `DataTable.jsx` |
| Loading, empty and error screens | `Loading.jsx`, `States.jsx` |
| Colours of signs and badges | `tones.js` |


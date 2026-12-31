<div align="center">
  <img src="logo.png" alt="Streamflow logo" width="120" height="120">
  <h1>Streamflow web app</h1>
  <p>The site of a music platform: listeners play and search, artists upload, and staff review every song before it goes live.</p>

  [![Tests](https://github.com/Stream-Flow-App/Frontend/actions/workflows/tests.yml/badge.svg)](https://github.com/Stream-Flow-App/Frontend/actions/workflows/tests.yml)

  [Live app](https://streamflow-online.vercel.app) · [Backend](https://github.com/Stream-Flow-App/Backend) · [Case study](https://www.zackriver.com/projects/streamflow)
</div>

## What it does
- **Search:** songs, artists, albums and playlists in one place.
- **Player:** the music keeps playing while you move between pages.
- **Library:** listeners keep favourites and make playlists.
- **Artists:** they upload songs and see which are waiting, approved or refused.
- **Staff:** moderators and admins review songs and manage accounts.
- **Phones first:** every screen works on small and large displays.

## Tech Stack
- **Framework:** React + Vite
- **Styling:** Tailwind CSS
- **Routing:** React Router v7
- **State Management:** React Context API (`MusicContext`, `AuthContext`, `ThemeContext`)
- **Icons:** Lucide React
- **Forms:** Formik + Yup
- **HTTP Client:** Axios

## Getting Started
1. `npm install`
2. `npm run dev`

Before you push: `npm run lint`, `npm test` and `npm run build`. GitHub Actions runs the three on every push to `main` and on every pull request.

## Run it with Docker
The [Backend](https://github.com/Stream-Flow-App/Backend#run-it-with-docker) has one command that starts this site, the API and the databases. The `Dockerfile` here builds the site's part.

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


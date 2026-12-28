import { lazy } from 'react'
import { createBrowserRouter, RouterProvider, useLocation } from 'react-router-dom'
import HomeRouter from './components/home/HomeRouter'
import ErrorBoundary from './components/errorBoundary/ErrorBoundary'
import Layout from './components/layout/Layout'
import RequireSignIn from './components/layout/RequireSignIn'
import { AuthProvider } from './context/AuthContext'
import { MusicProvider } from './context/MusicContext'
import { ThemeProvider } from './context/ThemeContext'
import { STAFF } from './utils/roles'

// Each page is downloaded when somebody opens it
const HomePage = lazy(() => import('./components/home/HomePage'))
const LandingPage = lazy(() => import('./components/home/LandingPage'))
const ArtistApplicationForm = lazy(() => import('./components/home/ArtistApplicationForm'))
const PrivacyPolicyPage = lazy(() => import('./components/home/PrivacyPolicyPage'))
const SupportPage = lazy(() => import('./components/home/SupportPage'))
const UploadsPage = lazy(() => import('./components/uploads/UploadsPage'))
const FavoritesPage = lazy(() => import('./components/favorites/FavoritesPage'))
const PlaylistPage = lazy(() => import('./components/playlist/PlaylistPage'))
const AlbumPage = lazy(() => import('./components/album/AlbumPage'))
const ProfilePage = lazy(() => import('./components/profile/ProfilePage'))
const ArtistPage = lazy(() => import('./components/profile/ArtistPage'))
const SettingsPage = lazy(() => import('./components/settings/SettingsPage'))
const ResetPasswordPage = lazy(() => import('./components/authentication/ResetPasswordPage'))
const AdminDashboard = lazy(() => import('./components/admin/AdminDashboard'))
const NotFound404 = lazy(() => import('./components/404Page/NotFound404'))

/** Every address starts its page anew, so nothing of the last album or person stays behind. */
const Fresh = ({ children }) => <ErrorBoundary key={useLocation().pathname} message="There was an issue loading this page">{children}</ErrorBoundary>

const page = (path, Page, wrap = (content) => content) => ({ path, element: wrap(<Fresh><Page /></Fresh>) })
const signedIn = (content) => <RequireSignIn>{content}</RequireSignIn>
const staffOnly = (content) => <RequireSignIn roles={STAFF}>{content}</RequireSignIn>

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      page('', HomeRouter),
      page('browse', HomePage),
      page('about', LandingPage),
      page('apply-artist', ArtistApplicationForm, signedIn),
      page('privacy', PrivacyPolicyPage),
      page('support', SupportPage),
      page('uploads', UploadsPage, signedIn),
      page('favorites', FavoritesPage, signedIn),
      page('profile', ProfilePage, signedIn),
      page('profile/:username', ArtistPage),
      page('album/:albumId', AlbumPage),
      page('playlist/:playlistId', PlaylistPage),
      page('settings', SettingsPage, signedIn),
      page('admin', AdminDashboard, staffOnly),
      page('user/reset-password', ResetPasswordPage),
      page('*', NotFound404),
    ],
  },
])

export default function App() {
  return (
    <ErrorBoundary message="We're having trouble loading StreamFlow">
      <ThemeProvider>
        <AuthProvider>
          <MusicProvider>
            <RouterProvider router={router} />
          </MusicProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}

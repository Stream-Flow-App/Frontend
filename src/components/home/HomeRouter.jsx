import { lazy } from 'react'
import { useAuth } from '../../context/useAuth'
import { PageLoader } from '../common/Loading'
import HomePage from './HomePage'

const ArtistHomePage = lazy(() => import('./ArtistHomePage'))

export default function HomeRouter() {
  const { user, isLoading } = useAuth()
  if (isLoading) return <PageLoader />
  return user?.role === 'artist' ? <ArtistHomePage /> : <HomePage />
}

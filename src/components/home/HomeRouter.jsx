import { useAuth } from "../../context/AuthContext"
import HomePage from "./HomePage"
import { lazy } from 'react'
import { PuffLoader } from 'react-spinners'

const ArtistHomePage = lazy(() => import('./ArtistHomePage'))

export default function HomeRouter() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <PuffLoader color="#8b5cf6" size={60} />
      </div>
    )
  }

  if (user?.role === 'artist') {
    return <ArtistHomePage />
  }

  return <HomePage />
}

import { useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import { askToSignIn } from '../../utils/events'
import { PageLoader } from '../common/Loading'

/** Shows a page only to people who are signed in and, with `roles`, have one of them. */
export default function RequireSignIn({ roles, children }) {
  const { user, isLoading } = useAuth()
  const isVisitor = !isLoading && !user

  useEffect(() => {
    if (isVisitor) askToSignIn()
  }, [isVisitor])

  if (isLoading) return <PageLoader />
  if (!user || (roles && !roles.includes(user.role))) return <Navigate to="/" replace />
  return children
}

import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { useAuth } from '../context/auth'

export const Route = createFileRoute('/dashboard')({
  beforeLoad: ({ context }) => {
    if (!context.auth.token) {
      throw redirect({ to: '/signin' })
    }
  },
  component: DashboardPage,
})

function DashboardPage() {
  const { user, isLoading, signOut } = useAuth()
  const navigate = useNavigate()

  function handleSignOut() {
    signOut()
    void navigate({ to: '/signin' })
  }

  if (isLoading) return <p>Loading...</p>

  return (
    <div>
      <h1>Dashboard</h1>
      {user ? (
        <p>
          Signed in as <strong>{user.email}</strong>
          {user.is_admin ? ' (admin)' : ''}
        </p>
      ) : null}
      <button onClick={handleSignOut}>Sign out</button>
    </div>
  )
}

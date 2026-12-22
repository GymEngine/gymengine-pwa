import { useEffect, useState } from 'react'
import { AuthContext } from './AuthContext'
import * as authService from '../services/auth'
import { setUnauthorizedHandler } from '../services/api'

function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loggedOut, setLoggedOut] = useState(false)

  // Al abrir la app hay que PREGUNTAR al servidor si la sesión sigue valiendo: mientras tanto, "comprobando"
  const [isCheckingSession, setIsCheckingSession] = useState(true)
  const [sessionError, setSessionError] = useState('') // '' = todo bien; si no, por qué no pudimos comprobar
  const [sessionExpired, setSessionExpired] = useState(false) // el servidor dijo "token vencido"
  const [retryKey, setRetryKey] = useState(0)

  // Si cualquier petición con sesión recibe 401, la sesión terminó: se limpia y se avisa
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null)
      setSessionExpired(true)
    })
    return () => setUnauthorizedHandler(null)
  }, [])

  // Restaurar la sesión al abrir la app (o al pulsar "Reintentar")
  useEffect(() => {
    let ignore = false

    async function checkSession() {
      try {
        const restoredUser = await authService.restoreSession()
        if (!ignore) setUser(restoredUser)
      } catch (error) {
        if (!ignore) setSessionError(error.message)
      } finally {
        if (!ignore) setIsCheckingSession(false)
      }
    }

    checkSession()
    return () => {
      ignore = true
    }
  }, [retryKey])

  function retrySession() {
    setSessionError('')
    setIsCheckingSession(true)
    setRetryKey((current) => current + 1)
  }

  async function login(identifier, password) {
    const loggedUser = await authService.login(identifier, password)
    setUser(loggedUser)
    setLoggedOut(false)
    setSessionError('')
    setSessionExpired(false)
    return loggedUser
  }

  async function activateAccount(data) {
    const activatedUser = await authService.activateAccount(data)
    setUser(activatedUser)
    setLoggedOut(false)
    setSessionError('')
    setSessionExpired(false)
    return activatedUser
  }

  // Mezcla cambios en el usuario de la sesión (por ejemplo, el nombre)
  function updateUser(changes) {
    const updatedUser = { ...user, ...changes }
    authService.saveUser(updatedUser)
    setUser(updatedUser)
  }

  function logout() {
    if (window.confirm('¿Estás seguro de que deseas cerrar sesión?')) {
      authService.logout()
      setUser(null)
      setLoggedOut(true)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loggedOut,
        isCheckingSession,
        sessionError,
        sessionExpired,
        retrySession,
        login,
        activateAccount,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider

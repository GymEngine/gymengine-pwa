import { useState } from 'react'
import { AuthContext } from './AuthContext' // importa el contexto de autenticación
import * as authService from '../services/auth' //simulacion de petición al servidor 
import { loadSession, saveSession, clearSession } from '../lib/session' //Guarda, borra y guarda sesión en localstorage

function AuthProvider({ children }) {
  const [user, setUser] = useState(loadSession) //inicializa el estado del usuario con la sesión cargada desde localStorage, si existe
  const [loggedOut, setLoggedOut] = useState(false)

  async function login(email, password) {//simula la petición al servidor
    const loggedUser = await authService.login(email, password)
    saveSession(loggedUser) // guarda la sesión en localStorage
    setUser(loggedUser) // actualiza el estado del usuario con la información del usuario autenticado
    setLoggedOut(false)
  }

  async function register(data) {
    const newUser = await authService.register(data) //simula la petición al servidor
    saveSession(newUser) // guarda la sesión en localStorage
    setUser(newUser) // actualiza el estado del usuario con la información del usuario registrado
    setLoggedOut(false)
  }

  function logout() {
    if (window.confirm('¿Estás seguro de que deseas cerrar sesión?')) {
      clearSession() // borra la sesión de localStorage
      setUser(null)
      setLoggedOut(true)
      //window.location.replace('/login')
    }
    
  }

  // Mezcla cambios en el usuario de la sesión (por ejemplo, el nombre) y los vuelve a guardar
  function updateUser(changes) {
    const updatedUser = { ...user, ...changes }
    saveSession(updatedUser)
    setUser(updatedUser)
  }

  return (
    <AuthContext.Provider value={{ user, loggedOut, login, register, updateUser, logout }}> {/* provee el contexto de autenticación a los componentes hijos */}
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider
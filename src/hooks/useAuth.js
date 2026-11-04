import { useContext } from 'react' //permite acceder al contexto
import { AuthContext } from '../context/AuthContext' //importa el contexto de autenticación

export function useAuth() {
  const context = useContext(AuthContext) //obtiene el valor del contexto de autenticación

  if (context === null) { //comprueba si el contexto es nulo, lo que significa que el hook se está utilizando fuera de un proveedor de autenticación
    throw new Error('useAuth debe usarse dentro de un <AuthProvider>')
  }

  return context //devuelve el valor del contexto de autenticación, que incluye el usuario autenticado y las funciones de inicio de sesión, registro y cierre de sesión
}
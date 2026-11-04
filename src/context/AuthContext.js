import { createContext } from 'react'

export const AuthContext = createContext(null) //Crear un contexto de autenticación con valor inicial null. Esto permite compartir el estado de autenticación entre componentes sin necesidad de pasar props manualmente.
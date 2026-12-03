
import {
  createContext,
  useContext,
  useState,
  useEffect
} from 'react'

import { solicitarAPI } from '../api/api.js'

const CLAVE_STORAGE = 'conectate_sesion'
const AuthContext = createContext(null)

// Recuperar la sesión guardada
function cargarSesion() {
  try {
    return JSON.parse(
      localStorage.getItem(CLAVE_STORAGE)
    )
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {

  const [sesion, setSesion] = useState(cargarSesion)

  const [validacion, setValidacion] = useState(null)

  const usuario = sesion?.usuario ?? null
  const token = sesion?.token ?? null

  const validandoSesion = Boolean(
    token && validacion?.token !== token
  )

  const errorSesion =
    token && validacion?.token === token
      ? validacion.error
      : null

  // Guardar o eliminar la sesión del navegador
  useEffect(() => {

    if (sesion) {
      localStorage.setItem(
        CLAVE_STORAGE,
        JSON.stringify(sesion)
      )
    } else {
      localStorage.removeItem(CLAVE_STORAGE)
    }

  }, [sesion])

  // Escuchar sesiones expiradas
  useEffect(() => {

    function manejarSesionExpirada(evento) {

      setSesion((actual) => {

        if (actual?.token === evento.detail.token) {
          return null
        }

        return actual
      })
    }

    window.addEventListener(
      'sesion-expirada',
      manejarSesionExpirada
    )

    return () => {
      window.removeEventListener(
        'sesion-expirada',
        manejarSesionExpirada
      )
    }

  }, [])

  // Verificar la sesión con el backend
  useEffect(() => {

    if (!token) return

    let activo = true

    async function verificarSesion() {

      try {

        const resultado = await solicitarAPI(
          '/usuarios/perfil',
          'GET',
          null,
          token
        )

        if (activo) {

          setSesion((actual) => {

            if (actual?.token !== token) {
              return actual
            }

            return {
              ...actual,
              usuario: resultado.usuario
            }
          })

          setValidacion({
            token,
            error: null
          })
        }

      } catch (error) {

        if (activo) {

          if (error.status === 401) {

            setSesion((actual) =>
              actual?.token === token ? null : actual
            )

          } else {

            setValidacion({
              token,
              error: error.message
            })

          }
        }
      }
    }

    verificarSesion()

    return () => {
      activo = false
    }

  }, [token])

  // INICIAR SESIÓN
  async function login(email, password) {

    try {

      const resultado = await solicitarAPI(
        '/usuarios/login',
        'POST',
        {
          email: email.trim().toLowerCase(),
          password
        }
      )

      setValidacion(null)

      setSesion({
        usuario: resultado.usuario,
        token: resultado.token
      })

      return null

    } catch (error) {

      return error.message

    }
  }

  // REGISTRAR USUARIO
  async function registro(nombre, email, password) {

    try {

      await solicitarAPI(
        '/usuarios/registro',
        'POST',
        {
          nombre,
          email,
          password
        }
      )

      return null

    } catch (error) {

      return error.message

    }
  }

  // CERRAR SESIÓN
  function logout() {
    setSesion(null)
    setValidacion(null)
    localStorage.removeItem(CLAVE_STORAGE)
  }

  const value = {
    usuario,
    token,
    esAdmin: usuario?.rol === 'admin',
    validandoSesion,
    errorSesion,
    login,
    registro,
    logout
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {

  const ctx = useContext(AuthContext)

  if (!ctx) {
    throw new Error(
      'useAuth debe usarse dentro de <AuthProvider>'
    )
  }

  return ctx
}



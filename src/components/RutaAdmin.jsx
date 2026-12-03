
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function RutaAdmin({ children }) {

  const {
    usuario,
    esAdmin,
    validandoSesion,
    errorSesion
  } = useAuth()

  if (validandoSesion) {
    return (
      <p className="container">
        Verificando sesión...
      </p>
    )
  }

  if (errorSesion) {
    return (
      <p className="container" role="alert">
        No se pudo verificar la sesión.
        Actualizá la página e intentá nuevamente.
      </p>
    )
  }

  if (!usuario) {
    return <Navigate to="/login" replace />
  }

  if (!esAdmin) {
    return <Navigate to="/" replace />
  }

  return children
}

export default RutaAdmin


import { useState } from 'react'
import { Navigate, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function Registro() {

  const { usuario, registro } = useAuth()
  const navigate = useNavigate()

  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmarPassword, setConfirmarPassword] = useState('')
  const [errores, setErrores] = useState({})
  const [cargando, setCargando] = useState(false)

  // Si ya inició sesión, redirigir al inicio
  if (usuario) return <Navigate to="/" replace />

  function validar() {

    const e = {}

    if (!nombre.trim()) {
      e.nombre = 'Ingresá tu nombre'
    } else if (nombre.trim().length < 3) {
      e.nombre = 'El nombre debe tener al menos 3 caracteres'
    }

    if (!email.trim()) {
      e.email = 'Ingresá tu email'
    } else if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      e.email = 'El email no tiene un formato válido'
    }

    if (!password) {
      e.password = 'Ingresá una contraseña'
    } else if (password.length < 6) {
      e.password = 'La contraseña debe tener al menos 6 caracteres'
    }

    if (!confirmarPassword) {
      e.confirmarPassword = 'Confirmá tu contraseña'
    } else if (password !== confirmarPassword) {
      e.confirmarPassword = 'Las contraseñas no coinciden'
    }

    return e
  }

  async function handleSubmit(ev) {

    ev.preventDefault()

    const e = validar()
    setErrores(e)

    if (Object.keys(e).length > 0) return

    setCargando(true)

    try {

      const errorRegistro = await registro(
        nombre.trim(),
        email.trim().toLowerCase(),
        password
      )

      if (errorRegistro) {
        setErrores({ general: errorRegistro })
      } else {
        navigate('/login', {
          state: {
            mensaje: 'Cuenta creada correctamente. Ya podés iniciar sesión.'
          }
        })
      }

    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="container formulario-pagina">

      <form
        className="formulario formulario--angosto"
        onSubmit={handleSubmit}
        noValidate
      >

        <h1>Crear cuenta</h1>

        {errores.general && (
          <p className="formulario__error-general" role="alert">
            {errores.general}
          </p>
        )}

        <label className="formulario__campo">
          Nombre
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
          />
          {errores.nombre && (
            <span className="formulario__error">
              {errores.nombre}
            </span>
          )}
        </label>

        <label className="formulario__campo">
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {errores.email && (
            <span className="formulario__error">
              {errores.email}
            </span>
          )}
        </label>

        <label className="formulario__campo">
          Contraseña
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {errores.password && (
            <span className="formulario__error">
              {errores.password}
            </span>
          )}
        </label>

        <label className="formulario__campo">
          Confirmar contraseña
          <input
            type="password"
            value={confirmarPassword}
            onChange={(e) => setConfirmarPassword(e.target.value)}
          />
          {errores.confirmarPassword && (
            <span className="formulario__error">
              {errores.confirmarPassword}
            </span>
          )}
        </label>

        <button
          type="submit"
          className="btn btn--amarillo"
          disabled={cargando}
        >
          {cargando ? 'Creando cuenta...' : 'Registrarme'}
        </button>

        <div className="formulario__ayuda">
          <p>
            ¿Ya tenés una cuenta?{' '}
            <Link to="/login">Iniciar sesión</Link>
          </p>
        </div>

      </form>

    </div>
  )
}

export default Registro

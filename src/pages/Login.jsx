import { useState } from 'react'
import {
  Navigate,
  useNavigate,
  useLocation,
  Link
} from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'


function Login() {
  const { usuario, login } = useAuth()
  
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errores, setErrores] = useState({})
  const [cargando, setCargando] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  // Si ya hay sesión iniciada, no tiene sentido mostrar el login
  if (usuario) return <Navigate to="/" replace />

  function validar() {
    const e = {}
    if (!email.trim()) e.email = 'Ingresá tu email'
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) e.email = 'El email no tiene un formato válido'
    if (!password) e.password = 'Ingresá tu contraseña'
    else if (password.length < 6) e.password = 'La contraseña debe tener al menos 6 caracteres'
    return e
  }

   
async function handleSubmit(ev) {

    ev.preventDefault();

    const e = validar();
    setErrores(e);

    if (Object.keys(e).length > 0) return;

    setCargando(true);

    try {
        const errorLogin = await login(email, password);

        if (errorLogin) {
            setErrores({ general: errorLogin });
        } else {
            navigate('/');
        }

    } finally {
        setCargando(false);
    }
}


  return (
    <div className="container formulario-pagina">
      <form className="formulario formulario--angosto" onSubmit={handleSubmit} noValidate>
        <h1>Iniciar sesión</h1>
        {location.state?.mensaje && (
  <p className="formulario__exito" role="status">
    {location.state.mensaje}
  </p>
)}
        {errores.general && <p className="formulario__error-general" role="alert">{errores.general}</p>}

        <label className="formulario__campo">
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          {errores.email && <span className="formulario__error">{errores.email}</span>}
        </label>

        <label className="formulario__campo">
          Contraseña
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          {errores.password && <span className="formulario__error">{errores.password}</span>}
        </label>

        <button
  type="submit"
  className="btn btn--amarillo"
  disabled={cargando}
>
  {cargando ? 'Ingresando...' : 'Entrar'}
</button>

        <div className="formulario__ayuda">
  <p>
    ¿Todavía no tenés una cuenta?{' '}
    <Link to="/registro">Registrate</Link>
  </p>
</div>

        <div className="formulario__ayuda">
          <p><strong>Usuarios de prueba</strong></p>
          <p>Administrador: admin@conectate.com / admin123</p>
          <p>Franco: francoeamadio@gmail.com / ISEC2026</p>
          <p>Flor: flor@correo.com / 123123</p>
        </div>

      </form>
    </div>
  )
}

export default Login
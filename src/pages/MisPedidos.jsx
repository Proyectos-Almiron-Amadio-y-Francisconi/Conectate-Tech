
import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { usePedidos } from '../context/PedidosContext.jsx'
import { formatPrecio } from '../utils/format.js'
import PedidoCard from '../components/PedidoCard.jsx'

function MisPedidos() {

  const {
  usuario,
  esAdmin,
  validandoSesion,
  errorSesion
} = useAuth()

  const {
    pedidos,
    cancelarPedido,
    cargando,
    error
  } = usePedidos()

  const [procesando, setProcesando] = useState(false)
  const [errorAccion, setErrorAccion] = useState(null)


  if (validandoSesion) {
  return <p className="container">Verificando sesión...</p>
}

if (errorSesion) {
  return (
    <p className="container" role="alert">
      No se pudo verificar la sesión.
      Actualizá la página.
    </p>
  )
}
  // Iniciar sesión para ver el historial
  if (!usuario) return <Navigate to="/login" replace />

  // El administrador tiene su propia vista
  if (esAdmin) return <Navigate to="/admin/pedidos" replace />

  const mios = pedidos.filter(
    (p) => p.usuarioId === usuario.id
  )

  const vigentes = mios.filter(
    (p) => p.estado !== 'cancelado'
  )

  const gastado = vigentes.reduce(
    (acc, p) => acc + p.total, 0
  )

  const cancelados = mios.length - vigentes.length

  async function handleCancelar(pedido, numero) {

    if (procesando) return

    if (!window.confirm(
      `¿Cancelar el pedido #${numero}? Los productos vuelven al stock.`
    )) return

    setProcesando(true)
    setErrorAccion(null)

    try {

      await cancelarPedido(pedido.id)

    } catch (error) {

      setErrorAccion(error.message)

    } finally {

      setProcesando(false)

    }
  }

  return (
    <div className="container pedidos">

      <h1>Mis pedidos</h1>

      {errorAccion && (
        <p className="formulario__error-general" role="alert">
          {errorAccion}
        </p>
      )}

      {cargando ? (

        <p className="pedidos__vacio">
          Cargando pedidos...
        </p>

      ) : error ? (

        <p className="pedidos__vacio" role="alert">
          {error}
        </p>

      ) : mios.length === 0 ? (

        <div className="pedidos__vacio">
          <p>Todavía no hiciste ninguna compra.</p>

          <Link to="/" className="btn btn--amarillo">
            Ir al catálogo
          </Link>
        </div>

      ) : (

        <>
          <p className="pedidos__resumen">

            {mios.length} {mios.length === 1 ? 'pedido' : 'pedidos'}

            {cancelados > 0 && (
              <> ({cancelados} {cancelados === 1 ? 'cancelado' : 'cancelados'})</>
            )}

            {' '}· Total gastado: <strong>{formatPrecio(gastado)}</strong>

          </p>

          <div className="pedidos__lista">

            {mios.map((p, i) => {

              const numero = mios.length - i

              return (
                <PedidoCard
                  key={p.id}
                  pedido={p}
                  numero={numero}
                  procesando={procesando}
                  onCancelar={() => handleCancelar(p, numero)}
                />
              )
            })}

          </div>
        </>

      )}

    </div>
  )
}

export default MisPedidos

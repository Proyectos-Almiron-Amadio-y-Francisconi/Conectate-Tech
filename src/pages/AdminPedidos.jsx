
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { usePedidos } from '../context/PedidosContext.jsx'
import { formatPrecio } from '../utils/format.js'
import PedidoCard from '../components/PedidoCard.jsx'

// Vista del administrador
function AdminPedidos() {

  const {
    pedidos,
    cancelarPedido,
    eliminarPedido,
    cargando,
    error
  } = usePedidos()

  const [clienteId, setClienteId] = useState('todos')
  const [procesando, setProcesando] = useState(false)
  const [errorAccion, setErrorAccion] = useState(null)

  // Obtener los clientes a partir de los pedidos
  const clientes = [
    ...new Map(
      pedidos.map((p) => [
        p.usuarioId,
        {
          id: p.usuarioId,
          nombre: p.usuarioNombre
        }
      ])
    ).values()
  ]

  // Si el cliente seleccionado ya no tiene pedidos,
  // mostrar nuevamente todos los pedidos
  const filtroActual = clientes.some(
    (c) => c.id === clienteId
  ) ? clienteId : 'todos'

  const visibles = filtroActual === 'todos'
    ? pedidos
    : pedidos.filter((p) => p.usuarioId === filtroActual)

  const vigentes = visibles.filter(
    (p) => p.estado !== 'cancelado'
  )

  const facturado = vigentes.reduce(
    (acc, p) => acc + p.total, 0
  )

  const cancelados = visibles.length - vigentes.length

  // Número general del pedido
  const numeroGeneral = (pedido) =>
    pedidos.length - pedidos.findIndex(
      (p) => p.id === pedido.id
    )

  // CANCELAR PEDIDO
  async function handleCancelar(pedido) {

    if (procesando) return

    if (!window.confirm(
      `¿Cancelar el pedido #${numeroGeneral(pedido)} de ${pedido.usuarioNombre}? Los productos vuelven al stock.`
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

  // ELIMINAR PEDIDO
  async function handleEliminar(pedido) {

    if (procesando) return

    if (!window.confirm(
      `¿Eliminar el pedido #${numeroGeneral(pedido)} del historial? Los pedidos siguientes se renumeran.`
    )) return

    setProcesando(true)
    setErrorAccion(null)

    try {

      await eliminarPedido(pedido.id)

    } catch (error) {

      setErrorAccion(error.message)

    } finally {

      setProcesando(false)

    }
  }

  return (
    <div className="container pedidos">

      <div className="pedidos__encabezado">
        <h1>Pedidos</h1>

        <Link to="/admin" className="btn btn--contorno">
          ← Volver al panel
        </Link>
      </div>

      {errorAccion && (
        <p className="formulario__error-general" role="alert">
          {errorAccion}
        </p>
      )}

      <div className="pedidos__filtro">

        <label>
          Cliente

          <select
            value={filtroActual}
            onChange={(e) => setClienteId(e.target.value)}
            disabled={cargando || procesando}
          >

            <option value="todos">Todos</option>

            {clientes.map((u) => (
              <option key={u.id} value={u.id}>
                {u.nombre}
              </option>
            ))}

          </select>
        </label>

        <p className="pedidos__resumen">

          {visibles.length} {visibles.length === 1 ? 'pedido' : 'pedidos'}

          {cancelados > 0 && (
            <> ({cancelados} {cancelados === 1 ? 'cancelado' : 'cancelados'})</>
          )}

          {' '}· Total: <strong>{formatPrecio(facturado)}</strong>

        </p>

      </div>

      {cargando ? (

        <p className="pedidos__vacio">
          Cargando pedidos...
        </p>

      ) : error ? (

        <p className="pedidos__vacio" role="alert">
          {error}
        </p>

      ) : visibles.length === 0 ? (

        <p className="pedidos__vacio">
          No hay pedidos para mostrar.
        </p>

      ) : (

        <div className="pedidos__lista">

          {visibles.map((p) => (
            <PedidoCard
              key={p.id}
              pedido={p}
              numero={numeroGeneral(p)}
              mostrarCliente
              procesando={procesando}
              onCancelar={() => handleCancelar(p)}
              onEliminar={() => handleEliminar(p)}
            />
          ))}

        </div>

      )}

    </div>
  )
}

export default AdminPedidos


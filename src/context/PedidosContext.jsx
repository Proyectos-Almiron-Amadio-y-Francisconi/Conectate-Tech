import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback
} from 'react'

import { useProducts } from './ProductsContext.jsx'
import { useAuth } from './AuthContext.jsx'
import { solicitarAPI } from '../api/api.js'

const PedidosContext = createContext(null)

// Adaptar los datos de MongoDB al frontend
function adaptarPedido(pedido) {
  return {
    ...pedido,
    id: pedido._id,
    usuarioId: pedido.usuario,
    items: pedido.items.map((item) => ({
      ...item,
      id: item.producto
    }))
  }
}

export function PedidosProvider({ children }) {

  const [estado, setEstado] = useState({
    token: null,
    pedidos: [],
    cargando: false,
    error: null
  })

  const { token } = useAuth()
  const { cargarProductos } = useProducts()

  const pedidos =
    token && estado.token === token
      ? estado.pedidos
      : []

  const cargando = Boolean(
    token && (
      estado.token !== token || estado.cargando
    )
  )

  const error =
    token && estado.token === token
      ? estado.error
      : null

  // CONSULTAR PEDIDOS EN LA API
  const consultarPedidos = useCallback(async (signal) => {

    if (!token) return

    try {

      const resultado = await solicitarAPI(
        '/pedidos',
        'GET',
        null,
        token
      )

      if (!signal?.aborted) {

        setEstado({
          token,
          pedidos: resultado.map(adaptarPedido),
          cargando: false,
          error: null
        })

      }

    } catch (error) {

      if (!signal?.aborted) {

        setEstado((actual) => ({
          token,
          pedidos: actual.token === token
            ? actual.pedidos
            : [],
          cargando: false,
          error: error.message
        }))

      }
    }

  }, [token])

  // OBTENER O RECARGAR PEDIDOS
  const cargarPedidos = useCallback(async (signal) => {

    if (!token) return

    setEstado((actual) => ({
      token,
      pedidos: actual.token === token
        ? actual.pedidos
        : [],
      cargando: true,
      error: null
    }))

    await consultarPedidos(signal)

  }, [token, consultarPedidos])

  // Cargar los pedidos al iniciar sesión
  useEffect(() => {

    if (!token) return

    const controlador = new AbortController()

    consultarPedidos(controlador.signal)

    return () => controlador.abort()

  }, [token, consultarPedidos])

  // CREAR PEDIDO
  async function crearPedido(usuario, items) {

    const datos = {
      items: items.map((item) => ({
        producto: item.id,
        cantidad: item.cantidad
      }))
    }

    const resultado = await solicitarAPI(
      '/pedidos',
      'POST',
      datos,
      token
    )

    const nuevoPedido = adaptarPedido(resultado.pedido)

    setEstado((actual) => {

      if (actual.token !== token) return actual

      return {
        ...actual,
        pedidos: [
          nuevoPedido,
          ...actual.pedidos
        ]
      }
    })

    // Actualizar el catálogo con el nuevo stock
    await cargarProductos()

    return nuevoPedido
  }

  // CANCELAR PEDIDO
  async function cancelarPedido(id) {

    const resultado = await solicitarAPI(
      `/pedidos/${id}/cancelar`,
      'PUT',
      null,
      token
    )

    const pedidoActualizado = adaptarPedido(
      resultado.pedido
    )

    setEstado((actual) => {

      if (actual.token !== token) return actual

      return {
        ...actual,
        pedidos: actual.pedidos.map((p) =>
          p.id === id ? pedidoActualizado : p
        )
      }
    })

    // Actualizar el catálogo con el stock recuperado
    await cargarProductos()

    return pedidoActualizado
  }

  // ELIMINAR PEDIDO
  async function eliminarPedido(id) {

    await solicitarAPI(
      `/pedidos/${id}`,
      'DELETE',
      null,
      token
    )

    setEstado((actual) => {

      if (actual.token !== token) return actual

      return {
        ...actual,
        pedidos: actual.pedidos.filter(
          (p) => p.id !== id
        )
      }
    })
  }

  const value = {
    pedidos,
    cargando,
    error,
    cargarPedidos,
    crearPedido,
    cancelarPedido,
    eliminarPedido
  }

  return (
    <PedidosContext.Provider value={value}>
      {children}
    </PedidosContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePedidos() {

  const ctx = useContext(PedidosContext)

  if (!ctx) {
    throw new Error(
      'usePedidos debe usarse dentro de <PedidosProvider>'
    )
  }

  return ctx
}

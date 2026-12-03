
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback
} from 'react'

import { solicitarAPI } from '../api/api.js'
import { useAuth } from './AuthContext.jsx'

const ProductsContext = createContext(null)

// Adaptar el ID de MongoDB al formato del frontend
function adaptarProducto(producto) {
  return {
    ...producto,
    id: producto._id
  }
}

export function ProductsProvider({ children }) {

  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  const { token } = useAuth()

  // CONSULTAR PRODUCTOS EN LA API
  const consultarProductos = useCallback(async (signal) => {

    try {

      const resultado = await solicitarAPI('/productos')

      if (!signal?.aborted) {
        setProductos(resultado.map(adaptarProducto))
        setError(null)
      }

    } catch (error) {

      if (!signal?.aborted) {
        setError(error.message)
      }

    } finally {

      if (!signal?.aborted) {
        setCargando(false)
      }

    }

  }, [])

  // RECARGAR PRODUCTOS
  const cargarProductos = useCallback(async () => {

    setCargando(true)
    setError(null)

    await consultarProductos()

  }, [consultarProductos])

  // Cargar los productos al iniciar la aplicación
  useEffect(() => {

    const controlador = new AbortController()
// eslint-disable-next-line react-hooks/set-state-in-effect
    consultarProductos(controlador.signal)

    return () => controlador.abort()

  }, [consultarProductos])

  // CREAR PRODUCTO
  async function agregarProducto(datos) {

    const resultado = await solicitarAPI(
      '/productos',
      'POST',
      datos,
      token
    )

    const nuevoProducto = adaptarProducto(resultado.producto)

    setProductos((actuales) => [
      nuevoProducto,
      ...actuales
    ])

    return nuevoProducto
  }

  // EDITAR PRODUCTO
  async function editarProducto(id, datos) {

    const resultado = await solicitarAPI(
      `/productos/${id}`,
      'PUT',
      datos,
      token
    )

    const productoActualizado = adaptarProducto(
      resultado.producto
    )

    setProductos((actuales) =>
      actuales.map((p) =>
        p.id === id ? productoActualizado : p
      )
    )

    return productoActualizado
  }

  // ELIMINAR PRODUCTO
  async function eliminarProducto(id) {

    await solicitarAPI(
      `/productos/${id}`,
      'DELETE',
      null,
      token
    )

    setProductos((actuales) =>
      actuales.filter((p) => p.id !== id)
    )
  }

  const value = {
    productos,
    cargando,
    error,
    cargarProductos,
    agregarProducto,
    editarProducto,
    eliminarProducto
  }

  return (
    <ProductsContext.Provider value={value}>
      {children}
    </ProductsContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useProducts() {

  const ctx = useContext(ProductsContext)

  if (!ctx) {
    throw new Error(
      'useProducts debe usarse dentro de <ProductsProvider>'
    )
  }

  return ctx
}


import { Link } from 'react-router-dom'
import { useProducts } from '../context/ProductsContext.jsx'
import { formatPrecio } from '../utils/format.js'
import ProductImage from '../components/ProductImage.jsx'

function Admin() {

  const {
    productos,
    eliminarProducto,
    cargando,
    error
  } = useProducts()

  async function handleEliminar(producto) {

    if (window.confirm(
      `¿Eliminar "${producto.nombre}" del catálogo?`
    )) {

      try {
        await eliminarProducto(producto.id)

      } catch (error) {
        window.alert(error.message)
      }

    }
  }

  if (cargando) {
    return <p className="container">Cargando catálogo...</p>
  }

  if (error) {
    return <p className="container" role="alert">{error}</p>
  }

  return (
    <div className="container admin">

      <div className="admin__encabezado">
        <h1>Panel de administración</h1>

        <div className="admin__acciones">

          <Link
            to="/admin/pedidos"
            className="btn btn--negro"
          >
            Ver pedidos
          </Link>

          <Link
            to="/admin/nuevo"
            className="btn btn--amarillo"
          >
            + Nuevo producto
          </Link>

        </div>
      </div>

      <p className="admin__cantidad">
        {productos.length} productos en el catálogo
      </p>

      <div className="admin__tabla-caja">

        <table className="admin__tabla">

          <thead>
            <tr>
              <th>Imagen</th>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>

            {productos.map((p) => (

              <tr key={p.id}>

                <td>
                  <ProductImage
                    src={p.imagen}
                    alt={p.nombre}
                    className="admin__img"
                  />
                </td>

                <td>{p.nombre}</td>

                <td>{p.categoria}</td>

                <td>{formatPrecio(p.precio)}</td>

                <td>{p.stock}</td>

                <td className="admin__botones">

                  <Link
                    to={`/admin/editar/${p.id}`}
                    className="btn btn--negro"
                  >
                    Editar
                  </Link>

                  <button
                    className="btn btn--rojo"
                    onClick={() => handleEliminar(p)}
                  >
                    Eliminar
                  </button>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  )
}

export default Admin


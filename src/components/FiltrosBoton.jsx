import { useFiltros } from '../context/FiltrosContext.jsx'

// Botón de filtros del header: solo el ícono (embudo). Abre y cierra el panel de categorías.
function FiltrosBoton() {
    const { panelAbierto, alternarPanel, setPanelAbierto, seleccionadas } = useFiltros()

    // Si el catálogo está lejos, primero lleva hasta ahí y abre el panel;
    // si ya se está viendo el catálogo, abre o cierra el panel
    function handleClick() {
      const catalogo = document.getElementById('productos')
      const catalogoLejos = catalogo && catalogo.getBoundingClientRect().top > window.innerHeight / 2

      if (catalogoLejos) {
        catalogo.scrollIntoView({ behavior: 'smooth' })
        setPanelAbierto(true)
      } else {
        alternarPanel()
      }
    }

  return (
    <button
      type="button"
      className={'navbar__filtros' + (panelAbierto ? ' navbar__filtros--activo' : '')}
      onClick={handleClick}
      aria-label={seleccionadas.length > 0 ? `Filtros, ${seleccionadas.length} categorías marcadas` : 'Filtros'}
      aria-expanded={panelAbierto}
      aria-controls="panel-filtros"
      title="Filtros"
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 4h18l-7 8.5V19l-4 2v-8.5z" />
      </svg>
      {seleccionadas.length > 0 && <span className="navbar__filtros-contador">{seleccionadas.length}</span>}
    </button>
  )
}

export default FiltrosBoton

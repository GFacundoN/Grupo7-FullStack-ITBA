import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useCarrito } from '../context/CarritoContext.jsx'

function Navbar() {
  const { cantidadTotal } = useCarrito()
  const { isAuthenticated, esAdmin, isLoading, logout } = useAuth()

  return (
    <header className="header">
      <div className="header__container">
        <Link to="/" className="header__logo" aria-label="Hermanos Jota - Inicio">
          <img src="/img/logo.svg" alt="Hermanos Jota" />
        </Link>

        <nav className="header__nav" aria-label="Navegación principal">
          <ul className="header__menu">
            <li>
              <NavLink to="/" end>Inicio</NavLink>
            </li>
            <li>
              <NavLink to="/productos">Productos</NavLink>
            </li>
            <li>
              <NavLink to="/contacto">Contacto</NavLink>
            </li>
            {esAdmin && (
              <li>
                <NavLink to="/admin/crear-producto">Nuevo producto</NavLink>
              </li>
            )}

            {!isLoading &&
              (isAuthenticated ? (
                <>
                  <li>
                    <NavLink to="/perfil">Perfil</NavLink>
                  </li>
                  <li>
                    <NavLink to="/mis-pedidos">Mis pedidos</NavLink>
                  </li>
                  <li>
                    <button type="button" className="header__salir" onClick={logout}>
                      Cerrar sesión
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <NavLink to="/registro">Registro</NavLink>
                  </li>
                  <li>
                    <NavLink to="/login">Login</NavLink>
                  </li>
                </>
              ))}
          </ul>
        </nav>

        <div className="header__carrito-wrapper">
          <Link
            to="/carrito"
            className="header__carrito"
            aria-label={`Carrito de compras, ${cantidadTotal} productos`}
          >
            <span>Carrito</span>
            <span data-carrito-contador>{cantidadTotal}</span>
          </Link>
        </div>
      </div>
    </header>
  )
}

export default Navbar
import { useContext, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';  
import { AuthContext } from './AuthContext'; 

export function Header() {
  const { user, loadingCompany, logout } = useContext(AuthContext);  
  const location = useLocation();
  const navigate = useNavigate(); 
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);  // Estado para el menú desplegable

  useEffect(() => {
    if (user) {
      const nombre = user.first_name || user.username || 'Usuario';
      console.log(`Navegando como: ${nombre}`);  
    }
  }, [location.pathname, user]);  // Se ejecuta en cada cambio de ruta

  // Función para cerrar el menú
  const closeDropdown = () => setIsDropdownOpen(false);

  if (loadingCompany) {
    return <header><p>Cargando usuario...</p></header>;
  }

  return (
    <header className='e'>
      {user ? (
        <div 
          onMouseEnter={() => setIsDropdownOpen(true)}  // Abre el menú al pasar el mouse
          onMouseLeave={() => setIsDropdownOpen(false)}  // Cierra el menú al salir el mouse
        >
          {/* Saludo del usuario */}
          <p > 
            Hola, {user.first_name || user.username}!
            
          </p>
          
          {/* Menú desplegable para usuario logueado */}
          {isDropdownOpen && (
            <div className='a'>
              <ul>
                <li 
                 
                  onClick={() => { navigate('/home'); closeDropdown(); }}  // Cierra sesión, navega a login y cierra menú
                >
                  Pagina principal
                </li>
                <hr />
                <li 
                  
                  onClick={() => { navigate('/dashboard'); closeDropdown(); }}  // Navega a Dashboard y cierra menú
                >
                  Ir a Dashboard
                </li>
                <hr />
                <li 
                  
                  onClick={() => { logout(); navigate('/login'); closeDropdown(); }}  // Cierra sesión, navega a login y cierra menú
                >
                  Cerrar sesión
                </li>
              </ul>
            </div>
          )}
        </div>
      ) : (
        <div 
          style={{ position: 'relative', cursor: 'pointer' }}
          onMouseEnter={() => setIsDropdownOpen(true)}  // Abre el menú al pasar el mouse
          onMouseLeave={() => setIsDropdownOpen(false)}  // Cierra el menú al salir el mouse
        >
          {/* Mensaje para usuario no logueado */}
          <p >
            Por favor inicia sesión
          </p>
          
          {/* Menú desplegable para usuario no logueado */}
          {isDropdownOpen && (
            <div className='a' >
              <ul>
                <li 
                  onClick={() => { navigate('/home'); closeDropdown(); }}  // Cierra sesión, navega a login y cierra menú
                >
                  Pagina principal
                </li>
                <hr />
                <li 
                  onClick={() => { navigate('/register'); closeDropdown(); }}  // Navega a Registro y cierra menú
                >
                  Registro
                </li>
                <hr />
                <li
                  onClick={() => { navigate('/login'); closeDropdown(); }}  // Navega a Login y cierra menú
                >
                  Login
                </li>
              </ul>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
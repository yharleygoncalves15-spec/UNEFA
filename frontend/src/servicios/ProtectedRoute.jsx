import { useContext, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../servicios/AuthContext';
import toast from 'react-hot-toast'; 

const PrivateRoute = ({ children }) => {
  const { user, token } = useContext(AuthContext); 
  const isAuthenticated = user && token; 

  useEffect(() => {
    if (!isAuthenticated) {
      // Muestra la notificación antes de redirigir
      toast.error('Sesión cerrada, Redirigiendo a home.');
    }
  }, [isAuthenticated]); // Se ejecuta cuando cambia la autenticación

  if (!isAuthenticated) {
    return <Navigate to="/home" replace />; // Redirige a /home 
  }

  return children; // Si está autenticado, muestra el componente protegido
};

export default PrivateRoute;
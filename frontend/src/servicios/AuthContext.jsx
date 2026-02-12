import { createContext, useState, useEffect } from 'react';
import { api } from '../servicios/api';  // Asegúrate de que api esté configurado

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);
  const [company, setCompany] = useState(JSON.parse(localStorage.getItem('company')) || null);
  const [clerk, setClerk] = useState(JSON.parse(localStorage.getItem('clerk')) || null);  
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loadingCompany, setLoadingCompany] = useState(false);  // Opcional: para mostrar loading

  // Carga company automáticamente si user es de tipo 'company' y no está cargada 
  useEffect(() => {
    if (user?.user_type === 'company' && !company && token) {
      setLoadingCompany(true);
      api.get(`company/?user_id=${user.id}`, { 
        headers: { Authorization: `Token ${token}` }  
      })
        .then(response => {
          const companyData = Array.isArray(response.data) ? response.data[0] : response.data;
          if (companyData) {
            setCompany(companyData);
            localStorage.setItem('company', JSON.stringify(companyData));
          }
        })
        .catch(error => {
          console.error('Error cargando company:', error);
          // Opcional: Mostrar notificación al usuario
        })
        .finally(() => {
          setLoadingCompany(false);
        });
    }
  }, [user, token]);  

  // Carga clerk automáticamente si user es de tipo 'clerk' y no está cargada
  useEffect(() => {
    if (user?.user_type === 'clerk' && !clerk && token) {
      api.get(`/clerk/?user_id=${user.id}`, {  // Usa query param, igual que en Dashboard
        headers: { Authorization: `Token ${token}` }
      })
        .then(response => {
          const clerkData = Array.isArray(response.data) ? response.data[0] : response.data;
          if (clerkData) {
            setClerk(clerkData);
            localStorage.setItem('clerk', JSON.stringify(clerkData));
            
            // Fusiona clerk en user para que user.clerk esté disponible
            setUser(prevUser => ({ ...prevUser, clerk: clerkData }));
          }
        })
        .catch(error => {
          console.error('Error cargando clerk:', error);
        });
    }
  }, [user, token]);  // Solo depende de user y token para evitar loops

const login = (newToken, userData) => {
  setToken(newToken);
  setUser(userData);
  localStorage.setItem('token', newToken);
  localStorage.setItem('user', JSON.stringify(userData));

  // Si userData incluye company, guárdala (sin cambios)
  if (userData.company) {
    setCompany(userData.company);
    localStorage.setItem('company', JSON.stringify(userData.company));
  }

  // Si userData incluye clerk, guárdala y fusiónala
  if (userData.clerk) {
    setClerk(userData.clerk);
    localStorage.setItem('clerk', JSON.stringify(userData.clerk));
    setUser(prevUser => ({ ...prevUser, clerk: userData.clerk }));  // Fusiona en user
  } else if (userData.user_type === 'clerk') {
    // Si no viene clerk en userData, cárgalo automáticamente
    api.get(`/clerks/?user_id=${userData.id}`, { headers: { Authorization: `Token ${newToken}` } })
      .then(response => {
        const clerkData = Array.isArray(response.data) ? response.data[0] : response.data;
        if (clerkData) {
          setClerk(clerkData);
          localStorage.setItem('clerk', JSON.stringify(clerkData));
          setUser(prevUser => ({ ...prevUser, clerk: clerkData }));  // Fusiona en user
        }
      })
      .catch(error => {
        console.error('Error cargando clerk después de login:', error);
      });
  }
};

  const logout = () => {
    setToken(null);
    setUser(null);
    setCompany(null);
    setClerk(null);  // NUEVO: Limpiar clerk
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('company');
    localStorage.removeItem('clerk');  // NUEVO: Limpiar de localStorage
  };

  return (
    <AuthContext.Provider value={{ user, company, clerk, token, login, logout, setCompany, loadingCompany }}>  {/* NUEVO: Agregado clerk al value */}
      {children}
    </AuthContext.Provider>
  );
};
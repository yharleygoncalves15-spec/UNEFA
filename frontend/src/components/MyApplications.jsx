import { useEffect, useState, useContext } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';  // Agregado Link para el enlace
import { AuthContext } from '../servicios/AuthContext';
import { api } from '../servicios/api';

export const MyApplications = () => {
  const { user, token } = useContext(AuthContext);  // Agregado token para autenticación
  const { userId } = useParams();  // Asumiendo que la ruta es /applications/:userId para extraer aplicaciones de un usuario específico
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Verificar si el usuario está autenticado y es del tipo correcto (opcional, ajusta según tu lógica)
    if (!user || user.user_type !== 'clerk') {
      navigate('/home');  // Redirigir si no es clerk
      return;
    }

    
    const endpoint = userId ? `applications/user/${userId}/` : 'applications/'; 
    api.get(endpoint, {
      headers: {
        Authorization: `Token ${token}`,  // Agregado header de autenticación
      },
    })
      .then(response => {
        console.log('Datos de applications:', response.data);
        // Debug adicional: Log cada posting para verificar estructura
        response.data.forEach((app, index) => {
          console.log(`Aplicación ${index + 1} - Posting:`, app.posting);
        });
        setApplications(response.data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error cargando applications:', error);
        setLoading(false);
      });
  }, [user, token, userId, navigate]);  // Agregadas dependencias para re-ejecutar si cambian

  if (loading) return <p>Cargando aplicaciones...</p>;

  // Función para volver a la lista de postings
  const handleBackClick = () => {
    navigate('/postings'); // Ajusta la ruta según tu configuración
  };

  return (
    <div className=''>
      <h2 className='titu'>Mis Aplicaciones {userId ? `Usuario ${userId}` : ''}</h2>  
      <button className='o' onClick={handleBackClick} >Volver a Ofertas</button>
      <ul>
        {applications.map(application => {
          const company = application.posting?.company;  // Extraer company para simplificar
          return (
            <div className='form' key={application.id}>
              <li>
                <h3>Aplicación ID: {application.id}</h3>
                <p>Publicación: {application.posting?.title || 'No disponible'}</p> 
                <p>Empresa: {company?.id ? (
                  <Link to={`/company/${company.id}`} style={{ textDecoration: 'none', color: 'blue' }}>
                    {company.company_name || 'Ver Perfil'}
                  </Link>
                ) : (
                  'No disponible'
                )}</p>
                <p>Carta de Presentación: {application.cover_letter || 'No proporcionada'}</p>  {/* Cambiado de message a cover_letter basado en logs */}
                <p>Estado: {application.status || 'Pendiente'}</p>
                <p>Fecha de Aplicación: {new Date(application.applied_at).toLocaleDateString()}</p>  {/* Ajustado a applied_at */}
                
              </li>
            </div>
          );
        })}
      </ul>
    </div>
  );
};
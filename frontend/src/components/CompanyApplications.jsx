import { useEffect, useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';  // Link para enlaces internos
import { AuthContext } from '../servicios/AuthContext';
import { api } from '../servicios/api';
import toast from 'react-hot-toast';  // Importa react-hot-toast
import { Bar } from 'react-chartjs-2';  // Importa componentes de Chart.js
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';  // Registra elementos necesarios

// Registra los componentes de Chart.js
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export const CompanyApplications = () => {
  const { user, token } = useContext(AuthContext);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingStatus, setEditingStatus] = useState({});  // Estado para ediciones: {appId: newStatus}
  const [savingStatus, setSavingStatus] = useState({});  // Loading por aplicación
  const navigate = useNavigate();

  useEffect(() => {
    // Verificar si el usuario está autenticado y es de tipo 'company'
    if (!user || user.user_type !== 'company') {
      navigate('/home');  // Redirigir si no es empresa
      return;
    }

    const endpoint = '/postings/list/application';  
    api.get(endpoint, {
      headers: {
        Authorization: `Token ${token}`,
      },
    })
      .then(response => {
        // Remover logs en producción; usar solo en desarrollo
        if (process.env.NODE_ENV === 'development') {
          console.log('Datos de applications para empresa:', response.data);
          response.data.forEach((app, index) => {
            console.log(`Aplicación ${index + 1}:`, app);
          });
        }
        setApplications(response.data);
        setError(null);
      })
      .catch(error => {
        console.error('Error cargando applications:', error);
        console.error('Detalles del error:', error.response?.data || error.message);
        setError('Error al cargar las aplicaciones. Inténtalo de nuevo.');
        toast.error('Error al cargar las aplicaciones. Inténtalo de nuevo.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [user, token, navigate]);

  // Función para manejar cambio en el select de estado
  const handleStatusChange = (appId, newStatus) => {
    setEditingStatus(prev => ({ ...prev, [appId]: newStatus }));
  };

  // Función para guardar el estado editado
  const handleSaveStatus = async (appId) => {
    const newStatus = editingStatus[appId];
    if (!newStatus || newStatus === applications.find(app => app.id === appId)?.status) return;  

    setSavingStatus(prev => ({ ...prev, [appId]: true }));
    try {
      const updateEndpoint = `/postings/list/application/${appId}/`;  
      if (process.env.NODE_ENV === 'development') {
        console.log('Endpoint para actualizar:', updateEndpoint);
      }
      // Solo enviar status, ya que el view personalizado solo lo necesita
      await api.patch(updateEndpoint, { status: newStatus }, {
        headers: {
          Authorization: `Token ${token}`,
        },
      });
      // Actualizar el estado local
      setApplications(prev => prev.map(app => 
        app.id === appId ? { ...app, status: newStatus } : app
      ));
      // Limpiar edición: Remover la clave del objeto de forma explícita
      setEditingStatus(prev => {
        const updated = { ...prev };
        delete updated[appId];
        return updated;
      });
      
      toast.success('Estado actualizado exitosamente!');
    } catch (error) {
      console.error('Error actualizando estado:', error);
      console.error('Detalles del error:', error.response?.data || error.message);
      toast.error('Error al actualizar el estado. Verifica el endpoint y vuelve a intentarlo.');
    } finally {
      setSavingStatus(prev => ({ ...prev, [appId]: false }));
    }
  };

  // Nueva función para exportar a Excel (llama al backend con OpenPyXL)
  const exportToExcel = async () => {
    if (applications.length === 0) {
      toast.error('No hay datos para exportar.');
      return;
    }

    try {
      const response = await api.get('/export/applications/', {  // Endpoint del backend
        headers: {
          Authorization: `Token ${token}`,
        },
        responseType: 'blob',  // Para manejar el archivo binario
      });
      // Crear enlace de descarga
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'Aplicaciones.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();

      toast.success('Archivo Excel descargado.');
    } catch (error) {
      console.error('Error descargando Excel:', error);
      toast.error('Error al descargar el archivo Excel.');
    }
  };

  // Función para calcular estadísticas
  const calculateStats = () => {
    const statusCounts = { Pendiente: 0, Aceptada: 0, Rechazada: 0 };
    const postingCounts = {};

    applications.forEach(app => {
      // Conteo por estado
      const status = app.status || 'Pendiente';
      if (statusCounts[status] !== undefined) {
        statusCounts[status]++;
      }

      // Conteo por publicación
      const postingTitle = app.posting?.title || 'Sin título';
      postingCounts[postingTitle] = (postingCounts[postingTitle] || 0) + 1;
    });

    return { statusCounts, postingCounts };
  };

  // Datos para gráficos
  const { statusCounts, postingCounts } = calculateStats();
  const statusData = {
    labels: Object.keys(statusCounts),
    datasets: [{
      label: 'Número de Aplicaciones',
      data: Object.values(statusCounts),
      backgroundColor: ['#ffeb3b', '#4caf50', '#f44336'],  // Amarillo (Pendiente), Verde (Aceptada), Rojo (Rechazada)
      borderColor: ['#ffeb3b', '#4caf50', '#f44336'],
      borderWidth: 1,
    }],
  };

  const postingData = {
    labels: Object.keys(postingCounts),
    datasets: [{
      label: 'Número de Aplicaciones',
      data: Object.values(postingCounts),
      backgroundColor: '#2196f3',  // Azul
      borderColor: '#2196f3',
      borderWidth: 1,
    }],
  };

  if (loading) return <p>Cargando aplicaciones...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  // Función para volver al dashboard de la empresa
  const handleBackClick = () => {
    navigate('/dashboard');  
  };

  return (
    <div className='form' >
      <h2 className='titu'>Aplicaciones a Mis Publicaciones</h2>
      <button onClick={handleBackClick} aria-label="Volver al dashboard">Volver al Dashboard</button>
       {/* Nuevo botón para exportar a Excel */}
      <button  onClick={exportToExcel} style={{ marginLeft: '10px' }} aria-label="Exportar a Excel">
        Exportar a Excel
      </button>

      {/* Sección de Estadísticas */}
      {applications.length > 0 ? (
        <div style={{ marginTop: '20px' }}>
          <h3>Estadísticas de Empleo</h3>
          <div style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap' }}>
            {/* Gráfico de barras para aplicaciones por publicación */}
            <div style={{ width: '45%', minWidth: '300px', marginBottom: '20px' }}>
              <Bar 
                data={postingData} 
                options={{ 
                  responsive: true, 
                  plugins: { 
                    legend: { position: 'top' }, 
                    title: { display: true, text: 'Aplicaciones por Publicación' } 
                  } 
                }} 
              />
            </div>
            {/* Gráfico de barras para aplicaciones por estado */}
            <div style={{ width: '45%', minWidth: '300px', marginBottom: '20px' }}>
              <Bar 
                data={statusData} 
                options={{ 
                  responsive: true, 
                  plugins: { 
                    legend: { position: 'top' }, 
                    title: { display: true, text: 'Aplicaciones por Estado' } 
                  } 
                }} 
              />
            </div>
          </div>
        </div>
      ) : (
        <p>No hay aplicaciones para mostrar estadísticas.</p>
      )}

      {/* Lista de Aplicaciones (sin cambios) */}
      {applications.length === 0 ? (
        <p>No hay aplicaciones a tus publicaciones aún.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {applications.map((app) => {
            const currentStatus = editingStatus[app.id] !== undefined ? editingStatus[app.id] : app.status || 'Pendiente';  // Corregido: !== undefined
            const isSaving = savingStatus[app.id];
            // Verificación básica para fecha
            const appliedDate = app.applied_at ? new Date(app.applied_at).toLocaleDateString() : 'Fecha no disponible';
            // Construir URL del CV del clerk (modificado para agregar /api antes de /media)
            const clerkCvUrl = app?.cv 
              ? (app.cv.startsWith('http') ? app.cv.replace('/media/', '/api/media/') : `http://localhost:8000/api${app.cv.startsWith('/') ? '' : '/'}${app.cv}`)
              : null;
            return (
              <li key={app.id} style={{ border: '1px solid #ccc', padding: '10px', margin: '10px 0' }}>
                <p><strong>ID de Aplicación:</strong> {app.id}</p>
                <p><strong>Publicación:</strong> {app.posting?.title || 'No disponible'}</p>
                <p><strong>Clerk:</strong> {app.clerk?.id ? (
                  <Link to={`/clerk/${app.clerk.id}`} style={{ textDecoration: 'none', color: 'blue' }}>
                    {app.clerk?.name || 'No disponible'} {app.clerk?.last_name || ''}
                  </Link>
                ) : (
                  `${app.clerk?.name || 'No disponible'} ${app.clerk?.last_name || ''}`
                )}</p>
                <p><strong>Carta de Presentación:</strong> {app.cover_letter || 'No proporcionada'}</p>
                <p><strong>CV del Profesional:</strong> {clerkCvUrl ? (
                  <a href={clerkCvUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'blue', textDecoration: 'underline' }}>
                    Ver CV
                  </a>
                ) : (
                  'No disponible'
                )}</p>
                <p><strong>Estado:</strong> 
                  <select 
                    value={currentStatus} 
                    onChange={(e) => handleStatusChange(app.id, e.target.value)}
                    disabled={isSaving}
                    aria-label={`Estado de la aplicación ${app.id}`}
                  >
                    <option value="Pendiente">Pendiente</option>
                    <option value="Aceptada">Aceptada</option>
                    <option value="Rechazada">Rechazada</option>
                  </select>
                  <button 
                    onClick={() => handleSaveStatus(app.id)} 
                    disabled={isSaving || editingStatus[app.id] === undefined}
                    style={{ marginLeft: '10px' }}
                    aria-label={`Guardar estado para aplicación ${app.id}`}
                  >
                    {isSaving ? 'Guardando...' : 'Guardar'}
                  </button>
                </p>
                <p><strong>Fecha de Aplicación:</strong> {appliedDate}</p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
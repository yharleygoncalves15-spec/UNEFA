import { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../servicios/AuthContext';
import { api } from '../servicios/api';
import toast from 'react-hot-toast';

export const PostingList = () => {
  const { user, token } = useContext(AuthContext);
  const [postings, setPostings] = useState([]);
  const [companies, setCompanies] = useState({});
  const [loading, setLoading] = useState(true);
  const [companyError, setCompanyError] = useState(null);
  const [expandedPosting, setExpandedPosting] = useState(null);  // Estado para el posting expandido
  const [postingApplications, setPostingApplications] = useState({});  // Estado para aplicaciones por posting
  const [loadingApplications, setLoadingApplications] = useState({});  // Estado de carga por posting
  const [searchTerm, setSearchTerm] = useState('');  // Nuevo estado para el término de búsqueda
  const navigate = useNavigate();

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        // Cargar postings - Ahora debería devolver todas si el usuario es clerk
        const postingsResponse = await api.get('postings/', {
          headers: {
            Authorization: `Token ${token}`,
          },
          // Quitado params: { all: true } ya que el backend ahora maneja los permisos
        });
        console.log('Respuesta de postings:', postingsResponse.data);
        console.log('Número de postings:', postingsResponse.data.length);
        setPostings(postingsResponse.data);

        // Cargar TODAS las compañías
        try {
          const companiesResponse = await api.get('companies/', {
            headers: {
              Authorization: `Token ${token}`,
            },
          });
          console.log('Respuesta de compañías:', companiesResponse.data);
          const companyData = companiesResponse.data;
          const companyMap = {};

          if (Array.isArray(companyData)) {
            companyData.forEach(company => {
              companyMap[company.id] = company.company_name || company.name;
            });
          } else {
            console.warn('Formato de datos de compañías inesperado:', companyData);
            setCompanyError('Formato de datos de compañías inesperado.');
          }

          setCompanies(companyMap);
          setCompanyError(null);
        } catch (companyErr) {
          console.error('Error cargando compañías:', companyErr);
          console.error('Detalles del error:', companyErr.response?.data);
          setCompanyError('No se pudieron cargar las compañías.');
          setCompanies({});
        }
      } catch (error) {
        console.error('Error cargando datos generales:', error);
        console.error('Detalles del error en postings:', error.response?.data);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [user?.token]);

  // Función para cargar aplicaciones de un posting específico
  const loadApplicationsForPosting = async (postingId) => {
    if (postingApplications[postingId]) return;  // Ya cargadas
    setLoadingApplications(prev => ({ ...prev, [postingId]: true }));
    try {
      const response = await api.get(`postings/${postingId}/applications/`, {
        headers: {
          Authorization: `Token ${token}`,
        },
      });
      console.log(`Aplicaciones para posting ${postingId}:`, response.data);
      setPostingApplications(prev => ({ ...prev, [postingId]: response.data }));
    } catch (error) {
      console.error(`Error cargando aplicaciones para posting ${postingId}:`, error);
      setPostingApplications(prev => ({ ...prev, [postingId]: [] }));  // Vacío en caso de error
    } finally {
      setLoadingApplications(prev => ({ ...prev, [postingId]: false }));
    }
  };

  const handleCompanyClick = (companyId) => {
    if (companyId && companyId !== 'N/A') {
      navigate(`/company/${companyId}`);
    }
  };

  const handleApplyClick = (postingId) => {
    if (user && user.user_type === 'clerk') {
      navigate(`/postings/${postingId}/applications`);  // Redirige al formulario de aplicación
    } else {
      toast('Solo los usuarios de tipo "clerk" pueden aplicar a trabajos.'); 
    }
  };

  // Función para filtrar postings basada en el término de búsqueda
  const filteredPostings = postings.filter((posting) => {
    const term = searchTerm.toLowerCase();
    const title = posting.title?.toLowerCase() || '';
    const description = posting.description?.toLowerCase() || '';
    let companyName = 'desconocida';
    
    if (typeof posting.company === 'object' && posting.company?.company_name) {
      companyName = posting.company.company_name.toLowerCase();
    } else if (typeof posting.company === 'number' && companies[posting.company]) {
      companyName = companies[posting.company].toLowerCase();
    }
    
    return title.includes(term) || description.includes(term) || companyName.includes(term);
  });

  if (loading) return <p>Cargando ofertas...</p>;

  return (
    <div>
      <h2 className='titu'>Lista de Ofertas</h2>
      
      {/* Campo de búsqueda */}
      <div style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Buscar por título, descripción o compañía..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            width: '100%',
            padding: '10px',
            fontSize: '16px',
            border: '1px solid #ccc',
            borderRadius: '4px',
            boxSizing: 'border-box'
          }}
        />
      </div>
      
      {companyError && <p style={{ color: 'red' }}>{companyError}</p>}
      <p>Total de postings: {filteredPostings.length} de {postings.length}</p>  {/* Muestra el conteo filtrado */}
      <ul>
        {filteredPostings.map((posting) => {  // Usa filteredPostings en lugar de postings
          let companyName = 'Desconocida';
          let companyId = 'N/A';
          
          if (typeof posting.company === 'object' && posting.company?.company_name) {
            companyName = posting.company.company_name;
            companyId = posting.company.id;
          } else if (typeof posting.company === 'number' && companies[posting.company]) {
            companyName = companies[posting.company];
            companyId = posting.company;
          }
          
          const isExpanded = expandedPosting === posting.id;
          const applications = postingApplications[posting.id] || [];
          const isLoadingApps = loadingApplications[posting.id];

          return (
            <div key={posting.id || posting.title + posting.posted_at} style={{ border: '1px solid #ddd', marginBottom: '10px', padding: '10px', borderRadius: '4px' }}>
              {/* Título clickeable para expandir/colapsar */}
              <h3 
                style={{ cursor: 'pointer', color: 'blue', textDecoration: 'underline' }} 
                onClick={() => setExpandedPosting(isExpanded ? null : posting.id)}
              >
                {posting.title} {isExpanded ? '▼' : '▶'}
              </h3>
              
              {/* Detalles expandidos */}
              {isExpanded && (
                <div style={{ marginTop: '10px' }}>
                  <p>
                    Compañía: 
                    <span 
                      style={{ color: 'blue', cursor: 'pointer', textDecoration: 'underline' }} 
                      onClick={() => handleCompanyClick(companyId)}
                    >
                      {companyName}
                    </span>
                  </p>
                  <p>{posting.description}</p>
                  <p>Salario: {posting.salary}</p>
                  <p>Activo: {posting.in_force ? 'Sí' : 'No'}</p>
                  <p>Fecha de Publicación: {new Date(posting.posted_at).toLocaleDateString()}</p>
                  
                  {user && user.user_type === 'clerk' && (
                    <div style={{ marginTop: '10px' }}>
                      <button className='o' onClick={() => handleApplyClick(posting.id)}>
                        Aplicar a esta Oferta
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </ul>
      
      {/* Mensaje si no hay resultados */}
      {filteredPostings.length === 0 && searchTerm && (
        <p>No se encontraron ofertas que coincidan con "{searchTerm}".</p>
      )}
    </div>
  );
};
import { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../servicios/AuthContext';
import { api } from '../servicios/api';

export const CompanyProfile = () => {
  const { id } = useParams();
  const { token } = useContext(AuthContext);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const loadCompany = async () => {
      setLoading(true);
      try {
        const response = await api.get(`company/${id}/`, {
          headers: {
            Authorization: `Token ${token}`,
          },
          
        });
        setCompany(response.data);
        setError(null);
      } catch (err) {
        console.error('Error cargando compañía:', err);
        setError('No se pudo cargar el perfil de la compañía.');
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      loadCompany();
    }
  }, [id, token]);

  if (loading) return <p>Cargando perfil de la compañía...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!company) return <p>No se encontró la compañía.</p>;

  const imageUrl = company.avatar_e 
    ? company.avatar_e.replace('http://localhost:8000/', 'http://localhost:8000/api/')
    : null;

  // Depuración: Imprimir en consola para verificar la URL
  console.log('company.avatar_e:', company.avatar_e);
  console.log('imageUrl:', imageUrl);

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }} >
      <h1 className='titu'>Perfil de la Compañía</h1>
      <button className = 'o'onClick={() => navigate('/postings')} style={{ marginBottom: '20px' }}>
        Volver a Ofertas
      </button>
      <div style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '8px' }}>
        <h2>{company.company_name || company.name}</h2>
        <p><strong>Foto de perfil</strong></p>
        {imageUrl ? (
          <div>
            <img 
              src={imageUrl} 
              alt="Foto de perfil" 
              style={{ width: '150px', height: '150px', borderRadius: '50%', objectFit: 'cover', marginBottom: '10px' }} 
              onError={(e) => { 
                console.error('Error cargando imagen:', imageUrl); // Depuración en caso de error
                e.target.style.display = 'none'; 
                
              }} 
            />
     
          </div>
        ) : (
          <p>No disponible</p>
        )}
        <p><strong>Industria:</strong> {company.industry || 'No especificada'}</p>
        <p><strong>Descripción:</strong> {company.description || 'No disponible'}</p>
        <p><strong>Email:</strong> {company.email_e ? <a href={`mailto:${company.email_e}`}>{company.email_e}</a> : 'No disponible'}</p>
        <p><strong>Ubicación:</strong> {company.location || 'No especificada'}</p>
        <p><strong>Sitio Web:</strong> 
          {company.website ? (
            <a href={company.website} target="_blank" rel="noopener noreferrer">
              {company.website}
            </a>
          ) : 'No disponible'}
        </p>
      </div>
    </div>
  );
};
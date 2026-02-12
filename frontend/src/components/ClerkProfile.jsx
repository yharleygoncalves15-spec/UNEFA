import { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../servicios/AuthContext';
import { api } from '../servicios/api';

export const ClerkProfile = () => {
  const { id } = useParams();
  const { token } = useContext(AuthContext);
  const [clerk, setClerk] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const loadClerk = async () => {
      setLoading(true);
      try {
        const response = await api.get(`clerk/${id}/`, {
          headers: {
            Authorization: `Token ${token}`,
          },
        });
        setClerk(response.data);
        setError(null);
      } catch (err) {
        console.error('Error cargando profesional:', err);
        setError('No se pudo cargar el perfil del profesional');
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      loadClerk();
    }
  }, [id, token]);

  if (loading) return <p>Cargando perfil del profesional..</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!clerk) return <p>No se encontró el profesional.</p>;

  // Construir la URL completa de la imagen insertando "/api/" después de "localhost:8000/"
  const imageUrl = clerk.avatar_c 
    ? clerk.avatar_c.replace('http://localhost:8000/', 'http://localhost:8000/api/')
    : null;

  // Depuración: Imprimir en consola para verificar la URL
  console.log('clerk.avatar_c:', clerk.avatar_c);
  console.log('imageUrl:', imageUrl);

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      <h1 className='titu'>Perfil del profesional</h1>
      <button className='o' onClick={() => navigate('/postings/list/application')} style={{ marginBottom: '20px' }}>
        Volver a Ofertas
      </button>
      <div style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '8px' }}>
        <p><strong>Foto de perfil:</strong></p>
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
        <p><strong>Nombre:</strong> {clerk.name || 'No especificada'}</p>
        <p><strong>Apellido:</strong> {clerk.last_name || 'No disponible'}</p>
        <p><strong>Email:</strong> {clerk.email_c ? <a href={`mailto:${clerk.email_c}`}>{clerk.email_c}</a> : 'No disponible'}</p>
        <p><strong>Educacion:</strong> {clerk.educacion || 'No especificada'}</p>
        <p><strong>Habilidades:</strong> {clerk.habilidades || 'No disponible'}</p>
        <p><strong>Experiencia:</strong> {clerk.experiencia || 'No disponible'}</p>
      </div>
    </div>
  );
};
import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../servicios/AuthContext';
import { api } from '../servicios/api';
import toast from 'react-hot-toast';
import { PostingItem } from './PostingItem';  // Importa el componente separado

export const CompanyPostingsList = () => {
  const { user, company, token } = useContext(AuthContext);
  const [postings, setPostings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [includeInactive, setIncludeInactive] = useState(true)

  // Verificación de permisos
  if (!user || user.user_type !== 'company') {
    return <p>No tienes permisos para acceder a esta lista. Solo usuarios de tipo 'Compañía' pueden ver sus ofertas de trabajo.</p>;
  }

  // useEffect para cargar los postings de la compañía
  useEffect(() => {
    if (company?.id) {
      api.get('postings/', {
        params: { company: company.id, include_inactive: includeInactive },
        headers: { Authorization: `Token ${token}` }
      })
        .then(response => {
        console.log('Respuesta:', response.data);
        console.log('Incluye inactivas:', includeInactive);
        setPostings(response.data);
        })
        .catch(error => {
          console.error('Error al cargar postings:', error);
          toast.error('Error al cargar las ofertas de trabajo.');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [company, token, includeInactive]);

  if (loading) return <p>Cargando ofertas de trabajo...</p>;

  if (postings.length === 0) {
    return <p>No hay ofertas de trabajo publicadas para esta compañía.</p>;
  }

  // Función para actualizar un posting en el estado local
  const updatePosting = (updatedPosting) => {
    setPostings(postings.map(p => p.id === updatedPosting.id ? updatedPosting : p));
  };

  // Función para eliminar un posting del estado local
  const deletePosting = (id) => {
    setPostings(postings.filter(p => p.id !== id));
  };

  // Manejador para el cambio en el select
  const handleFilterChange = (event) => {
    const value = event.target.value;
    setIncludeInactive(value === 'all');  // 'active' -> false, 'all' -> true
  };
  

  return (
    <div className='form'>
      <h2 className='titu'>Ofertas de Trabajo de {company?.company_name || 'Tu Compañía'}</h2>
      
      {/* Lista desplegable para filtrar */}
      <label htmlFor="posting-filter">Filtrar publicaciones: </label>
      <select id="posting-filter" value={includeInactive ? 'all' : 'active'} onChange={handleFilterChange}>
        <option value="active">Solo activas</option>
        <option value="all">Todas</option>
      </select>
      
      <ul>
        {postings.map(posting => (
          <PostingItem
            key={posting.id}
            posting={posting}
            onUpdate={updatePosting}
            onDelete={deletePosting}
          />
        ))}
      </ul>
      <Link className='o' to="/postings/new">Crear Nueva Oferta</Link>
    </div>
  );
};
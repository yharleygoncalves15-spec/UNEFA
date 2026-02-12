import { useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../servicios/AuthContext';
import { api } from '../servicios/api';
import toast from 'react-hot-toast';
import { useForm, Controller } from 'react-hook-form';
import { useDropzone } from 'react-dropzone';
import { Create, Jobs, Aplicar, Listpubli, Aplicat} from './Navegations';

// Componente personalizado para Dropzone con react-hook-form
const DropzoneField = ({ name, control, accept, placeholder, required, isImage = true }) => (
  <Controller
    name={name}
    control={control}
    rules={{ required }}
    render={({ field: { onChange, value } }) => {
      const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop: (acceptedFiles) => onChange(acceptedFiles[0]),
        accept,
        multiple: false,
        maxSize: 5 * 1024 * 1024,  // 5MB
      });
      return (
        <div {...getRootProps()} style={{ border: '2px dashed #ccc', padding: '20px', textAlign: 'center', marginBottom: '10px' }}>
          <input {...getInputProps()} />
          {isDragActive ? <p>Suelta el archivo aquí...</p> : <p>{placeholder}</p>}
          {value ? (
            value instanceof File ? (
              //  muestra preview
              isImage ? <img src={URL.createObjectURL(value)} alt="Preview" style={{ width: '100px', height: '100px', borderRadius: '50%' }} /> : <p>Archivo seleccionado: {value.name}</p>
            ) : (
              // Valor existente (string URL): muestra imagen existente
              isImage ? <img src={value} alt="Imagen actual" style={{ width: '100px', height: '100px', borderRadius: '50%' }} /> : <a href={value} target="_blank" rel="noopener noreferrer">Ver archivo actual</a>
            )
          ) : null}
        </div>
      );
    }}
  />
);

const Dashboard = () => {
  const { user, company, logout, token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  // Configura react-hook-form con validación
  const { register, handleSubmit, reset, control, formState: { errors, isSubmitting } } = useForm({
    defaultValues: userData || {}
  });

  // Define fetchUserData con useCallback en el nivel superior
  const fetchUserData = useCallback(async () => {
    if (!token || !user) {
      navigate('/home');
      setLoading(false);
      return;
    }
    try {
      const endpoint = user.user_type === 'clerk' ? `clerk/?user_id=${user.id}` : `company/?user_id=${user.id}`;
      const response = await api.get(endpoint, {
        headers: { Authorization: `Token ${token}` }
      });

      let data = response.data;
      
      // Convierte URLs relativas a absolutas para archivos
      if (data.avatar_c && !data.avatar_c.startsWith('http')) {
        data.avatar_c = `http://localhost:8000/api${data.avatar_c}`;
      }
      if (data.avatar_e && !data.avatar_e.startsWith('http')) {
        data.avatar_e = `http://localhost:8000/api${data.avatar_e}`;
      }
      if (data.cv && !data.cv.startsWith('http')) {
        data.cv = `http://localhost:8000/api${data.cv}`;
      }

      setUserData(data);
      reset(data);
    } catch (error) {
      toast.error('Error al cargar datos del usuario. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  }, [token, user, reset, navigate]);

  // useEffect para llamar fetchUserData
  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  const handleLogout = useCallback(() => {
    logout();
    navigate('/home');
  }, [logout, navigate]);

  const handleSave = useCallback(async (data) => {
    if (!window.confirm('¿Estás seguro de guardar los cambios?')) return;

    try {
      const endpoint = user.user_type === 'clerk' ? `clerk/?user_id=${user.id}` : `company/?user_id=${user.id}`;
      const formData = new FormData();

      Object.keys(data).forEach(key => {
        if (key === 'id') return;
        if (!(data[key] instanceof File) && data[key] !== null && data[key] !== undefined && typeof data[key] === 'string' && !data[key].startsWith('http') && !data[key].startsWith('/')) {
          formData.append(key, data[key]);
        }
      });

      // Agrega archivos desde DropzoneField
      if (user.user_type === 'clerk') {
        if (data.avatar_c instanceof File) formData.append('avatar_c', data.avatar_c);
        if (data.cv instanceof File) formData.append('cv', data.cv);
      } else {
        if (data.avatar_e instanceof File) formData.append('avatar_e', data.avatar_e);
      }

      if (Array.from(formData.entries()).length === 0) {
        toast.info('No hay cambios para guardar.');
        return;
      }

      const response = await api.put(endpoint, formData, {
        headers: { 
          Authorization: `Token ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      // Convierte URLs relativas en la respuesta a absolutas
      let updatedData = response.data;
      if (updatedData.avatar_c && !updatedData.avatar_c.startsWith('http')) {
        updatedData.avatar_c = `http://localhost:8000/api${updatedData.avatar_c}`;
      }
      if (updatedData.avatar_e && !updatedData.avatar_e.startsWith('http')) {
        updatedData.avatar_e = `http://localhost:8000/api${updatedData.avatar_e}`;
      }
      if (updatedData.cv && !updatedData.cv.startsWith('http')) {
        updatedData.cv = `http://localhost:8000/api${updatedData.cv}`;
      }

      setUserData(updatedData);
      setEditing(false);
      toast.success('Datos actualizados exitosamente.');
    } catch (error) {
      const serverErrors = error.response?.data;
      if (serverErrors) {
        Object.keys(serverErrors).forEach(key => {
          toast.error(`${key}: ${serverErrors[key]}`);
        });
      } else {
        toast.error('Error al guardar los datos. Inténtalo de nuevo.');
      }
    }
  }, [user, token]);

  const handleCancel = useCallback(() => {
    if (window.confirm('¿Cancelar cambios? Se perderán los datos no guardados.')) {
      reset(userData);
      setEditing(false);
    }
  }, [reset, userData]);

  if (loading) return <p className="loading">Cargando datos...</p>;

  return (
    <div>
      <h1 className='titu'>¡Bienvenido al Dashboard!</h1>
      {user ? (
        <div>
          <p className='tec'>Bienvenido, <strong>{user.username}</strong> Has iniciado sesión exitosamente.</p>
          <p className='tec'>Usuario: {user.name || user.username}</p>
          {company && <p>{company.name}</p>}
          <p className='tec'>Tipo de usuario: {user.user_type === 'clerk' ? 'Profesional' : 'Compañía'}</p>
          
          {userData ? (
            <div className='form'>
              {!editing ? (
                <>
                  {user.user_type === 'clerk' && (
                    <div className='q'>
                      {userData.avatar_c && (
                        <p style={{padding: '10px 0', }}><img src={userData.avatar_c} alt="Avatar del profesional" style={{ width: '100px', height: '100px', borderRadius: '60px', justifyContent:'center' }} /></p>
                      )}
                      {userData.name && <p style={{padding: '10px 0' }}>Nombre: {userData.name}</p>}
                      {userData.last_name && <p style={{padding: '10px 0'}}>Apellido: {userData.last_name}</p>}
                      {userData.educacion && <p style={{padding: '10px 0'}}>Educación: {userData.educacion}</p>}
                      {userData.experiencia && <p style={{padding: '10px 0'}}>Experiencia: {userData.experiencia}</p>}
                      {userData.habilidades && <p style={{padding: '10px 0'}}>Habilidades: {userData.habilidades}</p>}
                      {userData.email_c && <p style={{padding: '10px 0'}}>Email: {userData.email_c}</p>}
                      {userData.cv && (
                        <p style={{padding: '10px 0'}}>
                          Curriculum: <a href={userData.cv} target="_blank" rel="noopener noreferrer">Ver Curriculum</a>
                        </p>
                      )}
                      <button><Jobs /> </button> <button> <Aplicar /></button>
                    </div>
                  )}
                  
                  {user.user_type === 'company' && (
                    <div className='q'>
                      {userData.avatar_e && (
                        <p style={{padding: '10px 0'}}><img src={userData.avatar_e} alt="Avatar de la compañía" style={{ width: '100px', height: '100px', borderRadius: '50%' }} /></p>
                      )}
                      {userData.company_name && <p style={{padding: '10px 0'}}>Nombre de la compañía: {userData.company_name}</p>}
                      {userData.industry && <p style={{padding: '10px 0'}}>Industria: {userData.industry}</p>}
                      {userData.description && <p style={{padding: '10px 0'}}>Descripción: {userData.description}</p>}
                      {userData.location && <p style={{padding: '10px 0'}}>Ubicación: {userData.location}</p>}
                      {userData.website && <p style={{padding: '10px 0'}}>Sitio web: {userData.website}</p>}
                      {userData.email_e && <p style={{padding: '10px 0'}}>Email: {userData.email_e}</p>}
                      <button><Create /></button> <button> <Listpubli /></button>
                      <button><Aplicat /></button>
                    </div>
                  )}
                  
                  <button 
                    onClick={() => setEditing(true)} 
                    style={{ marginTop: '20px', padding: '10px 20px', cursor: 'pointer' }}
                  >
                    Editar Datos
                  </button>
                </>
              ) : (
                <form onSubmit={handleSubmit(handleSave)}>
                  {user.user_type === 'clerk' && (
                    <>
                      <label>Perfil: 
                        <DropzoneField 
                          name="avatar_c" 
                          control={control} 
                          accept={{ 'image/jpeg': [], 'image/png': [] }} 
                          placeholder="Arrastra y suelta una imagen de perfil aquí, o haz clic para seleccionar" 
                          required={false}
                          isImage={true}
                        />
                      </label><br />
                      <label>Nombre: <input type="text" {...register('name', { required: 'Nombre requerido' })} />
                        {errors.name && <span style={{color: 'red'}}>{errors.name.message}</span>}
                      </label><br />
                      <label>Apellido: <input type="text" {...register('last_name')} />
                      </label><br />
                      <label>Educación: <textarea {...register('educacion')} />
                      </label><br />
                      <label>Experiencia: <textarea {...register('experiencia')} />
                      </label><br />
                      <label>Habilidades: <textarea {...register('habilidades')} />
                      </label><br />
                      <label>Curriculum: 
                        <DropzoneField 
                          name="cv" 
                          control={control} 
                          accept={{ 'application/pdf': [] }} 
                          placeholder="Arrastra y suelta tu CV aquí, o haz clic para seleccionar" 
                          required={false}
                          isImage={false}
                        />
                      </label><br />
                      <label>Email: <input type="email" {...register('email_c', { required: 'Email requerido' })} />
                        {errors.email_c && <span style={{color: 'red'}}>{errors.email_c.message}</span>}
                      </label><br />
                    </>
                  )}
                
                  {user.user_type === 'company' && (
                    <>
                      <label>Perfil: 
                        <DropzoneField 
                          name="avatar_e" 
                          control={control} 
                          accept={{ 'image/jpeg': [], 'image/png': [] }} 
                          placeholder="Arrastra y suelta una imagen de perfil aquí, o haz clic para seleccionar" 
                          required={false}
                          isImage={true}
                        />
                      </label><br />
                      <label>Nombre de la compañía: <input type="text" {...register('company_name', { required: 'Nombre requerido' })} />
                        {errors.company_name && <span style={{color: 'red'}}>{errors.company_name.message}</span>}
                      </label><br />
                      <label>Industria: <input type="text" {...register('industry')} />
                      </label><br />
                      <label>Descripción: <textarea {...register('description')} />
                      </label><br />
                      <label>Ubicación: <input type="text" {...register('location')} />
                      </label><br />
                      <label>Sitio web: <input type="url" {...register('website')} />
                      </label><br />
                      <label>Email: <input type="email" {...register('email_e', { required: 'Email requerido' })} />
                        {errors.email_e && <span style={{color: 'red'}}>{errors.email_e.message}</span>}
                      </label><br />
                    </>
                  )}
                  
                  <button type="submit" disabled={isSubmitting} style={{ marginTop: '10px', padding: '10px 20px', cursor: 'pointer' }}>Guardar</button>
                  <button type="button" onClick={handleCancel} style={{ marginLeft: '10px', padding: '10px 20px', cursor: 'pointer' }}>Cancelar</button>
                </form>
              )}
            </div>
          ) : (
            <p>No se encontraron datos adicionales del usuario.</p>
          )}
          
          
        </div>
      ) : (
        <p>No se pudo cargar el usuario.</p>
      )}
    </div>
  );
};

export default Dashboard;
import { useContext, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';
import { AuthContext } from '../servicios/AuthContext';
import { api } from '../servicios/api';

export function ApplicationForm() {
  const { user, clerk, token } = useContext(AuthContext);
  const { id } = useParams();
  const navigate = useNavigate();
  const [posting, setPosting] = useState(null);
  const [loadingPosting, setLoadingPosting] = useState(true);
  const [errorPosting, setErrorPosting] = useState(null);

  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      name: '',
      last_name: '',
      email: '',
      message: '',
      cv: null,
    },
  });

  const watchedCv = watch('cv');

  if (!user) return <p>Cargando datos del usuario...</p>;
  if (user.user_type !== 'clerk') {
    navigate('/home');
    return <p style={{ color: 'red' }}>Solo los usuarios de tipo 'clerk' pueden aplicar a trabajos.</p>;
  }

  // Pre-llenar campos con datos del clerk
  useEffect(() => {
    if (user && clerk) {
      setValue('name', clerk.name || '');
      setValue('last_name', clerk.last_name || '');
      setValue('email', clerk.email_c || user.email || '');
    }
  }, [user, clerk, setValue]);

  // Cargar posting (sin cambios)
  useEffect(() => {
    const loadPosting = async () => {
      if (!id) {
        setErrorPosting('ID de publicación no proporcionado.');
        setLoadingPosting(false);
        return;
      }
      try {
        const response = await api.get(`postings/${id}/`, {
          headers: { Authorization: `Token ${token}` },
        });
        setPosting(response.data);
      } catch (error) {
        setErrorPosting('Error al cargar los detalles de la publicación.');
        toast.error('Error al cargar los detalles de la publicación.');
      } finally {
        setLoadingPosting(false);
      }
    };
    loadPosting();
  }, [id, token]);

  // Construir URL del CV del perfil
  const clerkCvUrl = clerk?.cv 
    ? (clerk.cv.startsWith('http') ? clerk.cv : `http://localhost:8000/api${clerk.cv.startsWith('/') ? '' : '/'}${clerk.cv}`)
    : null;

  // Dropzone para CV
  const cvDropzone = useDropzone({
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    onDrop: (acceptedFiles) => {
      setValue('cv', acceptedFiles[0]);
      toast.success('CV cargado exitosamente!');
    },
  });

  const onSubmit = async (data) => {
    const hasClerkCv = clerkCvUrl;
    const hasUploadedCv = data.cv && typeof data.cv === 'object';

    // Validación: CV obligatorio (del perfil o subido)
    if (!hasClerkCv && !hasUploadedCv) {
      toast.error('El CV es obligatorio. Debes tener uno en tu perfil o subir uno.');
      return;
    }

    const formData = new FormData();
    formData.append('posting', id);
    formData.append('cover_letter', data.message || '');
    
    // Enviar CV subido (si hay)
    if (hasUploadedCv) {
      formData.append('cv', data.cv);
    }
    // Si no se sube, el backend usará el del perfil automáticamente

    try {
      await api.post('applications/create', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Aplicación enviada exitosamente!');
      navigate('/postings');
    } catch (error) {
      console.error('Error enviando aplicación:', error);
      if (error.response && error.response.data) {
        toast.error(error.response.data.detail || 'Error al enviar la aplicación.');
      } else {
        toast.error('Error al enviar la aplicación.');
      }
    }
  };

  if (loadingPosting) return <p>Cargando detalles de la publicación...</p>;
  if (errorPosting) return <p style={{ color: 'red' }}>{errorPosting}</p>;

  const hasClerkCv = clerkCvUrl;

  return (
  <div className='fondo'>
    <form className='form' onSubmit={handleSubmit(onSubmit)} style={{ maxWidth: '600px', margin: 'auto' }}>
      <h2 className='titu'>Aplicar a {posting?.title || 'la Publicación'}</h2>

      <p><strong>ID de Publicación:</strong> {id}</p>
      <p><strong>Nombre de Publicación:</strong> {posting?.title || 'No disponible'}</p>

      {/* Campos del formulario */}
      <label>Nombre:</label>
      <input type="text" {...register('name', { required: 'El nombre es obligatorio' })} />
      {errors.name && <p style={{ color: 'red' }}>{errors.name.message}</p>}

      <label>Apellido:</label>
      <input type="text" {...register('last_name', { required: 'El apellido es obligatorio' })} />
      {errors.last_name && <p style={{ color: 'red' }}>{errors.last_name.message}</p>}

      <label>Email:</label>
      <input type="email" {...register('email', { required: 'El email es obligatorio', pattern: { value: /^\S+@\S+$/i, message: 'Email inválido' } })} />
      {errors.email && <p style={{ color: 'red' }}>{errors.email.message}</p>}

      <label>Mensaje (opcional):</label>
      <textarea {...register('message')} placeholder="Carta de presentación" />

      <label>Currículum (CV):</label>
      {hasClerkCv ? (
        <p>Se usará el CV de tu perfil por defecto: <a href={clerkCvUrl} target="_blank" rel="noopener noreferrer">Ver CV</a>. Puedes subir uno diferente abajo (opcional).</p>
      ) : (
        <p>No tienes CV en tu perfil. Debes subir uno abajo (obligatorio).</p>
      )}
      
      <div {...cvDropzone.getRootProps()} style={{ border: '2px dashed #ccc', padding: '20px', textAlign: 'center' }}>
        <input {...cvDropzone.getInputProps()} />
        <p>Arrastra y suelta tu CV aquí, o haz clic para seleccionar (.pdf). {hasClerkCv ? 'Opcional.' : 'Obligatorio.'}</p>
        {cvDropzone.acceptedFiles.length > 0 && <p>Archivo subido: {cvDropzone.acceptedFiles[0].name}</p>}
        {watchedCv && typeof watchedCv === 'object' && <p>Archivo seleccionado: {watchedCv.name}</p>}
      </div>

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Enviando...' : 'Enviar Aplicación'}
      </button>
    </form>
  </div>
  );
}
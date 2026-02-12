import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../servicios/AuthContext';
import { useForm } from 'react-hook-form';
import { api } from '../servicios/api';
import toast from 'react-hot-toast';
import { useDropzone } from 'react-dropzone';  // Importar useDropzone

export const PostingForm = () => {
  const { user, company, token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loadingCompany, setLoadingCompany] = useState(true);
  const [isBulkUpload, setIsBulkUpload] = useState(false);  // Estado para alternar entre individual y masivo
  const [uploading, setUploading] = useState(false);  // Estado para loading durante subida
  const [selectedFile, setSelectedFile] = useState(null);  // Estado para el archivo seleccionado en bulk upload

  // Hook para manejar el formulario (solo para creación individual)
  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  // Configuración de Dropzone para archivos Excel
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx']
    },
    multiple: false,  // Solo un archivo a la vez
    onDrop: (acceptedFiles) => {
      setSelectedFile(acceptedFiles[0]);  // Guardar el archivo seleccionado
    }
  });

  useEffect(() => {
    if (user?.user_type === 'company' && !company) {
      api.get(`companies/?user=${user.id}`, { headers: { Authorization: `Token ${token}` } })
        .then(response => {
          // Asume que tienes un setter en AuthContext, e.g., setCompany(response.data[0])
        })
        .finally(() => setLoadingCompany(false));
    } else {
      setLoadingCompany(false);
    }
  }, [user, company, token]);

  if (!user || user.user_type !== 'company') {
    return <p>No tienes permisos para acceder a este formulario. Solo usuarios de tipo 'Compañía' pueden gestionar ofertas de trabajo.</p>;
  }

  if (loadingCompany) return <p>Cargando datos de la compañía...</p>;

  // Función para manejar submit individual
  const onSubmitIndividual = (data) => {
    const payload = {
      ...data,
      company: company?.id || user.id,
    };
    console.log('Payload enviado:', payload);

    api.post('postings/', payload, {
      headers: { Authorization: `Token ${token}` }
    })
      .then(() => {
        toast.success('Oferta de trabajo creada exitosamente!');
        reset();  // Limpiar formulario
        navigate('/postings/list');
      })
      .catch(error => {
        console.error('Error en submit:', error.response?.data);
        if (error.response?.status === 403) {
          toast.error('No tienes permisos para realizar esta acción.');
        } else {
          toast.error(`Error al crear la oferta: ${error.message}`);
        }
      });
  };

  // Función para manejar subida masiva
  const onSubmitBulk = async (event) => {
    event.preventDefault();
    if (!selectedFile) {
      toast.error('Selecciona un archivo Excel.');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('excel_file', selectedFile);

    try {
      const response = await api.post('bulk/upload/', formData, {
        headers: {
          Authorization: `Token ${token}`,
          'Content-Type': 'multipart/form-data',  // Importante para archivos
        },
      });
      toast.success(`Postings creados exitosamente: ${response.data.created_count} creados.`);
      if (response.data.errors && response.data.errors.length > 0) {
        toast.error(`Errores en algunas filas: ${response.data.errors.join(', ')}`);
      }
      navigate('/postings');
    } catch (error) {
      console.error('Error en bulk upload:', error.response?.data);
      toast.error(`Error al subir Excel: ${error.response?.data?.error || error.message}`);
    } finally {
      setUploading(false);
      setSelectedFile(null);  // Limpiar el archivo después de la subida
    }
  };

  return (
    <div className='form'>
      <h2 className='titu'>Crear Ofertas de Trabajo</h2>
      
      {/* Select para elegir modo */}
      <div>
        <label>Modo de creación:</label>
        <select
          value={isBulkUpload ? 'bulk' : 'individual'}
          onChange={(e) => setIsBulkUpload(e.target.value === 'bulk')}
        >
          <option value="individual">Creación Individual</option>
          <option value="bulk">Subida Masiva</option>
        </select>
      </div>

      {isBulkUpload ? (
        // Formulario para subida masiva
        <form onSubmit={onSubmitBulk}>
          <div>
            <label>Selecciona archivo Excel (.xlsx):</label>
            <div
              {...getRootProps()}
              style={{
                border: '2px dashed #cccccc',
                borderRadius: '4px',
                padding: '20px',
                textAlign: 'center',
                cursor: 'pointer',
                backgroundColor: isDragActive ? '#f0f0f0' : '#ffffff'
              }}
            >
              <input {...getInputProps()} />
              {isDragActive ? (
                <p>Suelta el archivo aquí...</p>
              ) : (
                <p>Arrastra y suelta un archivo Excel aquí, o haz clic para seleccionar</p>
              )}
            </div>
            {selectedFile && <p>Archivo seleccionado: {selectedFile.name}</p>}
            <p style={{ fontSize: 'small', color: 'gray' }}>
              El Excel debe tener columnas con : Title, Description, Salary, In Force (Activo).
            </p>
          </div>
          <button type="submit" disabled={uploading}>
            {uploading ? 'Subiendo...' : 'Subir y Crear Postings'}
          </button>
        </form>
      ) : (
        // Formulario para creación individual (como antes)
        <form onSubmit={handleSubmit(onSubmitIndividual)}>
          <div>
            <label>Empresa:</label>
            {company?.id ? (
              <Link to={`/company/${company.id}`} style={{ textDecoration: 'none', color: 'blue' }}>
                {company.company_name || 'Ver Perfil'}
              </Link>
            ) : (
              <span>No asignada (contacta soporte)</span>
            )}
          </div>
          
          <div>
            <label>Title</label>
            <input
              type="text"
              {...register('title', { required: 'El titulo es requerido' })}
            />
            {errors.title && <p>{errors.title.message}</p>}
          </div>
          
          <div>
            <label>Description</label>
            <textarea
              {...register('description', { required: 'Description is required' })}
            />
            {errors.description && <p>{errors.description.message}</p>}
          </div>
          
          <div>
            <label>Salary</label>
            <input 
              type="number" 
              step="0.01"
              {...register('salary', { required: 'El salario es requerido', min: { value: 0, message: 'El salario debe ser positivo' } })}
            />
            {errors.salary && <p>{errors.salary.message}</p>}
          </div>
          
          <div>
            <label>In Force (Activo)</label>
            <input
              type="checkbox"
              {...register('in_force')}
            />
          </div>
          
          <button type="submit">Create Posting</button>
        </form>
      )}
    </div>
  );
};
import { useContext, useState } from 'react';
import { AuthContext } from '../servicios/AuthContext';
import { api } from '../servicios/api';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

export const PostingItem = ({ posting, onUpdate, onDelete }) => {
  const { company, token } = useContext(AuthContext);
  const [isEditing, setIsEditing] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    defaultValues: posting,
  });

  // Función para guardar la edición
  const handleSave = (data) => {
    console.log('Posting ID en handleSave:', posting.id);  // Depuración: Verifica si id existe
    if (!posting.id) {
      toast.error('ID de oferta no válido.');
      return;
    }
    const payload = {
      ...data,
      company: company?.id || user.id,  // Asegura que la compañía se mantenga
    };

    api.put(`postings/${posting.id}/`, payload, {
      headers: { Authorization: `Token ${token}` }
    })
      .then(() => {
        onUpdate({ ...posting, ...data });  // Actualiza el estado local
        setIsEditing(false);
        toast.success('Oferta actualizada exitosamente!');
      })
      .catch(error => {
        console.error('Error en update:', error);
        toast.error('Error al actualizar la oferta: ' + error.message);
      });
  };

  // Función para cancelar la edición
  const handleCancel = () => {
    reset();  // Resetea el formulario
    setIsEditing(false);
  };

  // Función para eliminar
  const handleDelete = () => {
    console.log('Posting ID:', posting.id);  // Depuración
    if (!posting.id) {
      toast.error('ID de oferta no válido.');
      return;
    }
    if (window.confirm('¿Estás seguro de que quieres eliminar esta oferta?')) {
      api.delete(`postings/${posting.id}/`, {
        headers: { Authorization: `Token ${token}` }
      })
        .then(() => {
          onDelete(posting.id);  // Elimina del estado local
          toast.success('Oferta eliminada exitosamente!');
        })
        .catch(error => {
          toast.error('Error al eliminar la oferta: ' + error.message);
        });
    }
  };

  // Estilos condicionales basados en in_force
  const itemStyle = {
    marginBottom: '20px',
    border: '1px solid #ccc',
    padding: '10px',
    opacity: posting.in_force ? 1 : 0.5,  // Reduce opacidad si no está activa
    backgroundColor: posting.in_force ? 'white' : '#f0f0f0',  // Fondo gris si inactiva
  };

  return (
    <li style={itemStyle}>
      {isEditing ? (
        // Modo edición inline
        <form onSubmit={handleSubmit(handleSave)}>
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
          <button type="submit">Guardar</button>
          <button type="button" onClick={handleCancel} style={{ marginLeft: '10px' }}>Cancelar</button>
        </form>
      ) : (
        // Modo vista
        <>
          <h3>
            {posting.title} {!posting.in_force && <span style={{ color: 'red', fontSize: '0.8em' }}>(Inactiva)</span>}
          </h3>
          <p><strong>Descripción:</strong> {posting.description}</p>
          <p><strong>Salario:</strong> ${posting.salary}</p>
          <p><strong>Activo:</strong> {posting.in_force ? 'Sí' : 'No'}</p>
          <p><strong>Publicado el:</strong> {new Date(posting.posted_at).toLocaleString()}</p>
          <button onClick={() => setIsEditing(true)} style={{ marginRight: '10px' }}>Editar</button>
          <button 
            onClick={handleDelete}
            style={{ backgroundColor: 'red', color: 'white' }}
          >
            Eliminar
          </button>
        </>
      )}
    </li>
  );
};
import { useContext } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast'; 
import { api } from '../servicios/api';
import { AuthContext } from '../servicios/AuthContext';

export const LoginForm = () => {
  const { login } = useContext(AuthContext);
  const { register, handleSubmit, formState: { errors } } = useForm();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    try {
      const response = await api.post('login/', data);
      login(response.data.token, { 
        id: response.data.user_id, 
        username: response.data.username, 
        user_type: response.data.user_type 
      });
      toast.success('Login exitoso!');  // Toast de éxito
      navigate('/dashboard');
    } catch (error) {
      console.error(error);
      toast.error('Credenciales inválidas');  // Toast de error
    }
  };


  return (
    <div className='contenedor'>
    <form onSubmit={handleSubmit(onSubmit)} className='form'>
      <div>
        <h1 className='titu'>Login</h1>
      </div>
      <div>
        <input {...register('username', { required: 'El username es obligatorio' })} 
          placeholder="Username" 
        />
        {errors.username && <p>{errors.username.message}</p>}
      </div>
      <div>
        <input type="password" {...register('password', { required: 'La contraseña es obligatoria' })} 
          placeholder="Password" 
        />
        {errors.password && <p>{errors.password.message}</p>}
      </div>
      <button type="submit">Iniciar Sesión</button>
    </form>
    </div>
  );
};
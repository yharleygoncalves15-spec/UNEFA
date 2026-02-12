import { useContext, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDropzone } from 'react-dropzone';
import { api } from '../servicios/api';
import { AuthContext } from '../servicios/AuthContext';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';



export const RegisterForm = () => {
  const { login } = useContext(AuthContext);
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm();
  const userType = watch('user_type');
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  // Configuración para avatar de clerk (imágenes) - Usar objetos consistentes con Dashboard.jsx
  const clerkAvatarDropzone = useDropzone({
    accept: { 'image/jpeg': [], 'image/png': []},  // Cambiado a objetos sin arrays internos para consistencia
    maxFiles: 1,
    onDrop: (acceptedFiles, rejectedFiles) => {
      if (acceptedFiles.length > 0) {
        setValue('clerk_profile.avatar_c', acceptedFiles[0]);  // Cambiado a archivo único, no array
        toast.success('Foto de perfil cargada!');
      } else if (rejectedFiles.length > 0) {
        toast.error('Archivo rechazado. Solo imágenes JPG o PNG');
      }
    },
  });

  // Configuración para CV de clerk (documentos)
  const clerkCvDropzone = useDropzone({
    accept: { 'application/pdf': []},  // Cambiado a objetos
    maxFiles: 1,
    onDrop: (acceptedFiles, rejectedFiles) => {
      if (acceptedFiles.length > 0) {
        setValue('clerk_profile.cv', acceptedFiles[0]);  // Cambiado a archivo único
        toast.success('Currículum cargado!');
      } else if (rejectedFiles.length > 0) {
        toast.error('Archivo rechazado. Solo PDF');
      }
    },
  });

  // Configuración para avatar de company (imágenes)
  const companyAvatarDropzone = useDropzone({
    accept: { 'image/jpeg': [], 'image/png': [] },  // Cambiado a objetos
    maxFiles: 1,
    onDrop: (acceptedFiles, rejectedFiles) => {
      if (acceptedFiles.length > 0) {
        setValue('company_profile.avatar_e', acceptedFiles[0]);  // Cambiado a archivo único
        toast.success('Logo cargado!');
      } else if (rejectedFiles.length > 0) {
        toast.error('Archivo rechazado. Solo imágenes JPEG O PNG');
      }
    },
  });

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();
      formData.append('username', data.username);
      formData.append('password', data.password);
      formData.append('password2', data.password2);
      formData.append('user_type', data.user_type);

      if (data.user_type === 'clerk') {
        formData.append('clerk_profile.id', data.clerk_profile?.id || '');
        if (data.clerk_profile?.avatar_c) {
          formData.append('clerk_profile.avatar_c', data.clerk_profile.avatar_c);  // Ya es un archivo único
        }
        formData.append('clerk_profile.name', data.clerk_profile?.name || '');
        formData.append('clerk_profile.last_name', data.clerk_profile?.last_name || '');
        formData.append('clerk_profile.educacion', data.clerk_profile?.educacion || '');
        formData.append('clerk_profile.experiencia', data.clerk_profile?.experiencia || '');
        formData.append('clerk_profile.habilidades', data.clerk_profile?.habilidades || '');
        formData.append('clerk_profile.email_c', data.clerk_profile?.email_c || '');
        if (data.clerk_profile?.cv) {
          formData.append('clerk_profile.cv', data.clerk_profile.cv);  // Ya es un archivo único
        }
      }

      if (data.user_type === 'company') {
        formData.append('company_profile.id', data.company_profile?.id || '');
        if (data.company_profile?.avatar_e) {
          formData.append('company_profile.avatar_e', data.company_profile.avatar_e);  // Ya es un archivo único
        }
        formData.append('company_profile.company_name', data.company_profile?.company_name || '');
        formData.append('company_profile.industry', data.company_profile?.industry || '');
        formData.append('company_profile.description', data.company_profile?.description || '');
        formData.append('company_profile.location', data.company_profile?.location || '');
        formData.append('company_profile.website', data.company_profile?.website || '');
        formData.append('company_profile.email_e', data.company_profile?.email_e || '');
      }

      // Debug: Log FormData contents (remove after fixing)
      for (let [key, value] of formData.entries()) {
        console.log(`${key}:`, value);
      }

      const response = await api.post('register/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      login(response.data.token, response.data.user);
      toast.success('Registro exitoso!');
      navigate('/dashboard');
    } catch (error) {
      console.error('Full error:', error);
      if (error.response) {
        console.error('Status:', error.response.status);
        console.error('Data:', JSON.stringify(error.response.data, null, 2));
      } else {
        console.error('No response:', error.message);
      }
      toast.error('Error en registro');
    }
  };

  return (
    <>
  <div className='fondo'>
    
      <form onSubmit={handleSubmit(onSubmit)} className='form'>
        <div className='registro'>
          <h1 className='titu'>Registro</h1>
        <div>
          <input
            {...register('username', { required: 'El username es obligatorio' })}
            placeholder="Username"
          />
          {errors.username && <p>{errors.username.message}</p>}
        </div>
        <div>
          <input
            type={showPassword ? "text" : "password"}
            {...register('password', { required: 'La contraseña es obligatoria' })}
            placeholder="Password"
          />
          {errors.password && <p>{errors.password.message}</p>}
        </div>
        <div>
          <input
            type={showPassword ? "text" : "password"}
            {...register('password2', { required: 'Confirma tu contraseña', validate: value => value === watch('password') || 'Las contraseñas no coinciden' })}
            placeholder="Confirma la contraseña"
          />
          {errors.password2 && <p>{errors.password2.message}</p>}
        </div>
        <div>
          <button type="button" onClick={() => setShowPassword(!showPassword)}>
            {showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          </button>
        </div>
        
          <select {...register('user_type', { required: 'Selecciona un tipo de usuario' })}>
            <option value="">Selecciona...</option>
            <option value="clerk">Profesional</option>
            <option value="company">Compañía</option>
          </select>
          {errors.user_type && <p>{errors.user_type.message}</p>}
        </div>

        
        <div>
          {userType === 'clerk' && (
          <>
            <div>
              <label>Foto de Perfil:</label>
              <div {...clerkAvatarDropzone.getRootProps()} style={{ border: '2px dashed #ccc', padding: '20px', textAlign: 'center' }}>
                <input {...clerkAvatarDropzone.getInputProps()} />
                <p>Arrastra y suelta tu foto aquí, o haz clic para seleccionar (.png, .jpg, .jpeg )</p>
                {clerkAvatarDropzone.acceptedFiles.length > 0 && <p>Archivo: {clerkAvatarDropzone.acceptedFiles[0].name}</p>}
              </div>
            </div>
            <div>
              <input {...register('clerk_profile.name', { required: 'El nombre es obligatorio' })} placeholder="Nombre" />
              {errors.clerk_profile?.name && <p>{errors.clerk_profile.name.message}</p>}
            </div>
            <div>
              <input {...register('clerk_profile.last_name', { required: 'El apellido es obligatorio' })} placeholder="Apellido" />
              {errors.clerk_profile?.last_name && <p>{errors.clerk_profile.last_name.message}</p>}
            </div>
            <div>
              <textarea {...register('clerk_profile.educacion')} placeholder="Educación"></textarea>
            </div>
            <div>
              <textarea {...register('clerk_profile.experiencia')} placeholder="Experiencia"></textarea>
            </div>
            <div>
              <textarea {...register('clerk_profile.habilidades')} placeholder="Habilidades"></textarea>
            </div>
            <div>
              <input {...register('clerk_profile.email_c', { required: 'El correo es obligatorio' })} placeholder="Email" />
              {errors.clerk_profile?.email_c && <p>{errors.clerk_profile.email_c.message}</p>}
            </div>
            <div>
              <label>Currículum:</label>
              <div {...clerkCvDropzone.getRootProps()} style={{ border: '2px dashed #ccc', padding: '20px', textAlign: 'center' }}>
                <input {...clerkCvDropzone.getInputProps()} />
                <p>Arrastra y suelta tu CV aquí, o haz clic para seleccionar (.pdf)</p>
                {clerkCvDropzone.acceptedFiles.length > 0 && <p>Archivo: {clerkCvDropzone.acceptedFiles[0].name}</p>}
              </div>
        </div>
          </>
        )}

        {userType === 'company' && (
          <>
            <div>
              <label>Logo:</label>
              <div {...companyAvatarDropzone.getRootProps()} style={{ border: '2px dashed #ccc', padding: '20px', textAlign: 'center' }}>
                <input {...companyAvatarDropzone.getInputProps()} />
                <p>Arrastra y suelta tu logo aquí, o haz clic para seleccionar (.png, .jpg, .jpeg )</p>
                {companyAvatarDropzone.acceptedFiles.length > 0 && <p>Archivo: {companyAvatarDropzone.acceptedFiles[0].name}</p>}
              </div>
            </div>
            <div>
              <input {...register('company_profile.company_name', { required: 'El nombre de la compañía es obligatorio' })} placeholder="Nombre de la Compañía" />
              {errors.company_profile?.company_name && <p>{errors.company_profile.company_name.message}</p>}
            </div>
            <div>
              <input {...register('company_profile.industry')} placeholder="Industria" />
            </div>
            <div>
              <textarea {...register('company_profile.description')} placeholder="Descripción"></textarea>
            </div>
            <div>
              <input {...register('company_profile.location')} placeholder="Ubicación" />
            </div>
            <div>
              <input {...register('company_profile.website')} placeholder="Sitio Web" />
            </div>
            <div>
              <input {...register('company_profile.email_e', { required: 'El correo es obligatorio' })} placeholder="Email" />
              {errors.company_profile?.email_e && <p>{errors.company_profile.email_e.message}</p>}
            </div>
          </>
          
        )}
        <div className='Boton'>
          <button type="submit">Registrar</button>
        </div>
      </div>
       
      </form>
    </div>
  
    </>
  );
};
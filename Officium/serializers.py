from rest_framework import serializers
from .models import RegUser, Clerk, Company, Posting, Application


class ClerkSerializer(serializers.ModelSerializer):

    class Meta:
        model = Clerk
        fields = ['id','avatar_c', 'name', 'last_name', 'educacion', 'experiencia', 'habilidades', 'email_c', 'cv']

    def validate_avatar_c(self, value):
        if value:
            allowed_extensions = ['jpg', 'jpeg', 'png']
        if not any(value.name.lower().endswith(ext) for ext in allowed_extensions):
            raise serializers.ValidationError("Solo se permiten imágenes JPG, JPEG o PNG.")
        return value
    
    def validate_cv(self, value):
        if value:
            allowed_extensions = ['pdf']
        if not any(value.name.lower().endswith(ext) for ext in allowed_extensions):
            raise serializers.ValidationError("Solo se permiten archivo PDF")
        return value


class CompanySerializer(serializers.ModelSerializer):

    class Meta:
        model = Company
        fields = ['id','avatar_e', 'company_name', 'industry', 'description', 'location', 'website', 'email_e']

    def validate_avatar_c(self, value):
        if value:
            allowed_extensions = ['jpg', 'jpeg', 'png']
        if not any(value.name.lower().endswith(ext) for ext in allowed_extensions):
            raise serializers.ValidationError("Solo se permiten imágenes JPG, JPEG o PNG.")
        return value

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    password2 = serializers.CharField(write_only=True)
    clerk_profile = ClerkSerializer(required=False)
    company_profile = CompanySerializer(required=False)

    class Meta:
        model = RegUser
        fields = ['id', 'username', 'password', 'password2', 'user_type', 'clerk_profile', 'company_profile']

    def validate(self, data):
        if data.get('password') != data.get('password2'):
            raise serializers.ValidationError("Las contraseñas no coinciden")
        user_type = data.get('user_type')
        if user_type not in ['clerk', 'company']:
            raise serializers.ValidationError("user_type debe ser 'clerk' o 'company'")
        if user_type == 'clerk' and not data.get('clerk_profile'):
            raise serializers.ValidationError("Se requiere clerk_profile para tipo 'clerk'")
        if user_type == 'company' and not data.get('company_profile'):
            raise serializers.ValidationError("Se requiere company_profile para tipo 'company'")
        return data

    def create(self, validated_data):
        clerk_data = validated_data.pop('clerk_profile', None)
        company_data = validated_data.pop('company_profile', None)
        password = validated_data.pop('password')
        validated_data.pop('password2', None)
        
        user = RegUser.objects.create(**validated_data)
        user.set_password(password)
        user.save()  # Guarda el usuario PRIMERO
        
        if user.user_type == 'clerk' and clerk_data:
            Clerk.objects.create(user=user, **clerk_data)
        elif user.user_type == 'company' and company_data:
            Company.objects.create(user=user, **company_data)
        
        return user
    
class PostingSerializer(serializers.ModelSerializer):
    company = serializers.PrimaryKeyRelatedField(queryset=Company.objects.all())

    class Meta:
        model = Posting
        fields = [ 'id','company', 'title', 'description', 'salary', 'posted_at', 'in_force']
        read_only_fields = ['company', 'posted_at']

    def to_representation(self, instance):
        # Anida Company solo en respuestas (GET)
        data = super().to_representation(instance)
        data['company'] = CompanySerializer(instance.company).data
        return data


class ApplicationSerializer(serializers.ModelSerializer):
    posting = serializers.PrimaryKeyRelatedField(queryset=Posting.objects.all())  # Acepta ID en input
    cv = serializers.FileField(required=False)  # No obligatorio en input; validamos en validate

    class Meta:
        model = Application
        fields = ['id', 'posting', 'clerk', 'cover_letter', 'cv', 'status', 'applied_at']
        read_only_fields = ['applied_at', 'clerk']  # 'clerk' se asigna automáticamente
        extra_kwargs = {
            'cover_letter': {'required': False},
        }

    def to_representation(self, instance):
        # Anida detalles de posting y clerk solo en respuestas (GET)
        data = super().to_representation(instance)
        data['posting'] = PostingSerializer(instance.posting).data  # Asume que tienes PostingSerializer
        data['clerk'] = ClerkSerializer(instance.clerk).data  # Asume que tienes ClerkSerializer
        return data

    def validate_posting(self, value):
        # Valida que el posting esté activo
        if not value.in_force:
            raise serializers.ValidationError("No puedes aplicar a una publicación inactiva.")
        return value

    def validate(self, data):
        # Obtener el clerk del request
        request = self.context.get('request')
        if not request or not hasattr(request.user, 'clerk'):
            raise serializers.ValidationError("Usuario no autorizado o no es un clerk.")
        
        clerk = request.user.clerk
        uploaded_cv = data.get('cv')  # Puede ser None si no se sube
        posting = data.get('posting')
        
        # Validación OBLIGATORIA: Debe haber un CV (subido o del perfil)
        if not uploaded_cv and not clerk.cv:
            raise serializers.ValidationError("Debes subir un CV o tener uno en tu perfil para aplicar.")
        
        # Evita postulaciones duplicadas
        if Application.objects.filter(clerk=clerk, posting=posting).exists():
            raise serializers.ValidationError("Ya has aplicado a esta publicación.")
        
        return data

    def update(self, instance, validated_data):
        # Solo permite actualizar 'status' para empresas
        user = self.context['request'].user
        if user.user_type == 'company':
            instance.status = validated_data.get('status', instance.status)
            instance.save()
            return instance
        return super().update(instance, validated_data)
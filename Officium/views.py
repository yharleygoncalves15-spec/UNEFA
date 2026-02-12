from rest_framework import viewsets, permissions
from rest_framework.authtoken.models import Token
from rest_framework import status, generics, views
from rest_framework.response import Response
from .models import RegUser, Clerk, Company, Posting, Application
from .serializers import UserSerializer, ClerkSerializer, CompanySerializer, PostingSerializer, ApplicationSerializer
from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework.parsers import MultiPartParser, FormParser
from django.contrib.auth.models import Group  
from django.shortcuts import get_object_or_404
from django.db import IntegrityError 
from rest_framework.views import APIView
from django.http import HttpResponse
import openpyxl 
from openpyxl.styles import Font
from django.db import transaction



class RegisterView(generics.CreateAPIView):
    queryset = RegUser.objects.all()
    serializer_class = UserSerializer
    parser_classes = [MultiPartParser, FormParser]
    

    def create(self, request):
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            try:
                user = serializer.save()
                token, _ = Token.objects.get_or_create(user=user)
                
                # Asignar grupos
                try:
                    if user.user_type == 'clerk':
                        grupo = Group.objects.get(name='Clerks')
                        user.groups.add(grupo)
                    elif user.user_type == 'company':
                        grupo = Group.objects.get(name='Companies')
                        user.groups.add(grupo)
                except Group.DoesNotExist:
                    pass
                
                return Response({
                    'user': serializer.data,
                    'token': token.key
                }, status=status.HTTP_201_CREATED)
            except IntegrityError as e:
                return Response({'error': f'IntegrityError: {str(e)}'}, status=status.HTTP_400_BAD_REQUEST)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(ObtainAuthToken):


    def post(self, request):
        serializer = self.serializer_class(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        token, _ = Token.objects.get_or_create(user=user)  
        return Response({
            'token': token.key,
            'user_id': user.pk,
            'username': user.username,
            'user_type': user.user_type  # Útil para manejar roles en el frontend
        })

class ClerkDetailView(APIView): 
    permission_classes = [permissions.IsAuthenticated]  # Requiere token
    parser_classes = [MultiPartParser, FormParser]

    def get(self, request): #busca los datos
        user_id = request.query_params.get('user_id')
        if not user_id:
            return Response({"error": "La ID del usuario es requerida"}, status=status.HTTP_400_BAD_REQUEST)
        
        clerk = get_object_or_404(Clerk, user_id=user_id)
        serializer = ClerkSerializer(clerk) 
        return Response(serializer.data)
        
    def put(self, request): #Modifica
        user_id = request.query_params.get('user_id')
        if not user_id:
            return Response({"error": "La ID del usuario es requerida"}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            clerk = get_object_or_404(Clerk, user_id=user_id)
            print(f"Updating company: {clerk}")  # Log para verificar el objeto
            print(f"Request data: {request.data}")  # Log para ver los datos enviados
            serializer = ClerkSerializer(clerk, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                print("Update successful")  # Log de éxito
                return Response(serializer.data)
            else:
                print(f"Serializer errors: {serializer.errors}")  # Log de errores de validación
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            print(f"Error in PUT: {str(e)}")  # Log de excepciones
            return Response({"error": "Internal server error"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class CompanyDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]  # Requiere token
    parser_classes = [MultiPartParser, FormParser]

    def get(self, request): #Busca datos
        user_id = request.query_params.get('user_id')
        if not user_id:
            return Response({"error": "La ID del usuario es requerida"}, status=status.HTTP_400_BAD_REQUEST)
        
        company = get_object_or_404(Company, user_id=user_id)
        serializer = CompanySerializer(company)
        return Response(serializer.data)
    
    def put(self, request): #Modifica
        user_id = request.query_params.get('user_id')
        if not user_id:
            return Response({"error": "La ID del usuario es requerida"}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            company = get_object_or_404(Company, user_id=user_id)
            print(f"Updating company: {company}")  # Log para verificar el objeto
            print(f"Request data: {request.data}")  # Log para ver los datos enviados
            serializer = CompanySerializer(company, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                print("Update successful")  # Log de éxito
                return Response(serializer.data)
            else:
                print(f"Serializer errors: {serializer.errors}")  # Log de errores de validación
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            print(f"Error in PUT: {str(e)}")  # Log de excepciones
            return Response({"error": "Internal server error"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class PostingViewSet(viewsets.ModelViewSet): 
    queryset = Posting.objects.all()  #crea y modifica las publicaciones (ademas de ordenarlas en activas y inactivas)
    serializer_class = PostingSerializer
    permission_classes = [permissions.DjangoModelPermissions]  # Verifica permisos asignados en admin

    def get_queryset(self):
        user = self.request.user
        include_inactive = self.request.query_params.get('include_inactive', 'false').lower() == 'true'
        print(f"DEBUG: Usuario {user}, Tipo {user.user_type}, Compañía {getattr(user, 'company', None)}")
        print(f"DEBUG: include_inactive={include_inactive}, action={self.action}")
    
        if user.user_type == 'clerk' or user.is_staff or user.is_superuser:
            queryset = Posting.objects.all()
        elif hasattr(user, 'company'):
            queryset = Posting.objects.filter(company=user.company)
            if not include_inactive and self.action == 'list':
                queryset = queryset.filter(in_force=True)
                print("DEBUG: Aplicando filtro in_force=True")
        else:
            queryset = Posting.objects.none()
    
        print(f"DEBUG: Queryset final count: {queryset.count()}")
        return queryset

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)


class ApplicationCreateView(generics.CreateAPIView):
    queryset = Application.objects.all()
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated] 

    def perform_create(self, serializer):
        clerk = self.request.user.clerk
        # Si no se subió CV, usa el del perfil 
        cv_to_save = serializer.validated_data.get('cv') or clerk.cv
        serializer.save(clerk=clerk, cv=cv_to_save)

class UserProfileView(APIView): #perfil de usuario parte inicial 
    def get(self, request):
        user_id = request.query_params.get('id')
        if not user_id:
            return Response({'error': 'ID de usuario requerido'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            user = RegUser.objects.select_related('company', 'clerk').get(id=user_id)
            serializer = UserSerializer(user)
            return Response(serializer.data)
        except RegUser.DoesNotExist:
            return Response({'error': 'Usuario no encontrado'}, status=status.HTTP_404_NOT_FOUND)
        
class CompanyListView(generics.ListAPIView):
    queryset = Company.objects.all()
    serializer_class = CompanySerializer
    permission_classes = [] 


class CompanyPView(generics.RetrieveAPIView): #perfiles publicos
    queryset = Company.objects.all()
    serializer_class = CompanySerializer
    permission_classes = []  # Público,

class ClerkPView(generics.RetrieveAPIView): #perfiles publicos
    queryset = Clerk.objects.all()
    serializer_class = ClerkSerializer
    permission_classes = []

class ClerkViewSet(viewsets.ModelViewSet):
    queryset = Clerk.objects.all()
    serializer_class = ClerkSerializer

    def get_queryset(self):
        user_id = self.kwargs.get('')
        if user_id:
            return Clerk.objects.filter(user_id=user_id)  # Asume que Clerk tiene una FK a User
        return Clerk.objects.none()

class ApplicationListView(generics.ListAPIView):
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Filtra aplicaciones solo del clerk logueado
        return Application.objects.filter(clerk=self.request.user.clerk)
    
class ApplicationList(generics.ListAPIView):
    serializer_class = ApplicationSerializer

    def get_queryset(self):
        user = self.request.user
        if user.user_type == 'company':
            return Application.objects.filter(posting__company=user.company)
        return Application.objects.none()
    
class ApplicationDetail(generics.RetrieveUpdateAPIView):  # Soporta GET y PATCH
    queryset = Application.objects.all()
    serializer_class = ApplicationSerializer

    def get_queryset(self):
        user = self.request.user
        if user.user_type == 'company':
            return Application.objects.filter(posting__company=user.company)
        return Application.objects.none()

    def partial_update(self, request, *args, **kwargs): #actualiza la aplicacion (Company)
        instance = self.get_object()
        user = request.user
        
        # Verificar permisos
        if user.user_type != 'company' or instance.posting.company != user.company:
            return Response({'error': 'No autorizado'}, status=status.HTTP_403_FORBIDDEN)
        
        # Actualizar solo el status
        new_status = request.data.get('status')
        if new_status in ['Pendiente', 'Aceptada', 'Rechazada']:  # Valida opciones
            instance.status = new_status
            instance.save()
            serializer = self.get_serializer(instance)
            return Response(serializer.data)
        return Response({'error': 'Status inválido'}, status=status.HTTP_400_BAD_REQUEST)



class ExportApplicationsToExcel(views.APIView):  # Excel creacion y exportacion
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        if user.user_type != 'company':
            return Response({'error': 'Solo las compañías pueden exportar aplicaciones.'}, status=status.HTTP_403_FORBIDDEN)
        
        try:
            company = Company.objects.get(user=user)
        except Company.DoesNotExist:
            return Response({'error': 'No se encontró una compañía asociada a este usuario.'}, status=status.HTTP_403_FORBIDDEN)
        
        applications = Application.objects.filter(posting__company=company).select_related('posting__company', 'clerk')
        
        # Crear el workbook y la hoja
        workbook = openpyxl.Workbook()
        sheet = workbook.active
        sheet.title = "Aplicaciones"
        
        headers = [
            "ID Aplicación",
            "Título del Puesto",
            "Nombre de la Compañía",
            "Nombre del Clerk",
            "Apellido del Clerk",
            "Email del Clerk",
            "Estado",
            "Fecha de Aplicación",
            "Carta de Presentación (Resumen)",
        ]
        
        for col_num, header in enumerate(headers, 1):
            cell = sheet.cell(row=1, column=col_num)
            cell.value = header
            cell.font = Font(bold=True)
        
        row_num = 2
        for app in applications:
            posting_title = app.posting.title
            company_name = app.posting.company.company_name
            clerk_name = app.clerk.name
            clerk_last_name = app.clerk.last_name
            clerk_email = app.clerk.email_c
            status = app.status
            applied_at = app.applied_at.strftime('%Y-%m-%d %H:%M:%S')
            cover_letter_summary = app.cover_letter[:100] if app.cover_letter else ""
            
            sheet.cell(row=row_num, column=1).value = app.id
            sheet.cell(row=row_num, column=2).value = posting_title
            sheet.cell(row=row_num, column=3).value = company_name
            sheet.cell(row=row_num, column=4).value = clerk_name
            sheet.cell(row=row_num, column=5).value = clerk_last_name
            sheet.cell(row=row_num, column=6).value = clerk_email
            sheet.cell(row=row_num, column=7).value = status
            sheet.cell(row=row_num, column=8).value = applied_at
            sheet.cell(row=row_num, column=9).value = cover_letter_summary
            
            row_num += 1
        
        for col in sheet.columns:
            max_length = 0
            column = col[0].column_letter
            for cell in col:
                try:
                    if len(str(cell.value)) > max_length:
                        max_length = len(str(cell.value))
                except:
                    pass
            adjusted_width = (max_length + 2)
            sheet.column_dimensions[column].width = adjusted_width
        
        response = HttpResponse(content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
        response['Content-Disposition'] = 'attachment; filename="Aplicaciones.xlsx"'
        workbook.save(response)
        
        return response

class BulkUploadPostings(views.APIView): #Subida masiva de publicaciones
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        user = request.user
        if user.user_type != 'company':
            return Response({'error': 'Solo las compañías pueden subir postings.'}, status=status.HTTP_403_FORBIDDEN)
        
        try:
            company = Company.objects.get(user=user)
        except Company.DoesNotExist:
            return Response({'error': 'No se encontró una compañía asociada a este usuario.'}, status=status.HTTP_403_FORBIDDEN)
        
        excel_file = request.FILES.get('excel_file')
        if not excel_file:
            return Response({'error': 'Archivo Excel requerido.'}, status=status.HTTP_400_BAD_REQUEST)
        
        if not excel_file.name.endswith('.xlsx'):
            return Response({'error': 'Solo archivos .xlsx son permitidos.'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            workbook = openpyxl.load_workbook(excel_file)
            sheet_name = workbook.sheetnames[0] 
            sheet = workbook[sheet_name]
        except Exception as e:
            return Response({'error': f'Error al leer el Excel: {str(e)}'}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({'error': f'Error al leer el Excel: {str(e)}'}, status=status.HTTP_400_BAD_REQUEST)
        
        postings_data = []
        errors = []
        max_rows = 100  # Límite de filas
        
        for row_num, row in enumerate(sheet.iter_rows(min_row=2, values_only=True), start=2):  # Empieza desde fila 2
            if row_num > max_rows + 1:
                errors.append(f'Límite de {max_rows} filas excedido.')
                break
            
            title, description, salary, in_force = row[:4]  # Asume orden: Title, Description, Salary, In Force
            
            # Validaciones básicas
            if not title or not description or salary is None:
                errors.append(f'Fila {row_num}: Campos obligatorios faltantes (Title, Description, Salary).')
                continue
            try:
                salary = float(salary)
                if salary <= 0:
                    raise ValueError
            except (ValueError, TypeError):
                errors.append(f'Fila {row_num}: Salary debe ser un número positivo.')
                continue
            # Maneja "In Force" o "In-Force" (convierte a booleano)
            if in_force is not None:
                try:
                    num_val = int(float(in_force))
                    if num_val == 1:
                        in_force = True
                    elif num_val == 0:
                        in_force = False
                    else:
                        in_force = False
                except (ValueError, TypeError):
                    errors.append(f'Fila {row_num}: "In Force" debes ser 0 (inactiva) o 1 (activa). valor invalido: {in_force}')
            
            postings_data.append({
                'company': company,
                'title': str(title).strip(),
                'description': str(description).strip(),
                'salary': salary,
                'in_force': in_force,
            })
        
        if errors:
            return Response({'error': 'Errores en el archivo.', 'details': errors}, status=status.HTTP_400_BAD_REQUEST)
        
        # Crear postings en bulk con transacción
        try:
            with transaction.atomic():
                created_postings = Posting.objects.bulk_create([
                    Posting(**data) for data in postings_data
                ])
            return Response({
                'message': 'Postings creados exitosamente.',
                'created_count': len(created_postings),
                'errors': []  # Vacío si todo bien
            }, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({'error': f'Error al crear postings: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
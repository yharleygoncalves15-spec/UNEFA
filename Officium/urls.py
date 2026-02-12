from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from .views import (ClerkDetailView, ClerkViewSet, CompanyDetailView, LoginView, PostingViewSet, CompanyDetailView, RegisterView,
LoginView, UserProfileView, ApplicationListView , ApplicationCreateView, CompanyListView, CompanyPView, ClerkPView, ApplicationList,
ApplicationDetail, ExportApplicationsToExcel, BulkUploadPostings)
from rest_framework.routers import DefaultRouter


router = DefaultRouter()
router.register(r'postings', PostingViewSet, basename='publicaciones')
router.register(r'clerks', ClerkViewSet, basename='clerks')



urlpatterns = [
    
    path('company/<int:pk>/',CompanyPView.as_view(), name='company-detail-public'),
    path('clerk/<int:pk>/', ClerkPView.as_view(), name='clerk-detail-public'),
    path('clerk/', ClerkDetailView.as_view(), name='clerk-detail'),
    path('company/', CompanyDetailView.as_view(), name='company-detail'),
    path('register/', RegisterView.as_view(), name= 'registro'),
    path('login/', LoginView.as_view(), name= 'login'),
    path('user/', UserProfileView.as_view(), name='user-profile'),
    path('applications/create', ApplicationCreateView.as_view(), name='Application-List'),
    path('applications/', ApplicationListView.as_view(), name='application-list'),
    path('postings/list/application/<int:pk>/', ApplicationDetail.as_view(), name='apllication'),
    path('postings/list/application', ApplicationList.as_view(), name='company-application-list'),
    path('company/detail/', CompanyDetailView.as_view(), name='company-detail'),
    path('companies/', CompanyListView.as_view(), name='company-list'),
    path('export/applications/', ExportApplicationsToExcel.as_view(), name='export_applications'),
    path('bulk/upload/', BulkUploadPostings.as_view(), name='bulk_upload_postings'),
    path('', include(router.urls)),

]

if settings.DEBUG and settings.STATICFILES_DIRS:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATICFILES_DIRS[0])

# Servir archivos media en desarrollo (para avatares y CV)
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
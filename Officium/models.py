from django.db import models
from django.contrib.auth.models import AbstractUser

# Create your models here.

class RegUser(AbstractUser):

    USER_TYPE_CHOICES =[
        ('clerk', 'Profesional'),
        ('company', 'Compañia'),
    ]

    user_type = models.CharField(max_length=15, choices=USER_TYPE_CHOICES)


class Clerk(models.Model):
    user = models.OneToOneField(RegUser, on_delete=models.CASCADE)
    avatar_c = models.FileField(upload_to='avatars/', blank=True, null=True)
    name = models.CharField(max_length=200)
    last_name = models.CharField(max_length=200)
    educacion = models.TextField(blank= True)
    experiencia = models.TextField(blank= True)
    habilidades = models.TextField(blank= True)
    email_c = models.EmailField()
    cv = models.FileField(upload_to='cv', blank=True, null=True)

    def __str__(self):
        return f"{self.user.username} - {self.name}"
    
class Company(models.Model):
    user = models.OneToOneField(RegUser, on_delete=models.CASCADE)
    avatar_e = models.FileField(upload_to='avatars', blank=True, null=True)
    company_name = models.CharField(max_length=200)
    industry = models.CharField(max_length=200)
    description = models.TextField(blank= True)
    location = models.TextField(blank=True)
    website = models.URLField(blank=True)
    email_e = models.EmailField()

    def __str__(self):
        return f"{self.user.username} - {self.company_name}"

class Posting(models.Model):
    company = models.ForeignKey(Company, on_delete=models.CASCADE)
    title = models.CharField(max_length=200)
    description = models.TextField()
    salary = models.DecimalField(max_digits=10, decimal_places=2)
    posted_at = models.DateTimeField(auto_now_add=True)
    in_force = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.title} at {self.company.company_name}"



class Application(models.Model):
    STATUS_CHOICES = [
        ('Pendiente', 'Pendiente'),
        ('Aceptada', 'Aceptada'),
        ('Rechazada', 'Rechazada'),
    ]
    
    posting = models.ForeignKey(Posting, on_delete=models.CASCADE,)
    clerk = models.ForeignKey(Clerk, on_delete=models.CASCADE)
    cover_letter = models.TextField(blank=True)
    cv = models.FileField(upload_to='applic_cv/', blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Pendiente') 
    applied_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Application of {self.clerk.user.username} for {self.posting.title}"
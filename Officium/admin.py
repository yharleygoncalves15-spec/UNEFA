from django.contrib import admin
from .models import RegUser, Clerk, Company, Posting, Application

# Register your models here.

admin.site.register(RegUser)
admin.site.register(Clerk)
admin.site.register(Company)
admin.site.register(Posting)
admin.site.register(Application)


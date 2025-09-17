from django.urls import path
from . import views

urlpatterns = [
    path('health/', views.health, name='api-health'),
    path('sample/', views.sample_data, name='api-sample'),
]



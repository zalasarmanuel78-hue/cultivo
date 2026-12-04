from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import*

router = DefaultRouter()
router .register(r"cultivos", CultivoViewSet, basename="cultivos")
router .register(r"riego", RegistroRiegoViewSet, basename="riego")
urlpatterns=[
    path("auth/registro/", RegistroUsuarioView.as_view(), name="registro_usuario"),
    path("auth/login/", LoginUsuarioView.as_view(), name= "login_usuarios"),
    path("", include(router.urls)),
    
]
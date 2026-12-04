from rest_framework import viewsets,status,generics
from rest_framework.views import APIView
from rest_framework.response import Response
from django.contrib.auth.hashers import check_password
from .models import *
from .serializers import *

class RegistroUsuarioView(generics.CreateAPIView):
    queryset= Usuarios.objects.all()
    serializer_class =UsuariosSerializer

class LoginUsuarioView(APIView):
    def post(self,request):
        username= request.data.get('username')
        password= request.data.get('password')
        try:
            user= Usuarios.objects.get(username = username)
            if check_password(password,user.password):
                return Response({'massage': 'inicio de sesion exitoso','user': serializer.data}, status=status.HTTP_200_OK)
            else:
                return Response({'error':'contraseña incorrecta'}, status=status.HTTP_400_BAD_REQUEST)
        except Usuarios.DoesNotExist:
            return Response({'error': 'el usuario no existe'},status=status.HTTP_404_NOT_FOUND)

class CultivoViewSet(viewsets.ModelViewSet):
    queryset= Cultivos.objects.all()
    serializer_class = CultivoSerializer

class RegistroRiegoViewSet(viewsets.ModelViewSet):
    queryset= RegistrosRiego.objects.all()
    serializer_class = RegistroRiegoSerializer



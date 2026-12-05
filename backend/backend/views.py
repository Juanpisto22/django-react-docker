from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework import serializers

# Serializador personalizado para permitir login de superusuarios y usuarios normales o operadores
class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        user = self.user

        # Redirige segun el rol del usuario
        if user.groups.filter(name='Administradores').exists():
            data['role'] = 'administrador'
        elif user.groups.filter(name='Operadores').exists():
            data['role'] = 'operador'
        else:
            data['role'] = 'sin_rol'

        data['username'] = user.username
        return data

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

    

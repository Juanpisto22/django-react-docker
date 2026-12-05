from django.shortcuts import render
from rest_framework import viewsets, permissions
from .models import Producto, TareaPicking, Compuerta
from .serializers import ProductoSerializer, TareaPickingSerializer, CompuertaSerializer
from django.contrib.auth.models import User
from rest_framework import viewsets, permissions, generics
from rest_framework.response import Response
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.views import APIView
from rest_framework.generics import ListAPIView
from .serializers import UsuarioSerializer
from rest_framework.permissions import IsAuthenticated
from .models import TareaPicking
# Create your views here.

from rest_framework import viewsets, permissions
from .models import Producto
from .serializers import ProductoSerializer

class ProductoViewSet(viewsets.ModelViewSet):
    queryset = Producto.objects.all()
    serializer_class = ProductoSerializer
    permission_classes = [permissions.IsAuthenticated]
    


class TareaPickingViewSet(viewsets.ModelViewSet):
    serializer_class = TareaPickingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.groups.filter(name='Administradores').exists():
            return TareaPicking.objects.all()
        return TareaPicking.objects.filter(operador=user)
    
class OperadoresListView(ListAPIView):
    queryset = User.objects.filter(groups__name="Operadores")
    serializer_class = UsuarioSerializer
    permission_classes = [permissions.IsAuthenticated]


class CompuertasDisponiblesView(generics.ListAPIView):
    serializer_class = CompuertaSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Compuerta.objects.filter(habilitada=True)
    
@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def completar_tarea(request, pk):
    try:
        tarea = TareaPicking.objects.get(pk=pk)
    except TareaPicking.DoesNotExist:
        return Response({"error": "Tarea no encontrada"}, status=404)

    tarea.estado = "completada"
    tarea.save()
    return Response({"message": "Tarea completada"})

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def tareas_pendientes(request):

    usuario = request.user

    tareas = TareaPicking.objects.filter(
        operador=usuario,
        estado="pendiente"
    ).order_by("fecha_creacion")

    serializer = TareaPickingSerializer(tareas, many=True)

    return Response(serializer.data)
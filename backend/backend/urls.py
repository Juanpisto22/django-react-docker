from django.contrib import admin
from django.urls import path, include
from rest_framework import routers
from inventario.views import ProductoViewSet, TareaPickingViewSet , OperadoresListView, CompuertasDisponiblesView, completar_tarea
from rest_framework_simplejwt.views import TokenRefreshView
from .views import CustomTokenObtainPairView
from inventario.views import tareas_pendientes

router = routers.DefaultRouter()
router.register(r'productos', ProductoViewSet)
router.register(r'tareas', TareaPickingViewSet, basename='tareas')

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/', include(router.urls)),
    path('api/usuarios/', OperadoresListView.as_view(), name='operadores-list'),
    path("api/compuertas-disponibles/", CompuertasDisponiblesView.as_view(), name="compuertas-disponibles"),
    path('api/tareas/<int:pk>/completar/', completar_tarea, name='completar_tarea'),
    path('api/tareas/pendientes/', tareas_pendientes)

]

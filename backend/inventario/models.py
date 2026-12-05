from django.db import models
from django.contrib.auth.models import User
# Create your models here.

class Producto(models.Model):
    codigo = models.CharField(max_length=50, unique=True)
    nombre = models.CharField(max_length=100)
    descripcion = models.TextField(blank=True, null=True)
    cantidad = models.PositiveIntegerField(default=0)
    posicion_bodega = models.CharField(max_length=50)

    def __str__(self):
        return f"{self.codigo} - {self.nombre} ({self.posicion_bodega})"
    

class Compuerta(models.Model):
    nombre = models.CharField(max_length=50, unique=True)
    habilitada = models.BooleanField(default=True)

    def __str__(self):
        return self.nombre

class TareaPicking(models.Model):
    ESTADO_TAREA = (
        ('pendiente', 'Pendiente'),
        ('en_progreso', 'En Progreso'),
        ('completada', 'Completada'),
    )

    operador = models.ForeignKey(User, on_delete=models.CASCADE, related_name='tareas')
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    estado = models.CharField(max_length=20, choices=ESTADO_TAREA, default='pendiente')
    compuerta = models.ForeignKey(Compuerta, on_delete=models.PROTECT, related_name='tareas')

    def __str__(self):
        return f"Tarea #{self.id} - {self.operador.username} ({self.estado})"

class ProductoTarea(models.Model):
    tarea = models.ForeignKey(TareaPicking, on_delete=models.CASCADE, related_name='productos')
    producto = models.ForeignKey(Producto, on_delete=models.CASCADE)
    cantidad_requerida = models.PositiveIntegerField()

    def __str__(self):
        return f"{self.producto.nombre} ({self.cantidad_requerida})"
    


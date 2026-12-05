from django.contrib import admin
from .models import Producto, TareaPicking, ProductoTarea, Compuerta
# Register your models here.


from django.contrib import admin
from .models import Producto

@admin.register(Producto)

class ProductoAdmin(admin.ModelAdmin):
    list_display = ('codigo', 'nombre', 'cantidad', 'posicion_bodega')
    search_fields = ('codigo', 'nombre', 'posicion_bodega')



class ProductoTareaInline(admin.TabularInline):
    model = ProductoTarea
    extra = 1

@admin.register(TareaPicking)
class TareaPickingAdmin(admin.ModelAdmin):
    list_display = ('id', 'operador', 'compuerta', 'estado', 'fecha_creacion')
    list_filter = ('estado', 'operador', 'fecha_creacion')
    inlines = [ProductoTareaInline]


@admin.register(Compuerta)
class CompuertaAdmin(admin.ModelAdmin):
    list_display = ['nombre', 'habilitada', 'tareas_asociadas']
    list_filter = ['habilitada']
    search_fields = ['nombre']

    def tareas_asociadas(self, obj):
        return obj.tareas.count()
    tareas_asociadas.short_description = 'Cantidad de tareas'
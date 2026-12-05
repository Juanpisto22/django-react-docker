from rest_framework import serializers
from .models import Producto, TareaPicking, ProductoTarea, Compuerta
from django.contrib.auth.models import User
from rest_framework_simplejwt.token_blacklist.models import OutstandingToken


# Serializador para mostrar un producto
class ProductoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Producto
        fields = '__all__'


# Solo para lectura: para mostrar productos en una tarea
class ProductoTareaSerializer(serializers.ModelSerializer):
    producto = ProductoSerializer(read_only=True)

    class Meta:
        model = ProductoTarea
        fields = ['producto', 'cantidad_requerida']


# Para creación: producto_id y cantidad
class ProductoTareaCreateSerializer(serializers.Serializer):
    producto_id = serializers.IntegerField()
    cantidad_requerida = serializers.IntegerField()


# Para mostrar compuertas en asignar tarea
class CompuertaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Compuerta
        fields = ['id', 'nombre', 'habilitada']


# Serializador de tareas: lectura y escritura
class TareaPickingSerializer(serializers.ModelSerializer):
    # Para POST: permitimos productos como lista de producto_id + cantidad
    productos = ProductoTareaCreateSerializer(many=True, write_only=True)

    # Para GET: mostramos productos con datos completos
    productos_detalle = ProductoTareaSerializer(source='productos', many=True, read_only=True)

    # operador se debe enviar como ID
    operador = serializers.PrimaryKeyRelatedField(queryset=User.objects.all())

    # Para escritura: recibe el ID de la compuerta
    compuerta = serializers.PrimaryKeyRelatedField(
        queryset=Compuerta.objects.all(),
        write_only=True
    )

    # Para lectura: devuelve los datos completos de la compuerta
    compuerta_detalle = CompuertaSerializer(source='compuerta', read_only=True)

    class Meta:
        model = TareaPicking
        fields = [
            'id',
            'operador',
            'fecha_creacion',
            'estado',
            'compuerta',
            'compuerta_detalle',
            'productos',
            'productos_detalle',
        ]

    def create(self, validated_data):
        productos_data = validated_data.pop('productos')
        tarea = TareaPicking.objects.create(**validated_data)

        for prod in productos_data:
            ProductoTarea.objects.create(
                tarea=tarea,
                producto_id=prod['producto_id'],
                cantidad_requerida=prod['cantidad_requerida']
            )

        return tarea


# Para mostrar usuarios en select
class UsuarioSerializer(serializers.ModelSerializer):
    activo = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'activo']

    def get_activo(self, obj):
        return obj.is_active
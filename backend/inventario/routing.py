from django.urls import path

from .consumers import VoiceRecognitionConsumer


websocket_urlpatterns = [
    path("ws/voice/", VoiceRecognitionConsumer.as_asgi()),
]

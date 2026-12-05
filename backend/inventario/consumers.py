import json

from channels.generic.websocket import WebsocketConsumer
from vosk import KaldiRecognizer

from .voice import VOICE_PHRASES, get_voice_model


class VoiceRecognitionConsumer(WebsocketConsumer):
    def connect(self):
        self.recognizer = None
        self.accept()
        self.send_json({"type": "connected"})

    def receive(self, text_data=None, bytes_data=None):
        if text_data is not None:
            self.configure_recognizer(text_data)
            return

        if bytes_data and self.recognizer:
            if self.recognizer.AcceptWaveform(bytes_data):
                result = json.loads(self.recognizer.Result())
                transcript = result.get("text", "").strip()

                if transcript:
                    self.send_json({
                        "type": "result",
                        "text": transcript,
                    })
            else:
                partial = json.loads(self.recognizer.PartialResult()).get(
                    "partial",
                    "",
                )
                if partial:
                    self.send_json({
                        "type": "partial",
                        "text": partial,
                    })

    def disconnect(self, close_code):
        self.recognizer = None

    def configure_recognizer(self, text_data):
        try:
            message = json.loads(text_data)
            if message.get("type") != "start":
                return

            sample_rate = float(message.get("sampleRate", 16000))
            grammar = json.dumps(VOICE_PHRASES, ensure_ascii=False)
            self.recognizer = KaldiRecognizer(
                get_voice_model(),
                sample_rate,
                grammar,
            )
            self.send_json({
                "type": "ready",
                "sampleRate": sample_rate,
            })
        except (ValueError, TypeError, FileNotFoundError) as error:
            self.send_json({
                "type": "error",
                "message": str(error),
            })

    def send_json(self, content):
        self.send(text_data=json.dumps(content, ensure_ascii=False))

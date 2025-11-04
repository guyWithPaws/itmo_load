import threading
import paho.mqtt.client as mqtt
from typing import Optional

class MqttDataMonitor:
    def __init__(
        self,
        broker_host: str,
        topic: str,
        username: Optional[str] = None,
        password: Optional[str] = None,
    ):
        self.broker_host = broker_host
        self.topic = topic
        self.username = username
        self.password = password
        self.current_temperature: Optional[float] = None
        self.client = mqtt.Client()
        self._running = False
        self._thread: Optional[threading.Thread] = None

        self.client.on_connect = self._on_connect
        self.client.on_message = self._on_message

        if self.username and self.password:
            self.client.username_pw_set(self.username, self.password)

    def _on_connect(self, client, userdata, flags, rc):
        print(f"Connected to MQTT broker with result code {rc}")
        if rc == 0:
            client.subscribe(self.topic)
        else:
            print(f"Connection failed: {rc}")

    def _on_message(self, client, userdata, msg):
        try:
            self.current_temperature = float(msg.payload.decode("utf-8"))
            print(f"Updated temperature: {self.current_temperature}")
        except (ValueError, UnicodeDecodeError) as e:
            print(f"Error parsing temperature: {e}")

    def start(self):
        """Запускает MQTT-клиент в отдельном потоке."""
        if self._running:
            return

        self._running = True
        self._thread = threading.Thread(target=self._run, daemon=True)
        self._thread.start()
        print("MQTT monitor started in background thread.")

    def _run(self):
        """Основной цикл MQTT-клиента."""
        while self._running:
            try:
                self.client.connect(self.broker_host, 1883, 60)
                self.client.loop_forever()
            except Exception as e:
                print(f"MQTT error: {e}. Reconnecting in 5 seconds...")
                self.client.disconnect()
                threading.Event().wait(5)

    def stop(self):
        """Останавливает MQTT-клиент."""
        self._running = False
        if self.client:
            self.client.disconnect()
        if self._thread:
            self._thread.join(timeout=2)
        print("MQTT monitor stopped.")
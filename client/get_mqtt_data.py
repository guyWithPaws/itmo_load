import threading
import time
from typing import Optional

import paho.mqtt.client as mqtt


class MqttDataMonitor:
    def __init__(
            self,
            broker_host: str,
            port: int,
            topic: str,
            username: Optional[str] = None,
            password: Optional[str] = None,
            timeout: int = 5
    ):
        self.broker_host = broker_host
        self.port = port
        self.topic = topic
        self.username = username
        self.password = password
        self.timeout = timeout
        self.received_value: Optional[float] = None
        self.received_event = threading.Event()
        self.client = mqtt.Client()
        self._should_disconnect = threading.Event()

        self.client.on_connect = self._on_connect
        self.client.on_message = self._on_message
        self.client.on_disconnect = self._on_disconnect

        if self.username or self.password:
            self.client.username_pw_set(self.username or "", self.password or "")

    def _on_connect(self, client, userdata, flags, rc):
        if rc == 0:
            client.subscribe(self.topic)
        else:
            print(f"Connection failed: {rc}")
            self.received_event.set()
            self._should_disconnect.set()

    def _on_message(self, client, userdata, msg):
        try:
            self.received_value = float(msg.payload.decode("utf-8"))
            print(f"Received MQTT value: {self.received_value}")
            self.received_event.set()
            self._should_disconnect.set()
        except (ValueError, UnicodeDecodeError) as e:
            print(f"Error parsing value: {e}")
            self.received_event.set()
            self._should_disconnect.set()

    def _on_disconnect(self, client, userdata, rc):
        print(f"Disconnected from MQTT broker (rc: {rc})")

    def get_value(self) -> Optional[float]:
        try:
            self.client.connect(self.broker_host, port=self.port, keepalive=self.timeout)
            self.client.loop_start()

            if not self.received_event.wait(self.timeout):
                print(f"Timeout ({self.timeout}s) waiting for MQTT value")

            self._should_disconnect.set()

            time.sleep(0.05)

            return self.received_value
        except Exception as e:
            print(f"MQTT error: {e}")
            return None
        finally:
            try:
                if self.client.is_connected():
                    self.client.disconnect()
                self.client.loop_stop()
            except:
                pass
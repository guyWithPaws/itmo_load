import socket

import requests

from log import logger

def get_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    s.settimeout(0)
    try:
        # doesn't even have to be reachable
        s.connect(('10.254.254.254', 1))
        IP = s.getsockname()[0]
    except Exception:
        IP = '127.0.0.1'
    finally:
        s.close()
    return IP


def get_engine_status(engine, clients_list):
    """Получает статус клиента по его URL."""
    url = f"http://{clients_list.get_client_address_by_id(engine['clients'])}/get_data_by_id"
    myobj = {'id': engine['general_system_id']}

    try:
        response = requests.post(url, json=myobj, timeout=1)
        response.raise_for_status()
        return response.json()
    except requests.RequestException as e:
        logger.error(f"Error fetching status from {engine['name']}")
        return {
            "status": "Something wrong",
            "current_data": [],
            "spectr": [],
            "general_id": engine['general_system_id'],
            "name": engine['name'],
            "model_name": engine['models_name']
        }

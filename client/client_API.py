import json
import os
import signal as sig
import socket
import subprocess
import sys
import time

import numpy as np
import requests
import uvicorn
from fastapi import FastAPI, Body, Request
from fastapi_utils.tasks import repeat_every
from scipy import signal

from EngineUnitList import engines_list
from get_mqtt_data import MqttDataMonitor
from data_collector import DataCollector
from engine_class import EngineUnit
from log import Log
from models_broker import ModelsBroker

app = FastAPI()
app.model_broker = ModelsBroker("dsdasd")
client_name = None
file = 'saved_data/saved_data.txt'
dataCollector = DataCollector(file)
log = Log()
log.init_logger()


def init():
    global file, client_name, dataCollector
    app.model_broker = ModelsBroker("dsdasd")
    client_name = "Test_client_1"
    file = 'saved_data/saved_data.txt'
    engines_list.load_engines()

    print(engines_list)

    log.logger.info(f"Will be loaded {len(engines_list.get_engines_list())} engines")


def get_ip():
    """
    Получение IP в зависимости от попытки подключения.

    Если ошибка, то выдается localhost, в противном случае адрес необходимый
    """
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
    log.logger.info(f"Current IP: {IP}")
    return IP


def start():
    init()
    log.logger.info("Starting...")
    uvicorn.run("client_API:app", host=str(get_ip()), port=8667, log_level="info", reload=True)


fs = 25000
nperseg = 64


def get_freq(data_list, line, seconds):
    N = len(data_list)
    dt = seconds / N
    freqs = np.fft.fftfreq(N, d=dt)      # frequency bins
    fft_vals = np.fft.fft(data_list)
    fft_vals = np.abs(fft_vals)
    fft_vals = fft_vals.tolist()
    return fft_vals[0: line]


@app.on_event("startup")
@repeat_every(seconds=1)
def request_data():
    log.logger.info(f"There are {len(engines_list.get_engines_list())} engines to check...")
    result = None
    for engine_num, engine in enumerate(engines_list.get_engines_list()):
        try:
            status, message = engine.check_data_before_start()
            if not status:
                print(message)
                continue

            try:
                model_params = app.model_broker.return_model_params(
                    engine.model_name,
                    app.server_url
                )
            except FileNotFoundError as e:
                log.logger.warning(f"{e} - skipping this iteration")
                engine.current_status = "Downloading model"
                continue
            except Exception as e:
                log.logger.error(f"Error getting model params: {e}")
                engine.current_status = "Model error"
                continue

            status, result = engine.read_data_from_S3(float(model_params["seconds"]))

            for i in range(len(result)):
                result[i] = get_freq(result[i], int(model_params["lines"]), float(model_params["seconds"]))

            if engine.mqtt is not None:
                try:
                    monitor = MqttDataMonitor(
                        broker_host=engine.mqtt,
                        port=int(engine.mqtt_port),
                        topic=engine.topic,
                        username=engine.mqtt_username,
                        password=engine.mqtt_password,
                        timeout=2
                    )
                    mqtt_value = monitor.get_value()
                except Exception as e:
                    log.logger.error(f"MQTT error for engine {engine.name}: {e}")

                mqtt_vals_temp = []
                mqtt_value = 1
                mqtt_value = float(mqtt_value)
                step = mqtt_value / len(result[-1])
                for i in range(len(result[-1])):
                    mqtt_vals_temp.append(sys.float_info.min)
                mqtt_vals_temp[0] = mqtt_value
                result.append(mqtt_vals_temp)

            if not status:
                print("Not status")
                print(result)
                engine.current_status = result
                continue

            dataCollector.collect_sample(
                result,
                engine.name,
                client_name
            )

            engine.current_data = [list(item) for item in result]

            spectr_data = []
            for item in result:
                f, t, Sxx = signal.spectrogram(np.array(item), fs=fs, nperseg=nperseg)
                spectr_data.append(Sxx.tolist())
            engine.spectr_data = spectr_data
            result = app.model_broker.predict(engine.name, engine.model_name, result, app.server_url)
            engine.current_status = engine.classes_names[int(result)]
            log.logger.info(f"Engine {engine_num}, name: {engine.name}, predict: {engine.current_status}")
            result = None

        except ValueError as ex:
            print("Error!!!@!")
            print(ex)
            log.logger.error(f"Value error processing engine {engine.name}: {ex}")
            engine.current_status = "Data size error"
            continue
        except Exception as ex:
            log.logger.error(f"Error processing engine {engine.name}: {ex}")
            engine.current_status = "Error"
            continue


@app.post("/start_collect_samples")
async def start_collect_samples(data=Body()):
    log.logger.info("Start collect samples")
    for i in range(len(engines_list.get_engines_list_in_form_of_dict())):
        if data['id'] == engines_list.get_engines_list_in_form_of_dict()[i]['general_system_id']:
            dataCollector.start_to_collect_samples(engines_list.get_engines_list_in_form_of_dict()[i]['name'],
                                                   numbers_of_samples=data["samples_number"], class_name=data["class"])
            break


@app.post("/clear_data")
async def clear_data(data=Body()):
    log.logger.info("Clear data")
    dataCollector.clear_data()


@app.post("/get_data_list_for_UI")
async def get_data_list_for_UI(data=Body()):
    log.logger.info("Get data list for UI")
    return {"data": dataCollector.get_list_of_data()}


@app.post("/get_data_list_full")
async def get_data_list_for_UI(data=Body()):
    log.logger.info("Get data list full")
    return {"data": dataCollector.get_list_of_data_full()}


@app.post("/get_data_list")
async def get_data_list(data=Body()):
    log.logger.info("Get data list")
    return {"data": dataCollector.get_list_of_full_data_by_IDs(data["IDs"])}


@app.post("/get_data_by_id")
async def get_data_by_id(data=Body()):
    '''
    Получение статуса станка по номеру
    '''
    log.logger.info(f"Get engine with id <{data['id']}>")
    engine = engines_list.find_engine_by_general_id(data['id'])
    if engine:
        log.logger.info(f"Engine - {engine.name} | status - {engine.current_status}")
        return {
            "status": engine.current_status,
            "current_data": engine.current_data,
            "spectr": engine.spectr_data,
            "general_id": engine.general_system_id,
            "name": engine.name,
            "model_name": engine.model_name
        }
    log.logger.warning(f"Engine with id <{data['id']}> not found")
    return {"error": "Engine not found"}


@app.post("/remove_engine_by_general_id")
async def remove_engine_by_general_id(data=Body()):
    log.logger.info(f"Delete engine with id <{data['id']}>")
    engine = engines_list.find_engine_by_general_id(data['id'])
    if engine:
        engines_list.engines_list.remove(engine)
        engines_list.save_engines_to_file()
        log.logger.info(f"Engine with id <{data['id']}> deleted successfully")
        return {"message": "Engine removed successfully"}
    log.logger.warning(f"Engine with id <{data['id']}> not found")
    return {"error": "Engine not found"}


@app.post("/add_new_engine")
async def add_new_engine(data=Body()):
    log.logger.info(f"Add new engine with name <{data['name']}>")
    engine_temp = EngineUnit()
    engine_temp.load_dict(data)
    engines_list.engines_list.append(engine_temp)
    engines_list.save_engines_to_file()
    log.logger.info(f"New engine with name <{data['name']}> added successfully")
    return {"message": "Engine added successfully"}


@app.post("/update_engines")
async def update_engines(data=Body()):
    engines_list.engines_list.clear()
    log.logger.info("Update engine list")
    for engine_data in data:
        log.logger.info(f"Engine: {engine_data}")
        engine_temp = EngineUnit()
        engine_temp.load_dict(engine_data)
        engines_list.engines_list.append(engine_temp)
    engines_list.save_engines_to_file()
    return {"message": "Engines updated successfully"}


@log.logger.catch
@app.post("/sync_engines")
async def sync_engines(request: Request, data=Body()):
    # app.server_url = real_ip
    log.logger.info(f"Sync engines")
    app.server_url = f"{request.client.host}:8668"
    log.logger.info(f"Server url: {app.server_url}")
    engine = engines_list.find_engine_by_general_id(data['general_system_id'])
    data['s3_sources'] = json.loads(data['s3_sources'])
    data['classes_names'] = json.loads(data['classes_names'])

    if engine:
        log.logger.info(f"Update engine with name <{engine.name}>")
        engine.update_engine(data)
    else:
        log.logger.info(f"Add engine with name <{data['name']}>")
        engine_temp = EngineUnit()
        engine_temp.load_dict(data)
        engines_list.engines_list.append(engine_temp)

    engines_list.save_engines_to_file()
    log.logger.info(f"Save engines in file")
    return {"message": "Engine synchronized successfully"}


@app.post("/update_engine_unit")
async def update_engine_unit(data=Body()):
    engine = engines_list.find_engine_by_general_id(data['general_system_id'])
    if engine:
        log.logger.info(f"Update engine with name <{engine.name}>")
        engine.update_engine(data)
        engines_list.save_engines_to_file()
        return {"message": "Engine updated successfully"}
    log.logger.info(f"Not found engine with id <{data['general_system_id']}>")
    return {"error": "Engine not found"}



@app.get("/get_client_status")
async def get_client_status():
    return {"status": True}


@app.post("/save_engines")
async def save_engines(data=Body()):
    log.logger.info(f"Save engines")
    engines_list.save_engines_to_file()


@app.post("/load_engines")
async def load_engines(data=Body()):
    log.logger.info(f"Load engines")
    engines_list.load_engines()



if __name__ == "__main__":
    """Запуск uvicorn сервера."""
    start()

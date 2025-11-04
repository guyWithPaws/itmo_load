from typing import List
import pandas as pd
import polars as pl
from fedot_ind.api.main import FedotIndustrial
from fedot_ind.api.utils.data import init_input_data
from fedot_ind.tools.loader import DataLoader
from os.path import join
from log import Log
import json
import numpy as np
import random
import requests
import shutil
import os
import time

log = Log.logger

def get_freq(data_list):
    acc_spectrum = np.fft.fft(data_list)
    return acc_spectrum.real

class ModelsBroker():
    def __init__(self, server_url: str) -> None:
        """
        active_models structure:
        [path_to_model]: {
            "model": industrial model,
            "last_used": datetime of last usage
            
        }
        """
        self.server_adress: str = server_url
        self.active_models: dict = {}
        self.max_idle_seconds: int = 3600
        
        
    def get_models_list(self):
        root, dirs, files = next(os.walk("./model/"), ([], [], []))
        return dirs

    def return_model_params(self, model_name: str, server_url: str = None):
        model_path = os.path.join("model", model_name)
        context_path = os.path.join(model_path, "context")

        if not os.path.exists(context_path):
            if server_url is None:
                raise FileNotFoundError(f"Model {model_name} not found and no server URL provided")

            log.info(f"Model {model_name} not found, attempting download...")
            try:
                if not self.download_and_init_model(model_name, server_url):
                    raise Exception("Model download failed")

                if not os.path.exists(context_path):
                    raise FileNotFoundError(f"Model {model_name} still not found after download")
            except Exception as e:
                log.error(f"Failed to download model {model_name}: {e}")
                raise FileNotFoundError(f"Model {model_name} download failed")

        # Читаем параметры модели
        with open(context_path, "r") as f:
            temp_dict = json.load(f)
        return temp_dict

    def predicting(self, model_name: str):
        models_folder = "./model/"  # Лучше вынести в конфиг
        model_path = os.path.join(models_folder, model_name)
        context_path = os.path.join(model_path, "context")

        # Проверяем существование папки модели и файла context
        if not os.path.exists(model_path):
            raise FileNotFoundError(f"Model directory not found: {model_path}")
        if not os.path.exists(context_path):
            raise FileNotFoundError(f"Context file not found: {context_path}")

        try:
            with open(context_path, "r") as f:
                temp_dict = json.load(f)

            log.info(f"Starting prediction for model: {model_name}")

            self.active_models[model_name] = {
                "classes": temp_dict["model_classes"],
                "last_used": time.time(),
                "model": FedotIndustrial(problem='classification', metric='f1')
            }

            self.active_models[model_name]["model"].load(model_path)
            log.info(f"Model {model_name} loaded successfully")

        except Exception as e:
            log.exception(f"Error loading model {model_name}: {e}")
            if model_name in self.active_models:
                del self.active_models[model_name]
            raise

    def download_and_init_model(self, model_name: str, server_url: str):
        try:
            log.info(f"Downloading model {model_name}...")
            self.server_adress = server_url
            if not self.download_model_from_server(model_name, server_url):
                log.warning(f"Model {model_name} download failed")
                return False

            model_path = os.path.join("./model", model_name)
            if not os.path.exists(model_path):
                log.error(f"Model {model_name} not found after download")
                return False

            return True
        except Exception as e:
            log.exception(f"Download failed for model {model_name}: {e}")
            return False

    def predict(self, engine_name, model_name: str, data, server_url: str):
        if not model_name:
            log.warning("Model not specified")
            return "Model not specified"

        try:
            if model_name not in self.active_models:
                if model_name not in self.get_models_list():
                    if not self.download_and_init_model(model_name, server_url):
                        return "Model download failed"

                try:
                    self.predicting(model_name)
                except Exception as e:
                    log.exception(f"Model {model_name} initialization failed")
                    return "Model init failed"

            # Очистка неиспользуемых моделей
            self.cleanup_idle_models(model_name)

            # Делаем предсказание
            return self.make_prediction(model_name, data)

        except Exception as e:
            log.exception(f"Prediction failed for {model_name}: {e}")
            return "Prediction failed"

    def cleanup_idle_models(self, current_model: str):
        current_time = time.time()
        for key in list(self.active_models.keys()):
            if key != current_model and \
                    (current_time - self.active_models[key]["last_used"]) > self.max_idle_seconds:
                log.info(f"Removing idle model {key}")
                del self.active_models[key]

    def make_prediction(self, model_name: str, data):
        try:
            model = self.active_models[model_name]
            features = model["model"].predict((np.array([data]), np.array([0])))
            model["last_used"] = time.time()
            result = [item[0] for item in features]
            return result[0]
        except Exception as e:
            log.exception(f"Prediction error for {model_name}: {e}")
            return "Prediction error"

    def download_model_from_server(self, model_name, server_url):
        try:
            print("Downloading model from server!!!!")
            log.info(f"Downloading model with name <{model_name}>...")
            url = f'http://{server_url}/download_model'
            filename: str = 'temp_model.zip'
            r = requests.post(url, allow_redirects=True, json={"model_name": model_name})
            open(filename, 'wb').write(r.content)
            log.info(f"Model <{model_name}> downloaded successfully")
            shutil.unpack_archive(filename, f"model/{model_name}")
            os.remove(filename)
            return True
        except Exception as e:
            print(e)
            return False
                    
                    
if __name__ == "__main__":
    server_url = "192.168.1.111:8668"
    test_broker = ModelsBroker(server_url)

    temp_data = []
    for source in [1, 2]:
        data = []
        for _ in range(1500):
            data.append(random.uniform(0.1, 5.9))
        temp_data.append(data)
    model = "2024-09-18_04-17-16_pipeline_saved"
    model = "2025-01-27_15-04-09_pipeline_saved"
    #model = "2025-01-26_00-57-27_pipeline_saved"
    params = {
                            "problem": 'classification',
                            "metric": 'f1'
                        }
    test_ind = FedotIndustrial(**params)
    #test_ind.load(f"/home/client/model/{model}")
    test_ind.load(f"/home/server/back/models/{model}")
    features = test_ind.predict((np.array([temp_data]), np.array([0]))) # 'labels'
    print(features)


    if True:
        print(test_broker.predict(model, temp_data, server_url))
        print(test_broker.predict(model, temp_data, server_url))
        print(test_broker.predict(model, temp_data, server_url))
        print(test_broker.predict(model, temp_data, server_url))

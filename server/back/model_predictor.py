import json
import math
import queue
import statistics
import threading
import time
from os.path import join

import numpy as np
import pandas as pd
from fedot_ind.api.main import FedotIndustrial
from fedot_ind.api.utils.data import init_input_data
from fedot_ind.tools.loader import DataLoader
from scipy import signal
from sklearn.cluster import KMeans, AgglomerativeClustering, HDBSCAN, SpectralClustering
from sklearn.cluster import MeanShift
from sklearn.decomposition import PCA
from sklearn.metrics import f1_score
from tqdm import tqdm

from gathere_data.data_getter import get_data_for_last_n_mins
from model_class import ModelClass


def get_spectre(ts):  ## return list!
    f, t, Sxx = signal.spectrogram(ts, fs=25000, nperseg=64)
    w, h = Sxx.shape
    # Sxx = np.mean(Sxx, axis = 1)
    temp_1 = []
    for j in range(h):
        temp_arr_1 = []
        for jj in range(w):
            temp_arr_1.append(float(Sxx[jj][j]))
        avg = sum(temp_arr_1) / len(temp_arr_1)
        temp_1.append(avg)
    return temp_1


def get_percentile(data, percentage):
    return np.percentile(data, percentage)


def get_std(data):
    return statistics.stdev(data.tolist())


def get_trend(data):
    x = np.arange(0, len(data))
    y = np.array(data)
    return np.polyfit(x, y, 1)


def get_amplitude(freq):
    return np.mean(np.abs(freq))


def read_data(path, sources_list, data_len, samples_number):
    dataframe = pd.read_csv(path)
    data = list(dataframe["bearingA_x"])

    full_len = len(data)  # len(data)
    data = list(dataframe["bearingB_y"])[0:full_len]

    data = data[0:full_len]  # +data_2+data_3+data_4
    part_len = data_len
    step = full_len // samples_number
    parts_arr = []

    for i in tqdm(range(0, len(data) - step - part_len, step)):
        temp_arr = []
        for _ in sources_list:
            temp_arr.append(data[i: i + part_len])
        parts_arr.append(temp_arr)
    return parts_arr


def dimential_reduxing_2d(featureas_array):
    pca = PCA(n_components=2)
    pca.fit(featureas_array)
    data_pca = pca.transform(featureas_array)
    # print(data_pca)

    x = []
    y = []

    for item in data_pca:
        x.append(float(item[0]))
        y.append(float(item[1]))
    return x, y, data_pca


def dimential_reduxing_3d(featureas_array):
    pca = PCA(n_components=3)
    pca.fit(featureas_array)
    data_pca = pca.transform(featureas_array)
    # print(data_pca)

    x = []
    y = []
    z = []

    for item in data_pca:
        x.append(float(item[0]))
        y.append(float(item[1]))
        z.append(float(item[2]))
    return x, y, z, data_pca


def normalize_list(values):
    min_val = min(values)
    max_val = max(values)
    if max_val == min_val:
        return [0.0 for _ in values]  # Avoid division by zero
    return [(x - min_val) / (max_val - min_val) for x in values]


def transform_list(data_list):
    temp_list = []
    len_slice = 5
    for i in range(0, len(data_list) - len_slice, 1):
        value = sum(data_list[i:i + len_slice]) / len(data_list[i:i + len_slice])
        temp_list.append(value)

    return temp_list


def get_freq(data_list, seconds_list):
    sample_rate = seconds_list[1] - seconds_list[0]
    duration = (seconds_list[-1] - seconds_list[0])
    n = len(data_list)
    acc_spectrum = np.fft.fft(data_list)
    freq = np.fft.fftfreq(n, d=1 / sample_rate)

    freqs_tmp = np.abs(acc_spectrum) / n
    freqs_tmp = freqs_tmp.tolist()
    return acc_spectrum


class ModelPredictor:
    def __init__(self, models_folder):
        self.models_folder = models_folder
        self.active_models: dict = {}
        self.max_idle_seconds = 3000
        self.gather_data_thread = None
        self.data = None
        self.data_queue = None
        self.been_loaded = False
        self.load_status = None
        self.gathered_data = None
        self.predicting = False
        self.saved_data = None
        self.timestamps_for_save = None
        self.classes_names = None

    def return_data(self):
        if self.gathered_data is None:
            return False
        temp_copy = self.gathered_data.copy()
        self.predicting = False
        self.gathered_data = None
        return temp_copy

    def start_model_prediction(self, data_len: int, samples_count: int, cluster_count: int, clusterisator: str,
                               aws_creds: dict, model: ModelClass,
                               feature_flags: list = [True, True, True, True, True, True, True]):

        if not self.predicting:
            self.gathered_data = None
            self.predicting = True
            path = f"models/{model.model_name}"
            params = {
                "problem": 'classification',
                "metric": 'f1',
                "timeout": 15,
                "n_jobs": 1,
                "pop_size": 2,
                "with_tuning": False,
                "logging_level": 20,
            }
            file = open(f"{path}/context", "r")
            temp_dict = json.load(file)
            self.active_models[model.model_name] = {}
            self.active_models[model.model_name]["classes"] = temp_dict["model_classes"]
            self.active_models[model.model_name]["last_used"] = time.time()
            self.active_models[model.model_name]["model"] = FedotIndustrial(**params)
            self.active_models[model.model_name]["model"].load(join(self.models_folder, model.model_name))

            self.predict(model=self.active_models[model.model_name]["model"], cluster_count=cluster_count,
                         feature_flags=feature_flags, data=self.saved_data, data_len=data_len)

    def start_load_data(self, gather_full: bool, data_len, samples_count, aws_creds, re_download=False):
        if not self.been_loaded or re_download:
            self.been_loaded = True
            self.data_queue = queue.Queue()
            def worker():
                try:
                    storage_options = {
                        "aws_access_key_id": aws_creds["aws_access_key_id"],
                        "aws_secret_access_key": aws_creds["aws_secret_access_key"],
                        "aws_region": aws_creds["aws_region"],
                        "endpoint_url": aws_creds["endpoint_url"],
                        "bucket": aws_creds["bucket"],
                    }
                    data_generator = get_data_for_last_n_mins(gather_full, data_len,
                                                              aws_creds["folders"], storage_options, aws_creds)
                    for progress, data in data_generator:
                        self.load_status = progress
                        self.data_queue.put((progress, data))
                    self.data_queue.put(None)
                except (queue.Empty, TypeError) as e:
                    return self.load_status if self.load_status else {"result": False,
                                                                      "message": "Error! Waiting to connect!"}
                except Exception as e:
                    self.load_status = f"Error! : {e}"

            self.gather_data_thread = threading.Thread(target=worker, daemon=True)
            self.gather_data_thread.start()

    def get_loading_status(self):
        if self.data_queue is None:
            return {"result": False, "message": "Waiting for data loading."}

        if not self.gather_data_thread.is_alive() and self.data_queue.empty():
            return {"result": True, "message": "Data loading complete. LearningModel.", "progress": 100}

        try:
            progress, data = self.data_queue.get(block=False)
            if progress is None:
                return {"result": True, "message": "Data loading complete."}
            elif isinstance(progress, str) and progress == "Error!":
                return {"result": False, "message": "Error during loading"}
            else:
                self.saved_data = data
                return {"result": False, "message": "Loading", "progress": int(progress)}
        except queue.Empty:
            return {"result": False, "message": "Loading", "progress": int(self.load_status)} if self.load_status else {
                "result": False, "message": "Error! Waiting to connect!"}

    def predict(self, model, data, cluster_count, feature_flags, data_len):
        try:
            res = []
            add_load_array = []
            features_arr = []
            spectr_array = []
            clean_index = []
            part_len = 10
            time_load_array = []
            num_sensors = len(data[0]) if data else 0

            for _ in range(num_sensors):
                add_load_array.append([])

            self.timestamps_for_save = []

            for number, item in tqdm(enumerate(data)):
                temp_features = []
                self.timestamps_for_save.append(item[0][0])
                for numb, lst in enumerate(item):
                    squared = [x ** 2 for x in lst[1]]
                    mean_squared = sum(squared) / len(squared)
                    rms = math.sqrt(mean_squared)
                    add_load_array[numb].extend([rms] * part_len)
                    temp_features.extend(lst[1])
                    time_load_array.append(lst[0][0].strftime("%d/%m/%Y %H:%M:%S") if numb == 0 else "")
                    for _ in range(1, part_len):
                        time_load_array.append("")

                clean_index.append(0)
                spectr_array.append(np.array(temp_features))
                features_arr.append(np.array(temp_features))

            features_arr = np.array(features_arr)
            clean_index = np.array(clean_index)

            x, y, data_pca = dimential_reduxing_2d(features_arr)
            x_3d, y_3d, z_3d, psa = dimential_reduxing_3d(features_arr)

            try:
                res = model.predict_proba((features_arr, clean_index))
            except AttributeError as e:
                print(f"Error: The model doesn't have predict_proba method. Error: {e}")
                return None  # or handle the error appropriately
            except Exception as e:
                print(f"An unexpected error occurred during prediction: {e}")
                return None

            colors = np.argmax(res, axis=1)

            if len(set(colors)) == 1:
                print("Warning: Only one class predicted. Check your data, model, and pre-processing.")
                print("Probabilities:", res)

            max_val = np.max(colors)
            colors = np.array([x if x != -1 else max_val + 1 for x in colors])

            add_x_arr = [i for i in range(len(add_load_array[0]))]

            for number in range(len(add_load_array)):
                if add_load_array[number]:
                    max_val_add_load = max(add_load_array[number])
                    add_load_array[number] = [float(i) / max_val_add_load if max_val_add_load != 0 else 0 for i in
                                              add_load_array[number]]
                    add_load_array[number] = [x + number * 2 for x in add_load_array[number]]

            list_colors = []
            add_load_colors = []

            for color in colors:
                for _ in range(part_len):
                    add_load_colors.append(int(color))
                list_colors.append(int(color))

            self.classes_names = list_colors

            spectr_array = np.array(spectr_array)

            for number in range(len(spectr_array)):
                max_val_spectr = max(spectr_array[number])
                if max_val_spectr != 0:
                    spectr_array[number] = [float(i) / max_val_spectr for i in spectr_array[number]]

            self.gathered_data = {
                "time_load_array": time_load_array,
                "add_load_data": add_load_array,
                "add_load_colors": add_load_colors,
                "add_x_arr": add_x_arr,
                "spectr_array": spectr_array.tolist(),
                "2d_data_X": x,
                "2d_data_Y": y,
                "3d_data_X": x_3d,
                "3d_data_Y": y_3d,
                "3d_data_Z": z_3d,
                "classes": list_colors
            }
        except Exception as ex:
            print(f"An error occurred: {ex}")


def predict_all(self, model_name: str, data_len, samples_count,
                cluster_count, clusterisator, aws_creds,
                feature_flags):
    pass
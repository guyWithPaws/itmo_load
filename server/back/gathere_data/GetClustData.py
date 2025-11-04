import math
import os
import queue
import statistics
import threading

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.decomposition import PCA  # to apply PCA
from sklearn.utils import shuffle
from tqdm import tqdm

path = "vibration.csv"
from scipy import signal
import json
from sklearn.cluster import MeanShift
import time
import polars as pl
import pickle
from datetime import datetime
import sys
from sklearn.cluster import KMeans, AgglomerativeClustering, HDBSCAN, SpectralClustering
from gathere_data.data_getter import get_data_for_last_n_mins
import boto3
from scipy.fft import fft, ifft
from log import logger


def get_files_in_folder(folder, storage_options):
    s3_client = boto3.client(
        "s3",
        aws_access_key_id=storage_options["aws_access_key_id"],
        aws_secret_access_key=storage_options["aws_secret_access_key"],
        region_name=storage_options["aws_region"],
        endpoint_url=storage_options["endpoint_url"]
    )

    # List all files in the specified folder
    response = s3_client.list_objects_v2(Bucket=storage_options["bucket"], Prefix=folder)
    files = response.get("Contents", [])

    # Print the list of files
    files_names = []
    for file in tqdm(files):
        files_names.append(file["Key"])

    logger.info(f"Found {len(files_names)} files in {folder}")
    return files_names


def get_file_len(file, storage_options):
    source = f"s3://{storage_options['bucket']}/{file}"
    length = (
        # Scan the file on S3
        pl.scan_parquet(source, storage_options=storage_options)
        .select(pl.len())
        # Collect the data
        .collect()
        .item()
    )

    logger.info(f"Found {length} files in {file}")
    return length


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
    logger.info(f"Found {len(temp_1)} spectrograms in {ts}")
    return temp_1


def get_percentile(data, percentage):
    logger.info(f"Calculating percentile")
    return np.percentile(data, percentage)


def get_std(data):
    logger.info(f"Calculating standard deviation")
    return statistics.stdev(data.tolist())


def get_trend(data):
    x = np.arange(0, len(data))
    y = np.array(data)
    logger.info(f"Calculating trend for {len(x)} samples")
    return np.polyfit(x, y, 1)


def get_amplitude(freq):
    logger.info(f"Calculating amplitude")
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
    logger.info(f"Found {len(parts_arr)} parts in {path}")
    return parts_arr


def S3_data_read(path, sources_list, data_len, samples_number):
    S3_ACCESS_KEY = "wekamXH4sR8Eu8ZjX5Vq"
    S3_SECRET_KEY = "6e7GTTla0R1zuwpEoph16wPRrKirC5wcGmsL4DDI"
    S3_ENDPOINT_URL = "http://172.16.15.100:9010"
    BUCKET_NAME = "rawsignal"

    S3_REGION = "ru-1"

    storage_options = {
        "aws_access_key_id": S3_ACCESS_KEY,
        "aws_secret_access_key": S3_SECRET_KEY,
        "aws_region": S3_REGION,
        "endpoint_url": S3_ENDPOINT_URL,
        "bucket": BUCKET_NAME,
    }
    source = "s3://rawsignal/53/54/55/56/mp11/2025/02/25/*.parquet"

    folder = "53/54/55/56/mp11/2025/02/25/"

    files = get_files_in_folder(folder, storage_options)
    length = get_file_len(files[0], storage_options)

    logger.info(f"Here is {len(files)} files with total length of {length} rows each")

    parts_arr = []
    for i in tqdm(range(samples_number)):
        df = (
            # Scan the file on S3
            pl.scan_parquet(f"s3://{storage_options['bucket']}/{files[i]}",
                            storage_options=storage_options)
            # .with_row_index("row_index")
            .tail(data_len)
            # .filter(pl.col("id") > 100)
            # .filter(pl.tail(3))
            # Select only the columns we need
            # .select("U1")
            # Collect the data
            .collect()
        )
        # print(df['U1'].to_list())
        parts_arr.append([df['U1'].to_list()])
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
    logger.info(f"Dimension reduction done")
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
    logger.info(f"Dimension reduction done")
    return x, y, z, data_pca


class StaticDataCollector:
    def __init__(self):
        self.saved_data = []
        self.classes_names = []
        self.classes_numbers = []
        self.data_shape = []
        self.data_len = None
        self.samples_count = None
        self.storage_options = None
        self.filename = "gathere_data/saved_data.txt"
        self.gathered_data = None
        self.gather_data_thread = None
        self.data_queue = None
        self.load_status = None
        self.been_loaded = False
        self.data_for_save = None
        self.timestamps_for_save = None
        self.data_len_new = None
        self.samples_count_len = None
        self.total_files = None
        self.folders_info = None

    def return_data(self):
        if self.gathered_data is None:
            return False
        temp_copy = self.gathered_data.copy()
        self.gathered_data = None
        return temp_copy

    def start_load_data(self, gather_full: bool, data_len, samples_count, aws_creds, re_download=False):
        if not self.been_loaded or re_download:
            logger.info("Start download...")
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
                    data_generator = get_data_for_last_n_mins(gather_full, data_len, samples_count,
                                                              aws_creds["folders"], storage_options, aws_creds)
                    for progress, data, new_folders in data_generator:
                        self.load_status = progress
                        self.data_queue.put((progress, data, new_folders))

                    self.load_status = {"result": True, "message": "Ready! Wait a second"}
                    self.data_queue.put((None, None, None))
                    logger.info(f"Finished loading data")
                except Exception as e:
                    self.load_status = {"result": False, "message": f"Error! : {e}"}
                    logger.error(f"Worker thread exception: {e}")

            self.gather_data_thread = threading.Thread(target=worker, daemon=True)
            self.gather_data_thread.start()

    def get_loading_status(self):
        if self.data_queue is None:
            return {"result": False, "message": "Waiting for data loading."}

        if not self.gather_data_thread.is_alive() and self.data_queue.empty():
            return {"result": True, "message": "Data loading complete. LearningModel.", "progress": 100}

        try:
            progress, data, new_folders = self.data_queue.get(block=False)
            logger.info(f"Worker thread progress: {progress}")
            if progress is None:
                return {"result": True, "message": "Data loading complete."}
            elif isinstance(progress, str) and progress == "Error!":
                return {"result": False, "message": "Error during loading"}
            else:
                self.saved_data = data
                self.folders_info = new_folders
                return {"result": False, "message": "Loading", "progress": int(progress)}
        except queue.Empty:
            if self.load_status and type(self.load_status) == int:
                return {"result": False, "message": "Loading", "progress": int(self.load_status)}
            elif type(self.load_status) == dict:
                return self.load_status
            elif self.load_status is not None:
                return {"result": False, "message": "Loading", "progress": int(self.load_status)}
            else:
                return {"result": False, "message": "Error! Waiting to connect!"}


    def gather_data(self, data_len: int, lines_number: int, samples_count: int, cluster_count: int, clusterisator: str,
                    aws_creds: dict,
                    feature_flags: list = [True, True, True, True, True, True, True]):
        
        self.data_shape = [len(aws_creds["folders"]), data_len]

        storage_options = {
            "aws_access_key_id": aws_creds["aws_access_key_id"],
            "aws_secret_access_key": aws_creds["aws_secret_access_key"],
            "aws_region": aws_creds["aws_region"],
            "endpoint_url": aws_creds["endpoint_url"],
            "bucket": aws_creds["bucket"],
        }
        self.data_len = data_len
        self.samples_count = samples_count

        features_arr = []
        part_len = 10
        add_load_colors = []
        add_load_array = []
        self.data_for_save = []
        self.timestamps_for_save = []
        spectr_array = []
        data_to_save = []
        for _ in self.saved_data[0]:
            add_load_array.append([])

        time_load_array = []
        saved_data_temp = self.saved_data.copy()
        saved_data_temp.reverse()

        for _ in saved_data_temp:
            self.data_for_save.append([])

        for data_number, item in tqdm(enumerate(saved_data_temp)):
            temp_features = []
            data_to_save_temp = []
            self.timestamps_for_save.append(item[0][0])
            for numb, lst in enumerate(item):
                self.data_for_save[data_number].append(lst[1])
                squared = [x ** 2 for x in lst[1]]
                mean_squared = sum(squared) / len(squared)
                # Step 3: Take the square root of the mean
                rms = math.sqrt(mean_squared)

                add_load_array[numb].extend([rms] * part_len)
                temp_arr = np.array(lst[1])
                if numb == 0:
                    time_load_array.append(lst[0][0].strftime("%d/%m/%Y %H:%M:%S"))
                for _ in range(1, part_len):
                    time_load_array.append("")
                if feature_flags[0]:  # mean_temp
                    mean_temp = get_percentile(temp_arr, 50)
                    temp_features.append(mean_temp)
                if feature_flags[1]:  # q80
                    q80 = sum(temp_arr)
                    temp_features.append(q80)
                if feature_flags[2]:  # q90
                    freq = get_spectre(temp_arr)
                    amp = get_amplitude(freq)
                    temp_features.append(amp)
                if feature_flags[3]:  # q95
                    q95 = get_percentile(temp_arr, 95)
                    temp_features.append(q95)
                if feature_flags[4]:  # std
                    std = get_std(temp_arr)
                    temp_features.append(std)
                if feature_flags[5]:  # trend
                    trend = get_trend(temp_arr)
                    temp_features.extend(trend)
                if feature_flags[6]:  # amplitude
                    N = len(lst[0])
                    dt = lst[0][1].timestamp() - lst[0][0].timestamp()
                    freqs = np.fft.fftfreq(N, d=dt)      # frequency bins
                    fft_vals = np.fft.fft(temp_arr)
                    #fft_vals = np.abs(fft_vals) / N
                    fft_vals = np.abs(fft_vals)
                    fft_vals = fft_vals.tolist()

                    temp_features.extend(fft_vals[0: lines_number])
                
                N = len(lst[0])
                dt = lst[0][1].timestamp() - lst[0][0].timestamp()
                freqs = np.fft.fftfreq(N, d=dt)      # frequency bins
                fft_vals = np.fft.fft(temp_arr)
                #fft_vals = np.abs(fft_vals) / N
                fft_vals = np.abs(fft_vals)
                fft_vals = fft_vals.tolist()
                data_to_save_temp.append(fft_vals[0: lines_number])
                
                for mqtt_val in lst[2]:
                    
                    temp_features.append(mqtt_val)
                    mqtt_vals_temp = []
                    for i in range(len(data_to_save_temp[-1])):
                        mqtt_vals_temp.append(sys.float_info.min)
                    mqtt_vals_temp[0] = mqtt_val
                    data_to_save_temp.append(mqtt_vals_temp)

            spectr_array.append(np.array(temp_features))
            features_arr.append(np.array(temp_features))
            data_to_save.append(data_to_save_temp)
        features_arr = np.array(features_arr, dtype="object")
        # print(features_arr.shape)
        x, y, data_pca = dimential_reduxing_2d(features_arr)
        x_3d, y_3d, z_3d, psa = dimential_reduxing_3d(features_arr)
        clusters_numers = cluster_count
        # clustering = MeanShift(bandwidth=5).fit(data_pca)
        if clusterisator == "MeanShift":
            clustering = MeanShift(bandwidth=5).fit(data_pca)
        if clusterisator == "KMeans":
            clustering = KMeans(n_clusters=clusters_numers, random_state=0, n_init="auto").fit(data_pca)
        if clusterisator == "AgglomerativeClustering":
            clustering = AgglomerativeClustering(n_clusters=clusters_numers).fit(data_pca)
        if clusterisator == "HDBSCAN":
            clustering = HDBSCAN(min_cluster_size=20).fit(data_pca)
        if clusterisator == "SpectralClustering":
            try:
                with open(f'{clusterisator}.pickle', 'rb') as f:
                    clustering = pickle.load(f)
                    clustering.fit_predict(data_pca)
            except:
                clustering = SpectralClustering(n_clusters=clusters_numers, assign_labels='discretize',
                                                random_state=0).fit(
                    data_pca)
        # with open(f'{clusterisator}.pickle', 'wb') as f:
        #    pickle.dump(clustering, f)
        colors = list(clustering.labels_)
        max_val = max(colors)
        colors[:] = [x if x != -1 else max_val + 1 for x in colors]
        for number in range(len(add_load_array)):
            add_load_array[number] = [float(i) / max(add_load_array[number]) for i in add_load_array[number]]
            add_load_array[number] = [x + number * 2 for x in add_load_array[number]]

        list_colors = []
        add_load_colors = []
        for color in colors:
            for _ in range(part_len):
                add_load_colors.append(int(color))
            list_colors.append(int(color))
        self.classes_names = list_colors
        # print(set(colors))

        add_x_arr = list(range(0, len(add_load_colors), 1))

        spectr_array = np.array(spectr_array)
        spectr_array = spectr_array.tolist()

        for number in range(len(spectr_array)):
            spectr_array[number] = [float(i) / max(spectr_array[number]) for i in spectr_array[number]]
            # spectr_array[number] = [x+number*2 for x in spectr_array[number]]
        print("Finished gather data")
        logger.info("Finished gather data")
        self.data_for_save = data_to_save
        self.gathered_data = {
            "time_load_array": time_load_array,
            "add_load_data": add_load_array,
            "add_load_colors": add_load_colors,
            "data_to_save": data_to_save,
            "add_x_arr": add_x_arr,
            "spectr_array": spectr_array,
            "2d_data_X": x,
            "2d_data_Y": y,
            "3d_data_X": x_3d,
            "3d_data_Y": y_3d,
            "3d_data_Z": z_3d,
            "classes": list_colors,
            "folders_info": self.folders_info,
        }

    def set_classes(self, new_classes, new_classes_numbers):
        self.classes_names = new_classes

    def save_data(self):
        index = 0
        for class_name, data in zip(self.classes_names, self.data_for_save):
            temp_timestamps = []
            for item in self.timestamps_for_save[index]:
                if type(item) == list:
                    temp_timestamps.append([str(item[0])])
                else:
                    temp_timestamps.append([str(item.timestamp())])

            num_rows = len(data)
            num_cols = len(data[0])
            temp_obj = {
                "id": str(hash(time.time())),
                "data": data,
                "timestamps": temp_timestamps,
                "size": (num_rows, num_cols),
                "class": class_name,
                "date": self._get_current_date(),
                "eng_name": "Static data",
                "client_name": "Server"
            }
            with open(self.filename, mode='a', encoding='utf-8') as myfile:
                myfile.write('\n'.join([json.dumps(temp_obj)]) + '\n')
            index += 1
        logger.info(f"Finished saving data")

    def clear_data(self):
        os.remove(self.filename)

    def _get_current_date(self) -> datetime:
        return datetime.today().strftime('%d-%m-%Y %H:%M')

    def get_list_of_data(self):
        data = []
        if not os.path.isfile(self.filename):
            return []
        f = open(self.filename, 'r')

        # display content of the file
        for x in f.readlines():
            data.append(x)

        # close the file
        f.close()

        out_data = []
        for item in data:
            temp_dict = json.loads(item)
            del temp_dict["data"]
            out_data.append(temp_dict)
        return out_data

    def get_list_of_data_full(self):
        data = []
        if not os.path.isfile(self.filename):
            return []
        f = open(self.filename, 'r')

        # display content of the file
        for x in f.readlines():
            data.append(x)

        # close the file
        f.close()

        out_data = []
        for item in data:
            temp_dict = json.loads(item)
            out_data.append(temp_dict)
        return out_data


if __name__ == '__main__':

    path = "/run/media/karl/40e2defa-38f8-4917-be03-71ec9b6005d7/all_fedot/liman/!DataSet/vibration.csv"
    data = read_data(path, 1500, 300)
    features_arr = []
    for item in tqdm(data):
        temp_features = []
        for lst in item:
            temp_arr = np.array(lst)
            mean_temp = get_percentile(temp_arr, 50)
            q80 = get_percentile(temp_arr, 80)
            q90 = get_percentile(temp_arr, 90)
            q95 = get_percentile(temp_arr, 95)
            std = get_std(temp_arr)
            trend = get_trend(temp_arr)

            freq = get_spectre(temp_arr)
            temp_features.extend([mean_temp, q80, q90, q95, std, trend[0], trend[1]])
            temp_features.extend(freq)
        features_arr.append(np.array(temp_features))
    features_arr = np.array(features_arr)

    x, y, data_pca = dimential_reduxing_2d(features_arr)

    from sklearn.cluster import MeanShift

    from sklearn.cluster import KMeans, AgglomerativeClustering

    # clustering = MeanShift(bandwidth=5).fit(data_pca)
    clusters_numers = 2
    # clustering = KMeans(n_clusters=clusters_numers, random_state=0, n_init="auto").fit(data_pca)
    clustering = AgglomerativeClustering(n_clusters=clusters_numers).fit(data_pca)

    colors = list(clustering.labels_)
    colors_vars = ["red", "green", "blue", "yellow", "pink", "black", "orange", "purple", "beige", "brown", "gray",
                   "cyan", "magenta"]
    colors_1 = []
    for item in colors:
        colors_1.append(colors_vars[item])

    colors_1 = np.array(colors_1)

    # colors[0] = 1
    plt.scatter(x, y, color=colors_1)
    plt.colorbar()
    plt.show()

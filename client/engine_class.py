import random
from typing import List

import awswrangler as wr
import boto3
import numpy as np
import pandas as pd
import pyarrow.parquet as pq
import polars as pl
import s3fs
from fedot_ind.api.main import FedotIndustrial
from fedot_ind.api.utils.data import init_input_data
from fedot_ind.tools.loader import DataLoader



def get_freq(data_list):
    acc_spectrum = np.fft.fft(data_list)
    return acc_spectrum.real


def get_files_in_folder(folder, storage_options):
    try:
        s3_client = boto3.client(
            "s3",
            aws_access_key_id=storage_options["aws_access_key_id"],
            aws_secret_access_key=storage_options["aws_secret_access_key"],
            region_name=storage_options["aws_region"],
            endpoint_url=storage_options["endpoint_url"],
        )
        if folder.startswith(f's3://{storage_options["bucket"]}/'):
            folder = folder[len(f's3://{storage_options["bucket"]}/'):]

        response = s3_client.list_objects_v2(Bucket=storage_options["bucket"], Prefix=folder)
        files = response.get("Contents", [])

        files_names = []
        for file in files:
            files_names.append(file["Key"])

        return files_names

    except Exception as e:
        print(f"Error listing files in {folder}: {str(e)}")
        return []


'''
"id": 0,
        "name": "5АИР.29102024.а",
        "url": f"{get_ip()}:8667",
        "system_status": "Online",
        "status": "Good",
        "current_data": [],
        "spectr": [[1, 20, 30], [20, 1, 60], [30, 60, 1]]
        storage_options = {
        "aws_access_key_id": ACCESS_KEY,
        "aws_secret_access_key": SECRET_KEY,
        "aws_region": S3_REGION,
        "endpoint_url": S3_ENDPOINT,
    }
'''


class EngineUnit():
    def __init__(self,
                 general_system_id: int = None,
                 name: str = None,
                 data_len: int = 1500,
                 model_name: str = None,
                 classes_names: dict = {},
                 model_params: dict = {},
                 s3_access_key: str = None,
                 s3_secret_key: str = None,
                 s3_region: str = None,
                 s3_endpoint: str = None,
                 s3_bucket: str = None,
                 s3_sources: List[str] = [],
                 mqtt: str = None,
                 mqtt_port: str = None,
                 mqtt_password: str = None,
                 mqtt_username: str = None,
                 topic: str = None, mqtt_data_field=None) -> None:

        self.general_system_id: int = general_system_id
        self.name: str = name
        self.data_len: int = data_len
        self.model_name: str = model_name
        self.classes_names: List[str] = classes_names
        self.model_params: dict = model_params
        # s3 info
        self.s3_access_key: str = s3_access_key
        self.s3_secret_key: str = s3_secret_key
        self.s3_region: str = s3_region
        self.s3_endpoint: str = s3_endpoint
        self.s3_bucket: str = s3_bucket
        self.s3_sources: List[str] = s3_sources
        # current dynamic states
        self.current_class_for_data_collection: str = "default"

        self.current_status_class: int = 0
        self.current_status: str = "No data yet"
        self.current_data: List[List[float]] = []
        self.spectr_data: List[List[float]] = []
        self.system_status: str = "In procces of creation..."

        self.mqtt: str = mqtt
        self.mqtt_port: str = mqtt_port
        self.mqtt_password: str = mqtt_password
        self.mqtt_username: str = mqtt_username
        self.mqtt_data_field: str = mqtt_data_field
        self.topic: str = topic

    def check_data_before_start(self) -> bool | str:
        out_str: str = ""

        if self.general_system_id is None:
            out_str += "Set general id! "

        if self.name is None:
            out_str += "Set name! "
            self.current_status = "No name!"

        if self.data_len is None:
            out_str += "Set data length! "
            self.current_status = "No data lenght!"

        if self.model_name is None:
            out_str += "Set model name! "
            self.current_status = "No model name!"

        if not self.classes_names:
            out_str += "Set classes names! "
            self.current_status = "No classes names!"

        if self.s3_access_key is None:
            out_str += "Set s3 access key! "
            self.current_status = "No S3 access key!"

        if self.s3_secret_key is None:
            out_str += "Set s3 secret key! "
            self.current_status = "No S3 secret key!"

        if self.s3_endpoint is None:
            out_str += "Set s3 endpoint! "
            self.current_status = "No S3 endpoint!"

        if len(self.s3_sources) == 0:
            out_str += "Set s3 sources! "
            self.current_status = "No S3 sources!"

        if self.s3_region is None:
            out_str += "Set s3 region! "
            self.current_status = "No S3 region!"


        if self.mqtt == "":
            self.mqtt = None

        # if self.mqtt is None:
        #     out_str += "Set mqtt! "
        #
        # if self.mqtt_port is None:
        #     out_str += "Set mqtt port! "
        #
        # if self.mqtt_password is None:
        #     out_str += "Set mqtt password! "
        #
        # if self.mqtt_username is None:
        #     out_str += "Set mqtt username! "
        #
        # if self.topic is None:
        #     out_str += "Set topic! "

        if out_str != "":
            return False, out_str
        return True, out_str

    def _get_pl_data(self, source, storage_options):
        return (
            # Scan the file on S3
            pl.scan_parquet(source, storage_options=storage_options)
            # .with_row_index("row_index")
            # .filter((pl.col("row_index") >= start_index) & (pl.col("row_index") <= end_index))
            .tail(self.data_len)
            .with_columns(pl.col("ts") // (10 ** 9))
            # .filter(pl.col("id") > 100)
            # .filter(pl.tail(3))
            # Select only the columns we need
            # .select("id","value")
            # Collect the data
            .collect()
        )

    def _check_merge(self, dataframes: List[pd.DataFrame]):
        # print(dataframes)
        # print("-"*20)
        # print(dataframes[0])
        get_first_ts_vals = dataframes[0][dataframes.columns[0]][0]
        for item in dataframes:
            if abs(get_first_ts_vals - item[dataframes.columns[0]][0]) > 1000:
                return False, "Start TS isn't the same!"

        data_list = []
        keys = []
        for number, item in enumerate(dataframes):
            cols = list(item.columns)
            keys.append(number)
            data_list.append(list(item[cols[1]]))

        # print(data_list)
        return True, data_list

    def read_data_from_S3_fake(self) -> bool:

        temp_data = []
        for source in self.s3_sources:
            data = []
            for _ in range(self.data_len):
                data.append(random.uniform(0.1, 5.9))
            temp_data.append(data)

        return True, temp_data

    def read_data_from_S3(self, in_seconds) -> bool:
        def get_desired_len(folder, seconds, storage_options):
            def get_file_time_len(file, storage_options):
                source = f"s3://{storage_options['bucket']}/{file}"
                df = (
                    # Scan the file on S3
                    pl.scan_parquet(source, storage_options=storage_options)
                    # Collect the data
                    .collect()
                )
                # print(df["ts"][-1].timestamp())
                # print(df["ts"][0].timestamp())
                time_len = float(df[df.columns[0]][-1].timestamp()) - float(df[df.columns[0]][0].timestamp())
                return time_len, len(df)

            files = get_files_in_folder(folder, storage_options)

            time_len, file_len = get_file_time_len(files[-1], storage_options)

            seconds = seconds
            a = seconds / time_len
            period_len = a * file_len
            return int(period_len)

        if self.s3_bucket is None:
            self.s3_bucket = "rawdata"

        storage_options = {
            "aws_access_key_id": self.s3_access_key,
            "aws_secret_access_key": self.s3_secret_key,
            "aws_region": self.s3_region,
            "endpoint_url": self.s3_endpoint,
            "bucket": self.s3_bucket
        }

        session = boto3.Session(
            aws_access_key_id=storage_options["aws_access_key_id"],
            aws_secret_access_key=storage_options["aws_secret_access_key"],
            region_name=storage_options["aws_region"]
        )
        wr.config.s3_endpoint_url = storage_options["endpoint_url"]

        def get_file_len(file, storage_options):
            fs = s3fs.S3FileSystem(
                key=storage_options['aws_access_key_id'],
                secret=storage_options['aws_secret_access_key'],
                client_kwargs={
                    'endpoint_url': storage_options['endpoint_url'],
                    'region_name': storage_options['aws_region']
                }
            )

            parquet_files = sorted(fs.glob(f"{file}/**/*.parquet"))

            if not parquet_files:
                return 0

            last_file = parquet_files[-1]
            res = 0
            try:
                with fs.open(last_file) as f:
                    res = pq.ParquetFile(f).metadata.num_rows
            except Exception as e:
                print(f"Error processing {last_file}: {str(e)}")
                return 0

            return res

        temp_data = []
        for source in self.s3_sources:
            data_len_new = get_desired_len(source, in_seconds, storage_options)
            file_len = get_file_len(source, storage_options)

            n_files_to_read = data_len_new // file_len
            if n_files_to_read < 1: file_len = 1
            files = get_files_in_folder(source, storage_options)
            files.sort()
            files.reverse()
            temp_full_arr = []
            for file_numb in range(n_files_to_read):
                source_read = f"s3://{storage_options['bucket']}/{files[file_numb]}"
                try:
                    df = wr.s3.read_parquet(path=[source_read], boto3_session=session)
                    temp_full_arr.extend(df[df.columns[1]].to_list())
                except Exception as e:
                    print("Failed to read data! " + e)
            temp_data.append(temp_full_arr)

        initial_len = len(temp_data[0])
        if initial_len == 0:
            return False, "Error! Data from s3 are empty or no S3 source."

        return True, temp_data
        # except Exception as e:
        #    print(e)

    def get_dict(self) -> dict:
        result: dict = {
            "general_system_id": self.general_system_id,
            "name": self.name,
            "data_len": self.data_len,
            "model_name": self.model_name,
            "classes_names": self.classes_names,
            "current_status_class": self.current_status_class,
            "system_status": self.system_status,
            "current_status": self.current_status,
            "current_data": self.current_data,
            # s3 info
            "s3_access_key": self.s3_access_key,
            "s3_secret_key": self.s3_secret_key,
            "s3_region": self.s3_region,
            "s3_endpoint": self.s3_endpoint,
            "s3_sources": self.s3_sources,
        }

        return result

    def load_dict(self, params_dict: dict) -> None:
        self.general_system_id: int = params_dict["general_system_id"]
        self.name: str = params_dict["name"]
        self.data_len: int = params_dict["data_len"]
        if "model_name" not in params_dict:
            self.models_name: str = None
        else:
            self.models_name: str = params_dict["model_name"]
        self.classes_names: List[str] = params_dict["classes_names"]
        # s3 info
        self.s3_access_key: str = params_dict["s3_access_key"]
        self.s3_secret_key: str = params_dict["s3_secret_key"]
        self.s3_region: str = params_dict["s3_region"]
        self.s3_endpoint: str = params_dict["s3_endpoint"]
        self.s3_sources: List[str] = params_dict["s3_sources"]
        self.mqtt: str = params_dict["mqtt"]

    def update_engine(self, params_dict: dict) -> None:
        self.general_system_id: int = params_dict["general_system_id"]
        self.name: str = params_dict["name"]
        self.data_len: int = params_dict["data_len"]
        self.classes_names: List[str] = params_dict["classes_names"]
        # s3 info
        self.s3_access_key: str = params_dict["s3_access_key"]
        self.s3_secret_key: str = params_dict["s3_secret_key"]
        self.s3_region: str = params_dict["s3_region"]
        self.s3_endpoint: str = params_dict["s3_endpoint"]
        self.s3_sources: List[str] = params_dict["s3_sources"]
        self.model_name = params_dict["models_name"]
        if params_dict["mqtt"] == "":
            self.mqtt = None
            self.mqtt_port = None
            self.mqtt_password = None
            self.topic = None
            self.mqtt_username = None
        else:
            self.mqtt = params_dict["mqtt"]
            self.mqtt_port = params_dict["mqtt_port"]
            self.mqtt_password = params_dict["mqtt_password"]
            self.topic = params_dict["topic"]
            self.mqtt_username = params_dict["mqtt_username"]

    def __str__(self):
        return f"{self.general_system_id} {self.name} {len(self.current_data)}"


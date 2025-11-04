import json
from datetime import datetime

import aioboto3
import awswrangler as wr
import polars as pl
from tqdm import tqdm

from log import logger


def get_files_in_folder(folder, storage_options, max_files=None):
    try:
        session = boto3.Session(
            aws_access_key_id=storage_options["aws_access_key_id"],
            aws_secret_access_key=storage_options["aws_secret_access_key"],
            region_name=storage_options["aws_region"]
        )

        s3_client = session.client(
            "s3",
            endpoint_url=storage_options["endpoint_url"],
            config=Config(signature_version="s3v4"),
        )

        bucket = storage_options["bucket"]
        all_files = []
        paginator = s3_client.get_paginator("list_objects_v2")
        pages = paginator.paginate(Bucket=bucket, Prefix=folder)

        for page in pages:
            files = page.get("Contents", [])
            if files:
                all_files.extend([file["Key"] for file in files])
                if max_files is not None and len(all_files) >= max_files:
                    all_files = all_files[:max_files]
                    break

        logger.info(f"Found {len(all_files)} files in {folder}")
        return all_files

    except Exception as e:
        logger.error(f"Error listing files in {folder}: {e}")
        return []


def datetime_converter(o):
    if isinstance(o, datetime):
        return o.strftime("%Y-%m-%d %H:%M:%S")


async def get_n_files_in_folder(folder: str, storage_options: dict, max_files: int = 50):
    folder = folder.lstrip('/').rstrip('/') + '/'

    session = aioboto3.Session(
        aws_access_key_id=storage_options["aws_access_key_id"],
        aws_secret_access_key=storage_options["aws_secret_access_key"],
        region_name=storage_options["aws_region"]
    )

    s3_options = {
        'aws_access_key_id': storage_options["aws_access_key_id"],
        'aws_secret_access_key': storage_options["aws_secret_access_key"],
        'aws_region': storage_options["aws_region"],
        'endpoint_url': storage_options.get("endpoint_url")
    }
    total_size = 0
    async with session.client('s3', endpoint_url=storage_options.get("endpoint_url")) as s3:
        paginator = s3.get_paginator('list_objects_v2')
        parquet_files = []

        async for page in paginator.paginate(Bucket=storage_options["bucket"], Prefix=folder):
            if 'Contents' in page:
                for obj in page['Contents']:
                    if obj['Key'].endswith('.parquet'):
                        parquet_files.append({
                            'Key': obj['Key'],
                            'Size': obj['Size']
                        })
                        if len(parquet_files) >= max_files:
                            break
                if len(parquet_files) >= max_files:
                    break

        results = []
        for file_info in parquet_files[:max_files]:
            try:
                df = pl.scan_parquet(
                    f"s3://{storage_options['bucket']}/{file_info['Key']}",
                    storage_options=s3_options
                ).collect()

                data = df.to_dicts()
                total_size += len(data)
                results.append({
                    "file": file_info['Key'],
                    "data": data,
                    "size": file_info['Size'],
                    "status": "success"
                })
            except Exception as e:
                results.append({
                    "file": file_info['Key'],
                    "error": str(e),
                    "status": "error"
                })

    return {
        "folder": folder,
        "files_count": len(parquet_files),
        "total_size": total_size,
        "files": results
    }


async def process_file(file: str, bucket: str, s3_options):
    try:
        df = pl.read_parquet(f"s3://{bucket}/{file}", storage_options=s3_options)
        data = [{k: datetime_converter(v) if isinstance(v, datetime) else v
                 for k, v in row.items()}
                for row in df.to_dicts()]
        return {"file": file, "data": data, "status": "success"}
    except Exception as e:
        return {"file": file, "error": str(e), "status": "error"}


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
    logger.info(f"File length: {length}")
    return length


def get_file_last_date(file, storage_options):
    source = f"s3://{storage_options['bucket']}/{file}"
    df = (
        # Scan the file on S3
        pl.scan_parquet(source, storage_options=storage_options)
        # Collect the data
        .collect()
    )
    logger.info(f"File length: {len(df)}")
    return df[df.columns[0]][0]


def get_data_for_last_n_mins(gather_full, data_len, samples, folders, aws_creds, json_data):
    storage_options = {
        "aws_access_key_id": aws_creds["aws_access_key_id"],
        "aws_secret_access_key": aws_creds["aws_secret_access_key"],
        "aws_region": aws_creds["aws_region"],
        "endpoint_url": aws_creds["endpoint_url"],
        "bucket": aws_creds["bucket"],
    }
    out_samples_numer = 0
    logger.info("+++++ insode data gatherer ++++++")
    logger.info(json_data["telemetry_bucket"])
    logger.info(json_data["telemetry_folders"])
    temp_folder_telemetry = json_data["telemetry_folders"]
    # temp_folder_telemetry = []
    # for folder in temp_folder_telemetry_1:
    #     if folder != "":
    #         temp_folder_telemetry.append(folder)
    storage_options_telemetry = {
        "aws_access_key_id": aws_creds["aws_access_key_id"],
        "aws_secret_access_key": aws_creds["aws_secret_access_key"],
        "aws_region": aws_creds["aws_region"],
        "endpoint_url": aws_creds["endpoint_url"],
        "bucket": json_data["telemetry_bucket"],
    }

    data_len_new = None
    total_files = None
    parts_arr = []
    files = get_files_in_folder(folders[0], storage_options)
    # samples_seconds_len, _ = get_file_time_len(files[-1], storage_options)

    new_folders = []
    for folder_number, folder in enumerate(folders):
        data_len_new = get_desired_len(folder, data_len, storage_options)
        new_folders.append({"name": str(folder)})
        logger.info(f"Processing folder: {folder}")
        parts_arr.append([])
        if samples == -1:
            files = get_files_in_folder(folder, storage_options)
        else:
            files = get_files_in_folder(folder, storage_options, samples)

        samples_seconds_len, _ = get_file_time_len(files[-1], storage_options)
        length = get_file_len(files[0], storage_options)
        files.sort()
        files.reverse()
        logger.info(f"Found {len(files)} files with {length} rows each")

        session = boto3.Session(
            aws_access_key_id=aws_creds["aws_access_key_id"],
            aws_secret_access_key=aws_creds["aws_secret_access_key"],
            region_name=aws_creds["aws_region"]
        )
        wr.config.s3_endpoint_url = aws_creds["endpoint_url"]
        full_data = []
        full_timestamps_data = []
        total_files = len(files)
        new_folders[folder_number]["total_files"] = total_files
        for i in tqdm(range(total_files), desc="Loading data"):
            temp_file = files[i]
            source = f"s3://{storage_options['bucket']}/{temp_file}"
            try:
                df = wr.s3.read_parquet(path=[source], boto3_session=session)
                temp_full_arr = df[df.columns[1]].to_list()
                temp_timestamps_arr = df[df.columns[0]].to_list()
                full_len = len(temp_full_arr)
                if gather_full:
                    step = full_len - 1
                else:
                    step = data_len
                full_data.extend(temp_full_arr)
                full_timestamps_data.extend(temp_timestamps_arr)
                data_batch = [temp_full_arr[0: data_len]]
                parts_arr[folder_number].append([temp_timestamps_arr[0: step], temp_full_arr[0: step]])
                progress = (i + 1) / total_files * 100
                yield progress, [], None
            except Exception as e:
                logger.error(f"Error reading file {temp_file}: {e}")
                progress = (i + 1) / total_files * 100
                yield progress, [], None
        new_folders[folder_number]["data_len_new"] = data_len_new
        new_folders[folder_number]["samples"] = len(parts_arr[folder_number])
        new_folders[folder_number]["samples_seconds_len"] = samples_seconds_len
        samples_number = (len(full_data) // data_len_new) - 1
        parts_arr[folder_number] = []
        for i in range(0, samples_number*data_len_new, data_len_new):
            if i + data_len_new < len(full_data):
                parts_arr[folder_number].append([full_timestamps_data[i:i + data_len_new], full_data[i:i + data_len_new]])
        new_folders[folder_number]["samples"] = len(parts_arr[folder_number])
        
    
    mqtt_vals = []
    for telemetry_folder in temp_folder_telemetry:
        if len(telemetry_folder) != 0:
            files = get_files_in_folder(telemetry_folder, storage_options_telemetry)
            for file in files:
                source = f"s3://{storage_options_telemetry['bucket']}/{file}"
                df = (
                    # Scan the file on S3
                    pl.scan_parquet(source, storage_options=storage_options_telemetry)
                    # Collect the data
                    .collect()
                )
                temp_full_arr_telemetry = df[df.columns[1]].to_list()
                time_list_telemetry = df[df.columns[0]].to_list()
                for telemetry_number in range(len(temp_full_arr_telemetry)):
                    format_string = "%Y-%m-%d %H:%M:%S"
                    time_list_telemetry[telemetry_number] = datetime.strptime(time_list_telemetry[telemetry_number], format_string)
                mqtt_vals.append([time_list_telemetry, temp_full_arr_telemetry])
    
    min_len = len(parts_arr[0])
    for item in parts_arr:
        if len(item) < min_len:
            min_len = len(item)
    new_parts_arr = []
    for line in range(min_len):
        new_parts_arr.append([])
        for col in range(len(parts_arr)):
            temp_mqtt_vals_for_sample = []
            current_time = parts_arr[col][line][0][0].timestamp()
            for mqtt_data in mqtt_vals:
                current_min_dist = abs(current_time - mqtt_data[0][0].timestamp())
                current_val = mqtt_data[1][0]
                prev_val = mqtt_data[1][0]
                for mqtt_number in range(len(mqtt_data[0])):
                    temp_min_dist = abs(current_time - mqtt_data[0][mqtt_number].timestamp())
                    if temp_min_dist < current_min_dist:
                        current_min_dist = temp_min_dist
                        prev_val = current_val
                        current_val = mqtt_data[1][mqtt_number]
                        
                temp_mqtt_vals_for_sample.append((current_val+prev_val)/2)
                logger.info(f"Current time: {current_time}, MQTT value: {current_val}")
            temp_data = parts_arr[col][line]
            temp_data.append(temp_mqtt_vals_for_sample)
            new_parts_arr[-1].append(parts_arr[col][line])
    logger.info("Finished loading data")
    yield 100, new_parts_arr, new_folders
    return 100, new_parts_arr, new_folders


import boto3
from botocore.config import Config


def list_and_save_s3_files(storage_options, s3_path, output_file="s3_file_list2.txt"):
    try:
        session = boto3.Session(
            aws_access_key_id=storage_options['aws_access_key_id'],
            aws_secret_access_key=storage_options['aws_secret_access_key'],
            region_name=storage_options['aws_region']
        )

        s3_client = session.client('s3', endpoint_url=storage_options['endpoint_url'],
                                   config=Config(signature_version='s3v4'))

        bucket_name = storage_options['bucket']

        continuation_token = None

        with open(output_file, "w") as f:
            while True:
                list_kwargs = {
                    'Bucket': bucket_name,
                    'Prefix': s3_path,
                }
                if continuation_token:
                    list_kwargs['ContinuationToken'] = continuation_token

                response = s3_client.list_objects_v2(**list_kwargs)

                if 'Contents' in response:
                    for obj in response['Contents']:
                        file_name = obj['Key']
                        f.write(f"{file_name}\n")

                if not response.get('IsTruncated'):
                    break

                continuation_token = response.get('NextContinuationToken')

        print(f"File list saved to {output_file}")

    except Exception as e:
        print(f"Error listing files in S3: {e}")

def get_file_time_len(file, storage_options):
    source = f"s3://{storage_options['bucket']}/{file}"
    df = (
        # Scan the file on S3
        pl.scan_parquet(source, storage_options=storage_options)
        # Collect the data
        .collect()
    )
    logger.info(f"File length: {len(df)}")
    if type(df[df.columns[0]][-1]) is not datetime:
        format_string = "%Y-%m-%d %H:%M:%S"
        start = datetime.strptime(df[df.columns[0]][0], format_string)
        end = datetime.strptime(df[df.columns[0]][-1], format_string)
    else:
        start = df[df.columns[0]][0]
        end = df[df.columns[0]][-1]
    print(start)
    print(end)
    time_len = float(end.timestamp()) - float(start.timestamp())


    return time_len, len(df)

def get_desired_len(folder, seconds, storage_options):
    files = get_files_in_folder(folder, storage_options)
    print(f"Found {len(files)} files in {folder}")
    time_len, file_len = get_file_time_len(files[-1], storage_options)
    print(f"Time length of the file: {time_len} seconds, file length: {file_len} rows")
    seconds = seconds
    if len(files) == 1:
        return 1
    a = seconds/time_len
    period_len = a*file_len
    return int(period_len)

if __name__ == "__main__":
    S3_ACCESS_KEY = "wekamXH4sR8Eu8ZjX5Vq"
    S3_SECRET_KEY = "6e7GTTla0R1zuwpEoph16wPRrKirC5wcGmsL4DDI"
    S3_ENDPOINT_URL = "http://172.16.15.100:9010"
    BUCKET_NAME = "rawdata"
    BUCKET_NAME = "telemetry"
    S3_REGION = "ru-1"

    storage_options = {
        "aws_access_key_id": S3_ACCESS_KEY,
        "aws_secret_access_key": S3_SECRET_KEY,
        "aws_region": S3_REGION,
        "endpoint_url": S3_ENDPOINT_URL,
        "bucket": BUCKET_NAME,
    }
    temp_folder_telemetry = ["59/60/61/294/mp244/2025/06/19"]

    s3_path_to_list = '59/60/61/62/mp16'
    s3_path_to_list = "59/60/61/294/mp244/2025/06/19"
    seconds = 10
    # list_and_save_s3_files(storage_options, s3_path_to_list)
    lent = get_desired_len(s3_path_to_list, seconds, storage_options)
    print(lent)
    files = get_files_in_folder(s3_path_to_list, storage_options)


    session = boto3.Session(
            aws_access_key_id=storage_options["aws_access_key_id"],
            aws_secret_access_key=storage_options["aws_secret_access_key"],
            region_name=storage_options["aws_region"]
        )
    

    for file in files:
        print(file)
        source = f"s3://{storage_options['bucket']}/{file}"
        print(source)
        df = (
            # Scan the file on S3
            pl.scan_parquet(source, storage_options=storage_options)
            # Collect the data
            .collect()
        )
        temp_full_arr = df[df.columns[1]].to_list()
        time_list = df[df.columns[0]].to_list()
        for i in range(len(temp_full_arr)):
            print(time_list[i], temp_full_arr[i])


    

    # source = "s3://rawsignal/53/54/55/56/mp11/2025/02/25"
    # # folders = ["59/60/61/62/mp16", "59/60/61/62/mp17"]
    # folders = ["/53/54/55/56/mp11/2025/02/25" ,]
    # data = get_data_for_last_n_mins(10, 1500, 50, folders, storage_options)
    # while(True):
    #     progress, data_batch = next(data)
    #     print(progress, type(data_batch))

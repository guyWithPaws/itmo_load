import asyncio
import datetime
import os
import zipfile
from io import BytesIO

import boto3
import pandas as pd
import pyarrow as pa
import pyarrow.parquet as pq
from aiobotocore.session import get_session

from log import logger

from database.models import EngineUnit, Stanks


class AsyncS3Saver:
    def __init__(self, filename="samples.parquet", save_folder="results", bucket="airesults", models_save_folder="",
                 S3_ACCESS_KEY="wekamXH4sR8Eu8ZjX5Vq",
                 S3_SECRET_KEY="6e7GTTla0R1zuwpEoph16wPRrKirC5wcGmsL4DDI",
                 S3_ENDPOINT_URL="http://172.16.15.100:9010",
                 S3_REGION="ru-1"):

        self.res_filename = filename
        self.result_save_folder = save_folder
        self.models_save_folder = models_save_folder
        self.bucket = bucket

        self.session = get_session()
        self.s3_config = {
            "aws_access_key_id": S3_ACCESS_KEY,
            "aws_secret_access_key": S3_SECRET_KEY,
            "endpoint_url": S3_ENDPOINT_URL,
            "region_name": S3_REGION
        }

    async def _get_s3_client(self):
        return self.session.create_client("s3", **self.s3_config)

    async def save_results(self, results):
        try:
            table = pa.Table.from_pandas(pd.DataFrame(results))
            buffer = BytesIO()
            pq.write_table(table, buffer)
            buffer.seek(0)

            async with await self._get_s3_client() as client:
                s3_path = f"{self.result_save_folder}/{self.res_filename}"
                await client.put_object(
                    Bucket=self.bucket,
                    Key=s3_path,
                    Body=buffer.getvalue()
                )
            logger.info(f"Данные успешно сохранены в s3://{self.bucket}/{s3_path}")

        except Exception as e:
            logger.error(f"Ошибка при сохранении результатов: {str(e)}")

    async def _zip_directory(self, directory_path):
        zip_buffer = BytesIO()
        with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zipf:
            for root, _, files in os.walk(directory_path):
                for file in files:
                    file_path = os.path.join(root, file)
                    arcname = os.path.relpath(file_path, directory_path)
                    zipf.write(file_path, arcname)
        zip_buffer.seek(0)
        return zip_buffer

    async def save_model(self, model_name, s3_target_name=None):
        try:
            if not s3_target_name:
                s3_target_name = f"{model_name}.zip"

            if not s3_target_name[-4:] == ".zip":
                s3_target_name = f"{s3_target_name}.zip"

            model_dir = os.path.join("models", model_name)

            if not os.path.isdir(model_dir):
                raise ValueError(f"Model directory not found: {model_dir}")

            zip_buffer = await self._zip_directory(model_dir)
            save_way = ""
            if self.models_save_folder == "":
                save_way = s3_target_name
            else:
                save_way = f"{self.models_save_folder}/{s3_target_name}"
            async with await self._get_s3_client() as client:
                await client.put_object(
                    Bucket=self.bucket,
                    Key=f"{save_way}",
                    Body=zip_buffer.getvalue()
                )
            logger.info(f"Модель сохранена в s3://{self.bucket}/{save_way}")
            return True

        except Exception as e:
            logger.error(f"Ошибка при сохранении модели: {str(e)}")
            return False

    async def check_saved(self):
        try:
            session = boto3.session.Session()
            s3 = session.client(
                service_name='s3',
                aws_access_key_id=self.s3_config["aws_access_key_id"],
                aws_secret_access_key=self.s3_config["aws_secret_access_key"],
                endpoint_url=self.s3_config["endpoint_url"],
            )
            self.bucket = "aimodels"

            response = s3.list_buckets()
            buckets = response['Buckets']

            for bucket in buckets:
                print(f"Bucket Name: {bucket['Name']}")

            response = s3.list_objects_v2(Bucket=self.bucket)

            if 'Contents' in response:
                print(f"Файлы в bucket '{self.bucket}':")
                for obj in response['Contents']:
                    print(f"- {obj['Key']} (размер: {obj['Size']} bytes)")
            else:
                print(f"Bucket '{self.bucket}' пуст или не существует")

            s3.close()
        except Exception as e:
            print(e)

    async def save_engine_status(self, engine: EngineUnit):
        try:
            table = pa.Table.from_pandas(pd.DataFrame(
                {
                    "time": [datetime.datetime.now()],
                    "status": [engine.status],
                    "name": [engine.name],
                    "data_read_way": [engine.s3_endpoint]
                },
                index=[0]
            ))
            buffer = BytesIO()
            pq.write_table(table, buffer)
            buffer.seek(0)
            async with await self._get_s3_client() as client:
                s3_path = f"{self.result_save_folder}/engine_{datetime.datetime.now().strftime('%Y%m%d_%H%M%S')}_{self.res_filename}"
                await client.put_object(
                    Bucket=self.bucket,
                    Key=s3_path,
                    Body=buffer.getvalue()
                )
                logger.info(f"Данные об engines успешно сохранены в s3://{self.bucket}/{s3_path}")

        except Exception as e:
            logger.error(f"Ошибка при сохранении результатов об engines: {str(e)}")

    async def save_stank_status(self, stank: Stanks):
        try:
            table = pa.Table.from_pandas(pd.DataFrame({"time": [datetime.datetime.now()], "status": [stank.status], "name": [stank.name]}, index=[0]))
            buffer = BytesIO()
            pq.write_table(table, buffer)
            buffer.seek(0)

            async with await self._get_s3_client() as client:
                s3_path = f"{self.result_save_folder}/stank_{datetime.datetime.now()}_{self.res_filename}"
                await client.put_object(
                    Bucket=self.bucket,
                    Key=s3_path,
                    Body=buffer.getvalue()
                )
                logger.info(f"Данные о stanks успешно сохранены в s3://{self.bucket}/{s3_path}")
        except Exception as e:
            logger.error(f"Ошибка при сохранении результатов об stanks: {str(e)}")

async def main():
    s3 = AsyncS3Saver()
    #
    # await asyncio.gather(
    #     s3.save_results(res),
    #     s3.save_model("2025-01-27_15-04-09_pipeline_saved")
    # )
    await s3.check_saved()


if __name__ == "__main__":
    asyncio.run(main())
    pass

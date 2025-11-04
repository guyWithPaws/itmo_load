import json
import os
import shutil
from typing import List

from s3_saver import AsyncS3Saver


class ModelClass:
    def __init__(self, model_name: str, description: str = None, model_good_name: str = None,
                 data_shape: List[int] = None,
                 model_classes: List[str] = None) -> None:
        self.model_name: str = model_name
        self.description: str = description
        self.data_shape: List[int] = data_shape
        self.model_classes: List[str] = model_classes
        self.model_good_name: str = model_good_name
        self.model_save_folder: str = ""
        self.s3_bucket: str = ""
        self.s3_access_key: str = ""
        self.s3_secret_key: str = ""
        self.s3_endpoint_url: str = ""
        self.s3_region: str = ""


    def save_model_context(self):
        temp_dict: dict = {
            "model_name": self.model_name,
            "model_good_name": self.model_good_name,
            "data_shape": self.data_shape,
            "description": self.description,
            "model_classes": self.model_classes,
            "model_save_folder": self.model_save_folder,
            "s3_bucket": self.s3_bucket,
            "s3_access_key": self.s3_access_key,
            "s3_secret_key": self.s3_secret_key,
            "s3_endpoint_url": self.s3_endpoint_url,
            "s3_region": self.s3_region
        }
        out_fiel = open(f"models/{self.model_name}/context", "w")
        json.dump(temp_dict, out_fiel, indent=6)

    def load_model_context(self):
        file = open(f"models/{self.model_name}/context", "r")
        temp_dict = json.load(file)
        self.model_name: str = temp_dict["model_name"]
        self.description: str = temp_dict["description"]
        self.data_shape: List[int] = temp_dict["data_shape"]
        self.model_classes: List[str] = temp_dict["model_classes"]
        self.model_good_name: str = temp_dict["model_good_name"]
        self.model_save_folder: str = temp_dict["model_save_folder"]
        self.s3_bucket: str = temp_dict["s3_bucket"]
        self.s3_access_key: str = temp_dict["s3_access_key"]
        self.s3_secret_key: str = temp_dict["s3_secret_key"]
        self.s3_endpoint_url: str = temp_dict["s3_endpoint_url"]
        self.s3_region: str = temp_dict["s3_region"]


class ModelList:
    def __init__(self, models_folder: str) -> None:
        self.models_folder: str = models_folder
        self.model_list: List[ModelClass] = []
        self.load_models()

    def load_models(self):
        root, dirs, files = next(os.walk(self.models_folder), ([], [], []))
        self.model_list: List[ModelClass] = []
        for folder in dirs:
            temp_model = ModelClass(folder)
            temp_model.load_model_context()
            self.model_list.append(temp_model)

    def get_model_by_name(self, model_name: str) -> ModelClass:
        for model in self.model_list:
            if model.model_name == model_name:
                return model
        return False

    def get_model_by_good_name(self, model_good_name: str) -> ModelClass:
        for model in self.model_list:
            if model.model_good_name == model_good_name:
                return model
        return False

    def delete_model_by_name(self, model_name: str):
        for model in self.model_list:
            if model.model_name == model_name:
                shutil.rmtree(f"{self.models_folder}/{model.model_name}")
                return True
        return False

    def delete_model_by_good_name(self, model_good_name: str):
        for model in self.model_list:
            if model.model_good_name == model_good_name:
                shutil.rmtree(f"{self.models_folder}/{model.model_name}")
                return True
        return False

    def get_model_list(self):
        self.load_models()
        return self.model_list

    def get_models_in_form_of_list_of_dicts(self):
        self.load_models()
        temp_of_dicts = []
        for model in self.model_list:
            temp_of_dicts.append(model.__dict__)

        return temp_of_dicts

    def add_model(self, model: dict):
        new_model = ModelClass(
            model_name=model["model_name"],
            data_shape=model["data_shape"],
            model_classes=model["model_classes"],
            description=model["description"],
            model_good_name=model["model_good_name"]
        )
        self.model_list.append(new_model)

    def update_model_in_list(self, model: dict):
        existing_model = self.get_model_by_name(model["model_name"])

        if existing_model:
            existing_model.model_good_name = model["model_good_name"]
            existing_model.model_classes = model["model_classes"]
            existing_model.description = model["description"]
            existing_model.data_shape = model["data_shape"]
            existing_model.model_save_folder = str(model["model_save_folder"])
            existing_model.s3_bucket = str(model["s3_bucket"])
            existing_model.s3_access_key = str(model["s3_access_key"])
            existing_model.s3_secret_key = str(model["s3_secret_key"])
            existing_model.s3_endpoint_url = str(model["s3_endpoint_url"])
            existing_model.s3_region = str(model["s3_region"])
            existing_model.save_model_context()

    async def save_model_in_s3(self, model: ModelClass):
        saver = AsyncS3Saver(filename=model.model_good_name, save_folder=model.model_save_folder, models_save_folder=model.model_save_folder,
                             bucket=model.s3_bucket, S3_ACCESS_KEY=model.s3_access_key,
                             S3_SECRET_KEY=model.s3_secret_key, S3_ENDPOINT_URL=model.s3_endpoint_url,
                             S3_REGION=model.s3_region)

        res = await saver.save_model(model_name=model.model_name, s3_target_name=model.model_good_name)
        return res

engines_list: ModelList = ModelList("models")

if __name__ == "__main__":
    pass

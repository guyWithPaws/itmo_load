import json

from typing import List, Optional, ClassVar
from sqlmodel import Field, Session, SQLModel, create_engine, select


class Client(SQLModel, table=True):
    __tablename__ = "clients"
    id: Optional[int] = Field(default=None, primary_key=True)
    description: str = Field(default=None,)
    name: str = Field(index=True)
    address: str = Field(index=True)
    port: str = Field()

    def to_dict(self):
        return json.loads(self.json())


class Model(SQLModel, table=True):
    __tablename__ = "models"
    id: Optional[int] = Field(default=None, primary_key=True)
    model_name: Optional[str] = Field(default="Model name")
    data_shape: Optional[str] = Field(default="data shape")
    model_classes: Optional[str] = Field(default="model_classes")
    model_good_name: Optional[str] = Field(default="model_good_name")

    def to_dict(self):
        return json.loads(self.json())


class EngineUnit(SQLModel, table=True):
    __tablename__ = "engines"
    general_system_id: int = Field(default=None, primary_key=True)
    name: str = Field(default="ServerUnit")
    data_len: int = Field()
    models_name: str = Field()
    description: str = Field(default=None)
    classes_names: Optional[str] = Field(default=None)

    s3_access_key: Optional[str] = Field(default=None)
    s3_secret_key: Optional[str] = Field(default=None)
    s3_region: Optional[str] = Field(default=None)
    s3_endpoint: Optional[str] = Field(default=None)
    s3_sources: Optional[str] = Field(default=None)

    clients: Optional[str] = Field(default=None)
    current_status_class: int = Field(default=0)
    current_status: str = Field(default="No data yet")
    current_data: Optional[str] = Field(default=None)
    spectr_data: Optional[str] = Field(default=None)
    system_status: str = Field(default="In process of creation...")
    status: str = Field(default="In process of creation...")
    spectr: str = Field(default="In process of creation...")

    s3_save_endpoint: str = Field(default="")
    s3_save_access_key: str = Field(default="")
    s3_save_secret_key: str = Field(default="")
    s3_save_region: str = Field(default="")
    s3_save_folder: str = Field(default="")
    s3_save_bucket: str = Field(default="")
    s3_save_filename: str = Field(default="")

    mqtt: str = Field(default="")
    mqtt_port: str = Field(default="")
    mqtt_password: str = Field(default="")
    mqtt_username: str = Field(default="")
    topic: str = Field(default="")
    mqtt_data_field: str = Field(default="")

    def to_dict(self):
        return json.loads(self.json())

class Stanks(SQLModel, table=True):
    __tablename__ = "stanks"

    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(default="Stank")
    description: str = Field(default=None, )
    status: str = Field(default="No data yet")
    engines: str = Field(default=None)
    good_statuses: str = Field(default=None)

    s3_save_endpoint: str = Field(default="")
    s3_save_access_key: str = Field(default="")
    s3_save_secret_key: str = Field(default="")
    s3_save_region: str = Field(default="")
    s3_save_folder: str = Field(default="")
    s3_save_bucket: str = Field(default="")
    s3_save_filename: str = Field(default="")

    def to_dict(self):
        return json.loads(self.json())
import json

from .models import EngineUnit, Client, Model, Stanks
# Импорт для создания таблиц, тот что выше нужно будет закоментить
# from models import EngineUnit, Client, Model, Stanks
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine, AsyncSession
from sqlmodel import SQLModel, select
from sqlalchemy.connectors.asyncio import asyncio

DATABASE = {}

DATABASE_URL = "sqlite+aiosqlite:///./database/engines.db"
# Адрес для создания таблиц
# DATABASE_URL = "sqlite+aiosqlite:///engines.db"

async_engine = create_async_engine(DATABASE_URL, echo=True)


async def create_db_and_tables():
    async with async_engine.begin() as conn:
        await conn.run_sync(SQLModel.metadata.create_all)


async def main():
    await create_db_and_tables()

# Создание таблиц
# asyncio.run(main())


async def get_all_clients():
    async with AsyncSession(async_engine) as session:
        result = await session.execute(select(Client))
        return result.scalars().all()


async def get_all_models():
    async with AsyncSession(async_engine) as session:
        result = await session.execute(select(Model))
        return result.scalars().all()


async def get_all_engines():
    async with AsyncSession(async_engine) as session:
        result = await session.execute(select(EngineUnit))
        return result.scalars().all()


async def get_all_stanks():
    async with AsyncSession(async_engine) as session:
        result = await session.execute(select(Stanks))
        return result.scalars().all()


async def get_client_by_id(client_id):
    async with AsyncSession(async_engine) as session:
        result = await session.get(Client, client_id)
        return result


async def get_model_by_id(model_id):
    async with AsyncSession(async_engine) as session:
        result = await session.get(Model, model_id)
        return result


async def get_engine_by_id(engine_id):
    async with AsyncSession(async_engine) as session:
        result = await session.get(EngineUnit, engine_id)
        return result


async def get_stank_by_id(stank_id):
    async with AsyncSession(async_engine) as session:
        result = await session.get(Stanks, stank_id)
        return result


async def insert_new_engine(engine: EngineUnit) -> int:
    try:
        async with AsyncSession(async_engine) as session:
            session.add(engine)
            await session.commit()
            await session.refresh()
            return engine.general_system_id
    except Exception as ex:
        print(ex)


async def insert_new_model(model: Model) -> int:
    try:
        async with AsyncSession(async_engine) as session:
            session.add(model)
            await session.commit()
            await session.refresh()
            return model.id
    except Exception as ex:
        print(ex)


async def insert_new_client(client: Model) -> int:
    try:
        async with AsyncSession(async_engine) as session:
            session.add(client)
            await session.commit()
            await session.refresh()
            return client.id
    except Exception as ex:
        print(ex)


async def insert_new_stanks(stanks: Stanks) -> int:
    try:
        async with AsyncSession(async_engine) as session:
            session.add(stanks)
            await session.commit()
            await session.refresh()
            return stanks.id
    except Exception as ex:
        print(ex)


async def update_engine(engine: EngineUnit) -> int:
    try:
        async with AsyncSession(async_engine) as session:
            result = await session.execute(
                select(EngineUnit).where(EngineUnit.general_system_id == engine.general_system_id))
            existing_engine = result.scalar_one_or_none()

            if existing_engine:
                existing_engine.general_system_id = engine.general_system_id
                existing_engine.name = engine.name
                existing_engine.description = engine.description
                existing_engine.data_len = engine.data_len
                existing_engine.models_name = engine.models_name
                existing_engine.classes_names = engine.classes_names
                existing_engine.s3_access_key = engine.s3_access_key
                existing_engine.s3_secret_key = engine.s3_secret_key
                existing_engine.s3_region = engine.s3_region
                existing_engine.s3_endpoint = engine.s3_endpoint
                existing_engine.s3_sources = engine.s3_sources
                existing_engine.clients = engine.clients
                existing_engine.current_status_class = engine.current_status_class
                existing_engine.current_status = engine.current_status
                existing_engine.current_data = engine.current_data
                existing_engine.spectr_data = engine.spectr_data
                existing_engine.system_status = engine.system_status

                existing_engine.s3_save_endpoint = engine.s3_save_endpoint
                existing_engine.s3_save_access_key = engine.s3_save_access_key
                existing_engine.s3_save_secret_key = engine.s3_save_secret_key
                existing_engine.s3_save_region = engine.s3_save_region
                existing_engine.s3_save_folder = engine.s3_save_folder
                existing_engine.s3_save_bucket = engine.s3_save_bucket
                existing_engine.s3_save_filename = engine.s3_save_filename
                existing_engine.mqtt = engine.mqtt
                existing_engine.mqtt_port = engine.mqtt_port
                existing_engine.mqtt_password = engine.mqtt_password
                existing_engine.mqtt_username = engine.mqtt_username
                existing_engine.topic = engine.topic
                existing_engine.mqtt_data_field = engine.mqtt_data_field

                await session.commit()
                return existing_engine.general_system_id
            else:
                print(f"Engine with id {engine.general_system_id} not found.")
                return None
    except Exception as ex:
        print(f"Error while updating engine: {ex}")
        return None


async def update_client(client: Client) -> int:
    try:
        async with AsyncSession(async_engine) as session:
            result = await session.execute(select(Client).where(Client.id == client.id))
            existing_client = result.scalar_one_or_none()

            if existing_client:
                existing_client.name = client.name
                existing_client.description = client.description
                existing_client.address = client.address
                existing_client.port = client.port

                await session.commit()
                return existing_client.id
            else:
                print(f"Client with id {client.id} not found.")
                return None
    except Exception as ex:
        print(f"Error while updating client: {ex}")
        return None


async def update_model(model: Model) -> int:
    try:
        async with AsyncSession(async_engine) as session:
            result = await session.execute(select(Model).where(Model.id == model.id))
            existing_model = result.scalar_one_or_none()

            if existing_model:
                existing_model.id = model.id
                existing_model.name = model.name
                existing_model.address = model.address
                existing_model.port = model.port

                await session.commit()
                return existing_model.id
            else:
                print(f"Model with id {model.id} not found.")
                return None
    except Exception as ex:
        print(f"Error while updating model: {ex}")
        return None


async def update_stank(stank: Stanks) -> int:
    try:
        async with AsyncSession(async_engine) as session:
            result = await session.execute(select(Stanks).where(Stanks.id == stank.id))
            existing_stank = result.scalar_one_or_none()
            if existing_stank:
                existing_stank.name = stank.name
                existing_stank.description = stank.description
                existing_stank.status = stank.status
                existing_stank.engines = stank.engines
                existing_stank.good_statuses = stank.good_statuses

                existing_stank.s3_save_endpoint = stank.s3_save_endpoint
                existing_stank.s3_save_access_key = stank.s3_save_access_key
                existing_stank.s3_save_secret_key = stank.s3_save_secret_key
                existing_stank.s3_save_region = stank.s3_save_region
                existing_stank.s3_save_folder = stank.s3_save_folder
                existing_stank.s3_save_bucket = stank.s3_save_bucket
                existing_stank.s3_save_filename = stank.s3_save_filename

                print(existing_stank)

                await session.commit()
                return existing_stank.id
            else:
                print(f"Stank with id {stank.id} not found.")
                return None
    except Exception as ex:
        print(f"Error while updating stank: {ex}")
        return None


async def delete_engine(engine: EngineUnit):
    try:
        async with AsyncSession(async_engine) as session:
            res = await session.execute(
                select(EngineUnit).where(EngineUnit.general_system_id == engine.general_system_id))
            await session.delete(res.scalars().first())
            await session.commit()
    except Exception as ex:
        print(f"Engine with id {engine.general_system_id} not found. + {ex}")


async def delete_client(client: Client):
    try:
        async with AsyncSession(async_engine) as session:
            res = await session.execute(select(Client).where(Client.id == client.id))
            await session.delete(res.scalars().first())
            await session.commit()
    except Exception as ex:
        print(f"Client with id {client.id} not found. + {ex}")


async def delete_model(model: Model):
    try:
        async with AsyncSession(async_engine) as session:
            res = await session.execute(select(Model).where(Model.id == model.id))
            await session.delete(res.scalars().first())
            await session.commit()
    except Exception as ex:
        print(f"Model with id {model.id} not found. + {ex}")


async def delete_stank(stank: Stanks):
    try:
        print(f"delete stank! {stank.id}")
        async with AsyncSession(async_engine) as session:
            res = await session.execute(select(Stanks).where(Stanks.id == stank.id))
            await session.delete(res.scalars().first())
            await session.commit()
    except Exception as ex:
        print(f"Stank with id {stank.id} not found. + {ex}")

import json
from typing import List

from loguru import logger

from database.database import get_all_engines, get_all_clients, insert_new_engine, insert_new_client, \
    update_client, update_engine, delete_client, delete_engine, delete_stank, get_all_stanks, \
    insert_new_stanks, update_stank
from database.models import EngineUnit, Client, Stanks
from s3_saver import AsyncS3Saver


class EnginesList:

    def __init__(self) -> None:
        self.engines_list: List[EngineUnit] = []

    def get_engines_list(self) -> List[EngineUnit]:
        return self.engines_list

    def get_engines_list_in_form_of_dict(self) -> List[dict]:
        temp_engines_list = []
        for engine in self.engines_list:
            temp_engines_list.append(engine.to_dict())
        return temp_engines_list

    def get_engine_by_ID(self, ID: int) -> dict:
        for engine in self.engines_list:
            if engine.general_system_id == ID:
                return (engine.to_dict())
        return False

    def set_engine_status(self, key: int, online: bool = False, json_data=None):
        """Устанавливает статус клиента."""
        self.engines_list[key].system_status = "Online" if online else "Offline"
        self.engines_list[key].status = json_data['status'] if online else "None"
        self.engines_list[key].current_status = json_data['status'] if online else "None"
        self.engines_list[key].current_data = json_data['current_data'] if online else []
        self.engines_list[key].spectr = json_data['spectr'] if online else []

    async def load_engines_from_DB(self):
        self.engines_list: List[EngineUnit] = await get_all_engines()
        for index, engine in enumerate(self.engines_list):
            # temp_dict['s3_sources'] = json.loads(temp_dict['s3_sources'])

            self.engines_list[index].system_status = "Online"
            self.engines_list[index].status = "No defect"
            self.engines_list[index].current_data = [[1, 20, 30], [20, 1, 60], [30, 60, 1]]
            self.engines_list[index].spectr = []

    async def add_engine(self, engine: dict):
        new_engine = EngineUnit(
            general_system_id=engine["general_system_id"],
            name=engine["name"],
            data_len=engine["data_len"],
            models_name=engine["models"],
            classes_names=json.dumps(engine["classes_names"]),
            s3_access_key=engine["s3_access_key"],
            s3_secret_key=engine["s3_secret_key"],
            s3_region=engine["s3_region"],
            s3_endpoint=engine["s3_endpoint"],
            s3_sources=json.dumps(engine["s3_sources"]),
            clients=engine["clients"],
            s3_save_endpoint=engine["s3_save_endpoint"],
            s3_save_access_key=engine["s3_save_access_key"],
            s3_save_secret_key=engine["s3_save_secret_key"],
            s3_save_region=engine["s3_save_region"],
            s3_save_folder=engine["s3_save_folder"],
            s3_save_bucket=engine["s3_save_bucket"],
            s3_save_filename=engine["s3_save_filename"],
            mqtt=engine["mqtt"],
            mqtt_port=engine["mqtt_port"],
            mqtt_password=engine["mqtt_password"],
            mqtt_username=engine["mqtt_username"],
            topic=json.dumps(engine["topic"]),
            mqtt_data_field=engine["mqtt_data_field"],
        )

        logger.info(f"Adding new engine {engine}")

        await insert_new_engine(new_engine)

    async def update_engine(self, engine: dict):
        new_engine = EngineUnit(
            general_system_id=engine["general_system_id"],
            name=engine["name"],
            description=engine["description"],
            data_len=engine["data_len"],
            models_name=engine["models"],
            classes_names=json.dumps(engine["classes_names"]),
            s3_access_key=engine["s3_access_key"],
            s3_secret_key=engine["s3_secret_key"],
            s3_region=engine["s3_region"],
            s3_endpoint=engine["s3_endpoint"],
            s3_sources=json.dumps(engine["s3_sources"]),
            clients=engine["clients"],
            s3_save_endpoint=engine["s3_save_endpoint"],
            s3_save_access_key=engine["s3_save_access_key"],
            s3_save_secret_key=engine["s3_save_secret_key"],
            s3_save_region=engine["s3_save_region"],
            s3_save_folder=engine["s3_save_folder"],
            s3_save_bucket=engine["s3_save_bucket"],
            s3_save_filename=engine["s3_save_filename"],
            mqtt=engine["mqtt"],
            mqtt_port=engine["mqtt_port"],
            mqtt_password=engine["mqtt_password"],
            mqtt_username=engine["mqtt_username"],
            topic=json.dumps(engine["topic"]),
            mqtt_data_field=engine["mqtt_data_field"],
        )

        logger.info(f"Updating engine {engine}")

        await update_engine(new_engine)

        for i, eng in enumerate(self.engines_list):
            if eng.general_system_id == new_engine.general_system_id:
                self.engines_list[i] = new_engine
                break

    async def delete_engine(self, engine: dict):
        try:
            new_engine = EngineUnit(
                general_system_id=engine["general_system_id"],
                name=engine["name"],
                data_len=engine["data_len"],
                models_name=engine["models_name"],
                classes_names=json.dumps(engine["classes_names"]),
                s3_access_key=engine["s3_access_key"],
                s3_secret_key=engine["s3_secret_key"],
                s3_region=engine["s3_region"],
                s3_endpoint=engine["s3_endpoint"],
                s3_sources=json.dumps(engine["s3_sources"]),
                clients=engine["clients"]
            )

            await delete_engine(new_engine)
            self.engines_list = [eng for eng in self.engines_list
                                 if eng.general_system_id != new_engine.general_system_id]
            logger.info(f"Deleting engine {engine}")
            return {"result": True}
        except Exception as e:
            return {"result": False, "error": e}


    async def save_engines_statuses(self):
        for engine in self.engines_list:
            saver = AsyncS3Saver(filename=engine.s3_save_filename,
                                 save_folder=engine.s3_save_folder,
                                 bucket=engine.s3_save_bucket,
                                 S3_REGION=engine.s3_save_region,
                                 S3_ACCESS_KEY=engine.s3_save_access_key,
                                 S3_SECRET_KEY=engine.s3_save_secret_key,
                                 S3_ENDPOINT_URL=engine.s3_save_endpoint)
            await saver.save_engine_status(engine)


engines_list: EnginesList = EnginesList()


class ClientList:
    def __init__(self) -> None:
        self.clients_list: List[Client] = []

    def get_clients_list(self) -> List[Client]:
        return self.clients_list

    def get_client_by_id(self, id) -> Client:
        for client in self.clients_list:
            if str(client.id) == str(id):
                logger.info(f"Client {id} found")
                return client
        logger.info(f"Client {id} not found")
        return False

    def get_client_address_by_id(self, id) -> Client:
        for client in self.clients_list:
            if str(client.id) == str(id):
                logger.info(f"Client {id} found")
                return f"{client.address}:{client.port}"
        logger.info(f"Client {id} not found")
        return False

    def get_clients_list_in_form_of_dict(self) -> List[dict]:
        temp_clients_list = []
        for client in self.clients_list:
            temp_clients_list.append(client.to_dict())
        return temp_clients_list

    async def load_clients_from_DB(self):
        self.clients_list: List[Client] = await get_all_clients()
        logger.info(f"Clients list loaded")

    async def add_client(self, client: dict):
        new_client = Client(
            name=client["name"],
            address=client["address"],
            port=client["port"]
        )
        await insert_new_client(new_client)
        logger.info(f"Adding new client {client}")

    async def update_client(self, client: dict):
        new_client = Client(
            id=client["id"],
            name=client["name"],
            description=client["description"],
            address=client["address"],
            port=client["port"]
        )

        for i, cl in enumerate(self.clients_list):
            if cl.id == new_client.id:
                self.clients_list[i] = new_client
                break

        await update_client(new_client)
        logger.info(f"Updating client {client}")

    async def delete_client(self, client: dict):
        try:
            new_client = Client(
                id=client['id'],
                name=client["name"],
                address=client["address"],
                port=client["port"]
            )
            await delete_client(new_client)
            self.clients_list = [cl for cl in self.clients_list if cl.id != new_client.id]
            logger.info(f"Deleting client {client}")
            return {"result": True}
        except Exception as e:
            return {"result": False, "error": str(e)}


clients_list: ClientList = ClientList()


class StankList:
    def __init__(self) -> None:
        self.stanks_list: List[Stanks] = []

    def get_stanks_list(self) -> List[Stanks]:
        return self.stanks_list

    def get_stank_by_id(self, id) -> Stanks:
        for stank in self.stanks_list:
            if str(stank.id) == str(id):
                logger.info(f"Stank {id} found")
                return stank
        logger.info(f"Stank {id} not found")
        return False

    async def load_stanks_from_DB(self):
        self.stanks_list: List[Stanks] = await get_all_stanks()
        logger.info(f"Stanks list loaded")

    async def update_statuses(self):
        for stank in self.stanks_list:
            new_status = self.check_stank_status(stank.id)
            if new_status != stank.status:
                stank_dict = {
                    "id": stank.id,
                    "name": stank.name,
                    "description": stank.description,
                    "status": new_status,
                    "engines": json.loads(stank.engines),
                    "good_statuses": json.loads(stank.good_statuses),
                    "s3_save_endpoint": stank.s3_save_endpoint,
                    "s3_save_access_key": stank.s3_save_access_key,
                    "s3_save_secret_key": stank.s3_save_secret_key,
                    "s3_save_region": stank.s3_save_region,
                    "s3_save_folder": stank.s3_save_folder,
                    "s3_save_bucket": stank.s3_save_bucket,
                    "s3_save_filename": stank.s3_save_filename,
                }
                await self.update_stank(stank_dict)
                logger.info(f"Updated stank {stank}")

    def get_stanks_list_in_form_of_dict(self) -> List[dict]:
        temp_stanks_list = []
        for stank in self.stanks_list:
            temp_stanks_list.append(stank.to_dict())
        return temp_stanks_list

    async def add_stank(self, stank: dict):
        new_stank = Stanks(
            name=stank["name"],
            description=stank["description"],
            status="0",
            engines=json.dumps(stank["engines"]),
            good_statuses=json.dumps(stank["good_statuses"]),
            s3_save_endpoint=stank["s3_save_endpoint"],
            s3_save_access_key=stank["s3_save_access_key"],
            s3_save_secret_key=stank["s3_save_secret_key"],
            s3_save_region=stank["s3_save_region"],
            s3_save_folder=stank["s3_save_folder"],
            s3_save_bucket=stank["s3_save_bucket"],
            s3_save_filename=stank["s3_save_filename"],
        )
        await insert_new_stanks(new_stank)
        logger.info(f"Adding stank {stank}")

    async def update_stank(self, stank: dict):
        new_stank = Stanks(
            id=stank["id"],
            name=stank["name"],
            description=stank["description"],
            status=stank["status"],
            engines=json.dumps(stank["engines"]),
            good_statuses=json.dumps(stank["good_statuses"]),
            s3_save_endpoint=stank["s3_save_endpoint"],
            s3_save_access_key=stank["s3_save_access_key"],
            s3_save_secret_key=stank["s3_save_secret_key"],
            s3_save_region=stank["s3_save_region"],
            s3_save_folder=stank["s3_save_folder"],
            s3_save_bucket=stank["s3_save_bucket"],
            s3_save_filename=stank["s3_save_filename"],

        )

        for i, st in enumerate(self.stanks_list):
            if st.id == new_stank.id:
                self.stanks_list[i] = new_stank
                break

        await update_stank(new_stank)
        logger.info(f"Updated stank {stank}")

    async def delete_stank(self, stank: dict):
        try:
            new_stank = Stanks(
                id=stank["id"],
                name=stank["name"],
                description=stank["description"],
                status=stank["status"],
                engines=json.dumps(stank["engines"]),
                good_statuses=json.dumps(stank["good_statuses"]),
                s3_save_endpoint=stank["s3_save_endpoint"],
                s3_save_access_key=stank["s3_save_access_key"],
                s3_save_secret_key=stank["s3_save_secret_key"],
                s3_save_region=stank["s3_save_region"],
                s3_save_folder=stank["s3_save_folder"],
                s3_save_bucket=stank["s3_save_bucket"],
                s3_save_filename=stank["s3_save_filename"],
            )
            await delete_stank(new_stank)
            self.stanks_list = [st for st in self.stanks_list if st.id != new_stank.id]
            logger.info(f"Deleted stank {stank}")
            return {"result": True}
        except Exception as e:
            return {"result": False, "error": e}

    async def delete_engine_from_stank(self, engine_id):
        for stank in self.stanks_list:
            engines = json.loads(stank.engines)

            if engine_id in engines:
                engines.pop(engine_id)
                stank.engines = json.dumps(engines)
                await update_stank(stank)
                break

    def get_stank_engines(self, stank):
        engine_ids = json.loads(stank["engines"])
        engines = []
        for engine_id in engine_ids:
            engine = engines_list.get_engine_by_ID(engine_id)
            if engine:
                engines.append({
                    "id": str(engine["general_system_id"]),
                    "label": f'{engine["name"]} - {engine["status"]}',
                })
            else:
                logger.info("Engine does not exist")
        return engines

    def check_stank_status(self, stank_id):
        logger.info(f"Checking stank {stank_id} status")
        stank = self.get_stank_by_id(stank_id)
        if not stank:
            logger.error(f"Stank {stank_id} does not exist")
            return "0"

        try:
            stank_ok = True
            stank_engines = json.loads(stank.engines)
            stank_good_statuses = json.loads(stank.good_statuses)

            for engine_id in stank_engines:
                eng = engines_list.get_engine_by_ID(engine_id)
                if not eng:
                    logger.error(f"Engine {engine_id} does not exist")
                    stank_ok = False
                    break

                engine_good_statuses = stank_good_statuses.get(str(engine_id))
                if not engine_good_statuses:
                    logger.error(f"Engine {engine_id} does not have a good status")
                    stank_ok = False
                    break

                if eng["status"] not in engine_good_statuses:
                    stank_ok = False

            if not stank_ok:
                return "Something wrong"
            return "Works fine"
        except Exception as ex:
            logger.error(ex)
            return "Error!"

    async def save_stanks_statuses(self):
        for stank in self.stanks_list:
            saver = AsyncS3Saver(filename=stank.s3_save_filename, save_folder=stank.s3_save_folder,
                                 bucket=stank.s3_save_bucket,
                                 S3_REGION=stank.s3_save_region, S3_ACCESS_KEY=stank.s3_save_access_key,
                                 S3_SECRET_KEY=stank.s3_save_secret_key, S3_ENDPOINT_URL=stank.s3_save_endpoint)
            await saver.save_stank_status(stank)

    def __str__(self):
        return f"Во мне {len(self.stanks_list)} элементов: {self.stanks_list}"


stank_list: StankList = StankList()

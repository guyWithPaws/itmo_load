import json
from typing import List

from engine_class import EngineUnit
from log import Log

log = Log.logger


class EngineUnitsList:
    def __init__(self):
        self.engines_list: List[EngineUnit] = []

    def get_engines_list(self) -> List[EngineUnit]:
        return self.engines_list

    def get_engines_list_in_form_of_dict(self) -> List[dict]:
        temp_engines_list = []
        for engine in self.engines_list:
            temp_engines_list.append(engine.get_dict())
        return temp_engines_list

    def load_engines(self):
        try:
            with open('./engines.json', 'r') as file:
                data_from_json = json.load(file)
            log.info("Start load engines")
            data_list = data_from_json["data"]
            engines_list = []
            for item in data_list:
                engines_list.append(EngineUnit())
                engines_list[-1].load_dict(item)

            self.engines_list = engines_list
            log.info("Load engines done")
        except Exception as e:
            log.error("Load engines failed", e)


    def save_engines_to_file(self):
        list_to_save = []
        log.info("Start save engines to file")
        for engine in self.engines_list:
            list_to_save.append(engine.get_dict())

        with open('engines.json', 'w') as f:
            json.dump({"data": list_to_save}, f, indent=4)
        log.info("Save engines done")

    def find_engine_by_general_id(self, general_id):
        log.info(f"Search engine with general_id <{general_id}>")
        for engine in self.engines_list:
            if engine.general_system_id == general_id:
                log.info(f"Founded engine with general_id <{general_id}>")
                return engine
        log.info(f"Engine with general_id <{general_id}> not found")
        return None

    def __str__(self):
        res_str = ""
        for engine in self.engines_list:
            res_str += str(engine)
            res_str += "\n"
        return res_str

engines_list: EngineUnitsList = EngineUnitsList()

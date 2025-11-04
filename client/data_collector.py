import json
from datetime import datetime
import numpy as np
from typing import List
import os 
import time

class DataCollector:
    def __init__(self, filename: str):
        self.class_name: str = None
        self.date = None # datetime.today().strftime('%d-%m-%Y')
        self.filename = filename
        self.engines: dict = {}
    
    def _get_current_date(self) -> datetime:
        return datetime.today().strftime('%d-%m-%Y %H:%M')
    
    def _get_hash(self):
        return hash(time.time())
    
    def start_to_collect_samples(self, engine_name: str, class_name: str, numbers_of_samples: int = 10):
        self.engines[engine_name] = {"number" :numbers_of_samples, "class": class_name}
        print(self.engines)
    
    def clear_data(self):
        os.remove(self.filename) 
    
    def collect_sample(self, data: str, engine_name: str, client_name: str):
        if engine_name in self.engines :
            if self.engines[engine_name]["number"] == 0:
                del self.engines[engine_name]
                return
            if isinstance(data,(np.ndarray)):
                shape = data.shape
            else:
                shape = np.array(data).shape
            temp_obj = {
                "id": str(self._get_hash()),
                "data": data,
                "size": shape,
                "class": self.engines[engine_name]["class"],
                "date": self._get_current_date(),
                "eng_name": engine_name,
                "client_name": client_name
            }
            with open(self.filename, mode='a', encoding='utf-8') as myfile:
                print("Samples to" + self.filename)
                myfile.write('\n'.join([json.dumps(temp_obj)])+'\n')
            self.engines[engine_name]["number"] -= 1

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

    def get_list_of_full_data_by_IDs(self, IDs: list):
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
        for number, item in enumerate(data):
            if number in IDs:
                temp_dict = json.loads(item)
                out_data.append(temp_dict)
        return out_data
    
    
    def remove_data_by_IDs(self, IDs: list):
        data = []
        if not os.path.isfile(self.filename):
            return
        f = open(self.filename, 'r')

        # display content of the file
        for number, x in enumerate(f.readlines()):
            if number not in IDs:
                data.append(x)

        # close the file
        f.close()
        
        with open(self.filename, mode='w', encoding='utf-8') as myfile:
            for line in data:
                myfile.write(line)


if __name__ == "__main__":
    file = '/run/media/karl/16ddccfd-3913-443d-98c1-888f9bcad8e9/liman/server/back/data_collector/saved_data/saved_data.txt'
    test = DataCollector(file)
    
    # test_obj
    data = [1] * 1500
    data_1 = [data] * 6
    
    test.collect_sample(
        data_1,
        "test_1",
        "eeef13232",
        "client1"
    )
    
    
    print(datetime.today().strftime('%d-%m-%Y'))
    print(len(test.get_list_of_data()))
    #rint(test.get_list_of_full_data_by_IDs([0, 4, 6]))
    print(test.remove_data_by_IDs([0]))
    print(len(test.get_list_of_data()))
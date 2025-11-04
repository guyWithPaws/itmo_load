import shutil
import threading
from multiprocessing import Process

import requests
import uvicorn
from fastapi import FastAPI, Body, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi_utils.tasks import repeat_every

from database.database import get_engine_by_id
from gathere_data.GetClustData import StaticDataCollector
from log import Log
from model_class import ModelList
from model_trainer import model_train, train_in_pocess
from model_predictor import ModelPredictor
from gathere_data.get_mqtt_data import MqttDataMonitor
from gathere_data.data_getter import get_n_files_in_folder
from utils.utils import get_ip, get_engine_status
import numpy as np
from main_variables import clients_list, engines_list, stank_list
import json

def get_freq(data_list, lines):
    n = len(data_list)
    acc_spectrum = np.fft.fft(data_list)
    freqs_tmp = np.abs(acc_spectrum) / n
    freqs_tmp = freqs_tmp.tolist()
    return freqs_tmp[0: lines]


app = FastAPI()
models_list: ModelList = ModelList("models")

app.mount("/build", StaticFiles(directory="build"), name="build")
app.mount("/static", StaticFiles(directory="build/static"), name="static")
app.timeout = 0.1
app.fit_thread = None
app.data_gatherer_thread = None
app.data_loader_thread = None
app.data_model_predicting = None

mqtt_data_getter = MqttDataMonitor(broker_host="89.248.192.195", topic="v1/gateway/telemetry/ac")
mqtt_data_getter.start()
data_collectr = StaticDataCollector()
model_predictor = ModelPredictor("models")

log = Log()
log.init_logger()
logger = log.logger
counter = 0

@app.get("/")
async def root(request: Request):
    return FileResponse("build/index.html", media_type="text/html")


@app.on_event("startup")
async def getClientsFromDb():
    global engines_list, clients_list, stank_list
    await engines_list.load_engines_from_DB()

    await clients_list.load_clients_from_DB()
    await stank_list.load_stanks_from_DB()
    logger.info("Getting clients, engines, stanks from DB")


@app.on_event("startup")
@repeat_every(seconds=4)
async def data_sync():
    global engines_list
    global clients_list
    temp_list_eng_dict = engines_list.get_engines_list_in_form_of_dict()
    for engine in temp_list_eng_dict:
        if engine['system_status'] == "Online":
            url = f"http://{clients_list.get_client_address_by_id(engine['clients'])}/sync_engines"
            try:
                response = requests.post(url, json=engine, timeout=app.timeout)
            except Exception as e:
                if engine['system_status'] != "Something wrong":
                    engine["system_status"] = "Something wrong"
                    engine["status"] = "Something wrong"
                logger.error(
                    f"Can't connect to client {clients_list.get_client_address_by_id(engine['clients'])}\n error: {e}")


@app.on_event("startup")
@repeat_every(seconds=1)
async def request_data():
    global engines_list
    global clients_list
    global stank_list
    global counter

    try:
        for index, engine in enumerate(engines_list.get_engines_list_in_form_of_dict()):
            try:
                json_data = get_engine_status(engine, clients_list)
                engines_list.set_engine_status(index, online=True, json_data=json_data)
            except Exception as e:
                logger.error(f"Can't connect to client {index}, engine {engine['name']}, error: {e}")
        await stank_list.update_statuses()
        if counter >= 6:
            await engines_list.save_engines_statuses()
            await stank_list.save_stanks_statuses()
            counter = 0
        else:
            counter += 1
    except Exception as e:
        logger.error(f"Error in request_data: {e}")


@app.post("/get_data_points")
async def get_data_points(data=Body()):
    if app.data_gatherer_thread is None:
        tmp_data = data_collectr.return_data()
        if tmp_data:
            logger.info(f"get_data_points")
            return {"result": True, "data": tmp_data, }
        else:
            return {"result": False}
    else:
        if app.data_gatherer_thread.is_alive() == False:
            app.data_gatherer_thread = None
        tmp_data = data_collectr.return_data()
        if tmp_data:
            logger.info(f"get_data_points")
            return {"result": True, "data": tmp_data}
        else:
            return {"result": False}


@app.post("/start_gathering_points")
async def get_data_points(data=Body()):
    if app.data_gatherer_thread is None:
        logger.info(f"Start gathering points")
        app.data_gatherer_thread = threading.Thread(target=lambda: data_collectr.gather_data(
            data["data_len"],
            data["lines_number"],
            data["samples_number"],
            data["cluster_number"],
            data["clusterization"],
            data,
            data["futures"],
        ))
        app.data_gatherer_thread.start()
    else:
        if not app.data_gatherer_thread.is_alive():
            logger.info(f"Start gathering points")
            app.data_gatherer_thread = threading.Thread(target=lambda: data_collectr.gather_data(
                data["data_len"],
                data["lines_number"],
                data["samples_number"],
                data["cluster_number"],
                data["clusterization"],
                data,
                data["futures"],
            ))
            app.data_gatherer_thread.start()
    return {}


@app.post("/start_loading_data")
async def start_loading_data(data=Body()):
    logger.info(f"Start loading data")
    if app.data_loader_thread is None:
        app.data_loader_thread = threading.Thread(target=lambda: data_collectr.start_load_data(
            data["read_full_file"],
            data["data_len"],
            data["samples_number"],
            data,
            data["reDownload"],
        ))
        app.data_loader_thread.start()
    else:
        if not app.data_loader_thread.is_alive():
            app.data_loader_thread = threading.Thread(target=lambda: data_collectr.start_load_data(
                data["read_full_file"],
                data["data_len"],
                data["samples_number"],
                data,
                data["reDownload"],
            ))
            app.data_loader_thread.start()
            
    return {}


@app.get("/get_loading_status")
async def get_loading_status():
    if app.data_loader_thread:
        try:
            return data_collectr.get_loading_status()
        except Exception as e:
            
            logger.error(f"Can't get loading status: {e}")
            return {"result": False, "message": f"Error: {e}"}
    return {"result": False}


@app.post("/set_data_classes")
async def set_data_classes(data=Body()):
    logger.info(f"Set data classes")
    data_collectr.set_classes(
        data["new_classes"],
        data["new_classes_numbers"]
    )
    data_collectr.save_data()
    return {}


@app.post("/delete_static_data")
async def delete_static_data(data=Body()):
    logger.info(f"Delete static data")
    return data_collectr.clear_data()


@app.get("/getEngines_tree")
async def getEnginesTree():
    '''
    [
        {
          id: "1",
          label: "Item #1",
          open: true,
          children: [{ label: "Item #2" }],
        },
        {
          id: "2",
          label: "Item #3",
        },
      ]
    '''
    global engines_list, stank_list
    main_stank_list = stank_list.get_stanks_list_in_form_of_dict()
    all_engines = engines_list.get_engines_list_in_form_of_dict()

    stank_nodes = []
    used_engine_ids = set()

    for stank in main_stank_list:
        stank_engines = stank_list.get_stank_engines(stank)
        stank_nodes.append({
            "id": "stank" + str(stank["id"]),
            "label": f'{stank["name"]} - {stank["status"]}',
            'children': stank_engines,
        })
        used_engine_ids.update(engine["id"] for engine in stank_engines)

    unused_engines = []
    for engine in all_engines:
        if str(engine["general_system_id"]) not in used_engine_ids:
            unused_engines.append({
                "id": str(engine["general_system_id"]),
                "label": f'{engine["name"]} - {engine["status"]}',
            })

    tree_list = [{
        'id': -1,
        'label': "Machines",
        'open': True,
        'children': stank_nodes + unused_engines
    }]

    logger.info(f"Get engines tree: {tree_list}")

    return {"engines": tree_list}


@app.get("/getClient_tree")
async def getClientTree():
    '''
    [
        {
          id: "1",
          label: "Item #1",
          open: true,
          children: [{ label: "Item #2" }],
        },
        {
          id: "2",
          label: "Item #3",
        },
      ]
    '''
    global clients_list
    await engines_list.load_engines_from_DB()
    main_dict = clients_list.get_clients_list_in_form_of_dict()
    temp_list = []
    for client in main_dict:
        temp_list.append(
            {
                "id": client["id"] + 1,
                "label": client["name"]
            })
    tree_list = [
        {
            'id': "-1",
            'label': "Main group",
            'open': True,
            'children': temp_list,
        },
    ]

    logger.info(f"Get clients tree: {tree_list}")
    return {"clients": tree_list}


@app.get("/getModels_tree")
async def getModelsTree():
    '''
    [
        {
          id: "1",
          label: "Item #1",
          open: true,
          children: [{ label: "Item #2" }],
        },
        {
          id: "2",
          label: "Item #3",
        },
      ]
    '''
    global models_list
    main_list = models_list.get_models_in_form_of_list_of_dicts()
    temp_list = []
    for model in main_list:
        temp_list.append(
            {
                "id": model["model_name"],
                "label": model["model_good_name"]
            })

    logger.info(f"Get models tree: {temp_list}")
    return {"models": temp_list}


@app.get("/getEngines")
async def getEngines():
    global engines_list
    logger.info(f"Get engines")
    return {"engines": engines_list.get_engines_list_in_form_of_dict()}


@app.get("/getMachines")
async def getMachines():
    global stank_list
    logger.info(f"Get machines")
    return {"stanks": stank_list.get_stanks_list_in_form_of_dict()}


@app.get("/getClients")
async def getClients():
    global clients_list
    logger.info(f"Get clients")
    return {"clients": clients_list.get_clients_list_in_form_of_dict()}


@app.get("/getModels")
async def getModels():
    global models_list
    logger.info(f"Get models")
    return {"models": models_list.get_models_in_form_of_list_of_dicts()}


@app.get("/getEngines/{engine_id}")
async def getEnginesbyID(engine_id: int):
    global engines_list
    logger.info(f"Get engines by ID: {engine_id}")

    eng = engines_list.get_engine_by_ID(engine_id)
    return {"engines": engines_list.get_engine_by_ID(engine_id)}

@app.get("/getStanks/{stank_id}")
async def getStanksbyID(stank_id: int):
    global stank_list
    logger.info(f"Get stanks by ID: {stank_id}")
    return {"stanks": stank_list.get_stank_by_id(stank_id).to_dict()}


@app.get("/getClients/{client_id}")
async def getClientsbyID(client_id: int):
    global clients_list
    return {"clients": clients_list.get_client_by_id(client_id).to_dict()}


@app.post("/deleteClient")
async def deleteClientById(data=Body()):
    global clients_list
    logger.info(f"Delete client by ID: {data['client_id']}")
    result = await clients_list.delete_client(clients_list.get_client_by_id(data['client_id']).to_dict())
    return {"result": result}


@app.post("/deleteModel")
async def deleteModelById(data=Body()):
    global models_list
    logger.info(f"Delete model by ID: {data['model_id']}")
    result = await models_list.delete_model_by_name(data['models_good_name'])
    return {"result": result}


@app.get("/getModels/{model_name}")
async def getModelsbyID(model_name: str):
    global models_list
    logger.info(f"Get models by name: {model_name}")
    return {"models": models_list.get_model_by_name(model_name)}


@app.post("/deleteEngine")
async def deleteEngineById(data=Body()):
    global engines_list, stank_list
    logger.info(f"Delete engine by ID: {data['engine_id']}")
    engine = engines_list.get_engine_by_ID(data['engine_id'])
    url = f"http://{engine['clients']}/remove_engine_by_general_id"
    try:
        response = requests.post(url, json={"id": data['engine_id']}, timeout=app.timeout)
    except Exception as e:
        logger.error(f"Failed to delete engine {data['engine_id']}: {e}")
    result = await engines_list.delete_engine(engines_list.get_engine_by_ID(data['engine_id']))
    await stank_list.delete_engine_from_stank(data['engine_id'])
    return {"result": result}


@app.post("/deleteStank")
async def deleteStankById(data=Body()):
    global stank_list
    try:
        logger.info(f"Delete stank by ID: {data['id']}")
        result = await stank_list.delete_stank(stank_list.get_stank_by_id(data['id']).to_dict())
        await stank_list.load_stanks_from_DB()
        return result
    except Exception as e:
        logger.error(f"Failed to delete stank {data['id']}: {e}")
        return {"result": e}


@app.post("/download_model")
async def main(data=Body()):
    try:
        logger.info(f"Download model: {data['model_name']}")
        shutil.make_archive("model", 'zip', f"models/{data['model_name']}")
        return FileResponse("model.zip")
    except Exception as e:
        logger.error(f"Failed to download model {data['model_name']}: {e}")
        return {"result": False, "error": e}

@app.post("/save_model_to_S3")
async def save_model_to_s3(data=Body()):
    global models_list
    try:
        res = await models_list.save_model_in_s3(models_list.get_model_by_name(data['model_name']))
        logger.info(f"Save model {data['model_name']} to S3")
        return {"result": res}
    except Exception as e:
        logger.error(f"Failed to save model {data['model_name']} in s3: {e}")
        return {"result": False, "error": e}


@app.post("/create_engine")
async def addEngine(engine=Body()) -> dict:
    global engines_list
    try:
        logger.info(f"Add engine: {engine}")
        await engines_list.add_engine(engine)
        await engines_list.load_engines_from_DB()
        url = f"http://{engine['clients']}/add_new_engine"
        try:
            response = requests.post(url, json=engine, timeout=app.timeout)
        except Exception as e:
            logger.error(f"Failed to add engine {engine}: {e}")
        return {"result": True}
    except Exception as e:
        logger.error(f"Failed to add engine {engine}: {e}")
        return {"result": False, "error": e}


@app.post("/create_client")
async def addClient(client=Body()) -> dict:
    global clients_list
    try:
        await clients_list.add_client(client)
        await clients_list.load_clients_from_DB()
        logger.info(f"Add client: {client}")
        return {"result": True}
    except Exception as e:
        logger.error(f"Failed to add client {client}: {e}")
        return {"result": False, "error": e}


@app.post("/create_stank")
async def addStank(stank=Body()) -> dict:
    global stank_list
    try:
        await stank_list.add_stank(stank)
        await stank_list.load_stanks_from_DB()
        logger.info(f"Add stank: {stank}")
        return {"result": True}
    except Exception as e:
        logger.error(f"Failed to add stank {stank}: {e}")
        return {"result": False, "error": e}


@app.post("/update_engine")
async def updateEngine(engine=Body()) -> dict:
    global engines_list
    global clients_list
    try:
        await engines_list.update_engine(engine)
        updated_engine = engines_list.get_engine_by_ID(engine["general_system_id"])
        if isinstance(updated_engine["clients"], list):
            for client in updated_engine["clients"]:
                url = f"http://{clients_list.get_client_address_by_id(client)}/update_engine_unit"
                try:
                    response = requests.post(url, json=updated_engine, timeout=app.timeout)
                    logger.info(f"Update engine: {updated_engine}")
                except Exception as e:
                    logger.error(f"Failed to update engine: {updated_engine}")
        else:
            cl = updated_engine["clients"]
            url = f"http://{clients_list.get_client_address_by_id(cl)}/update_engine_unit"
            try:
                response = requests.post(url, json=updated_engine, timeout=app.timeout)
                logger.info(f"Update engine: {updated_engine}")
            except Exception as e:
                logger.error(f"Exception while update engine: {e}")

        return {"result": True}
    except Exception as e:
        return {"result": False, "error": e}

@app.post("/update_model")
async def updateModel(model=Body()) -> dict:
    global models_list
    try:
        models_list.update_model_in_list(model)
        models_list.load_models()
        logger.info(f"Update model: {model}")
        return {"result": True}
    except Exception as e:
        logger.error(f"Failed to update model {model}: {e}")
        return {"result": False, "error": e}


@app.post("/update_client")
async def updateClient(client=Body()) -> dict:
    global clients_list
    try:
        await clients_list.update_client(client)
        await clients_list.load_clients_from_DB()
        logger.info(f"Update client: {client}")
        return {"result": True}
    except Exception as e:
        logger.error(f"Failed to update client {client}: {e}")
        return {"result": False, "error": e}


@app.post("/update_stank")
async def updateStank(stank=Body()) -> dict:
    global stank_list
    try:
        await stank_list.update_stank(stank)
        await stank_list.load_stanks_from_DB()
        logger.info(f"Update stank: {stank}")
        return {"result": True}
    except Exception as e:
        logger.error(f"Failed to update stank {stank}: {e}")
        return {"result": False, "error": e}


@app.post("/start_to_collect_samples")
async def start_to_collect_samples(data=Body()):
    global engines_list
    global clients_list
    engine_data = await get_engine_by_id(data["engine_id"])
    test_data = {
        'id': int(data['engine_id']),
        'class': data['class'],
        'samples_number': int(data['number'])
    }
    req = f"http://{clients_list.get_client_address_by_id(int(engine_data.clients))}/start_collect_samples"
    try:
        response = requests.post(req, json=test_data, timeout=app.timeout)
        response.raise_for_status()
        # return response.json()
    except requests.RequestException as e:
        logger.info(f"Exception while start collect samples: {e}")
        return {"result": False, "error": e}
    logger.info(f"Start collect samples")
    return {"result": True}


@app.post("/get_saved_data")
async def get_saved_data(data=Body()):
    global clients_list
    data = []
    data.extend(data_collectr.get_list_of_data())
    for client in clients_list.get_clients_list():
        try:
            response = requests.post(f"http://{client.address}:{client.port}/get_data_list_full", json={}, timeout=5)
            response.raise_for_status()
            data.extend(response.json()["data"])
        except requests.RequestException as e:
            logger.info(f"Exception while get data: {e}")
    logger.info(f"Get data")
    return {"data": data}


@app.post("/set_data_for_training")
async def set_data_for_training(data=Body()):
    if train_in_pocess == True:
        return {"message": "Training already in the process!", "status": False}
    clear_data = []
    if "use_spectr" not in data:
        use_spectr = False
    else:
        use_spectr = data["use_spectr"]
    for item in data["data"]:
        if item["checked"]:
            clear_data.append(item)
    if len(clear_data) == 0:
        return {"message": "No data choosed!", "status": False}
    shape = str(clear_data[0]["size"])

    for item in clear_data:
        if shape != str(item["size"]):
            return {"message": "Data shape are different!", "status": False}
    full_data = []
    full_data.extend(data_collectr.get_list_of_data_full())
    for client in clients_list.get_clients_list():
        try:
            response = requests.post(f"http://{client.address}:{client.port}/get_data_list_full", json={}, timeout=5)
            response.raise_for_status()
            full_data.extend(response.json()["data"])
        except requests.RequestException as e:
            logger.error(f"Exception while get data: {e}")

    ready_data = []
    ready_labels = []

    for item in clear_data:
        id = item["id"]
        for data_sample in full_data:
            if data_sample["id"] == id:
                if use_spectr:
                    temp_data = []
                    for sample in data_sample["data"]:
                        temp_data.append(get_freq(sample, data["lines"]))
                    ready_data.append(data_sample["data"])
                else:
                    ready_data.append(data_sample["data"])
                ready_labels.append(data_sample["class"])

    set_form = set(ready_labels)
    list_of_unuque_classes = list(set_form)
    list_of_unuque_classes.sort()
    if len(list_of_unuque_classes) <= 1:
        return {"message": "Choose at least two clases!", "status": False}

    for i in range(len(ready_labels)):
        ready_labels[i] = list_of_unuque_classes.index(ready_labels[i])
    model_good_name = data["name"]
    folder = "models"
    if False:
        await model_train(ready_data,
                          ready_labels,
                          list_of_unuque_classes,
                          model_good_name,
                          folder,
                          int(data["timeout"]),
                          int(data["n_jobs"]),
                          int(data["pop_size"]))
        logger.info(f"Model trained: {model_good_name}")
    if app.fit_thread is None or not app.fit_thread.is_alive():
        app.fit_thread = Process(target=model_train,
                                 args=(ready_data,
                                       use_spectr,
                                       ready_labels,
                                       list_of_unuque_classes,
                                       model_good_name,
                                       folder,
                                       int(data["timeout"]),
                                       int(data["n_jobs"]),
                                       int(data["pop_size"]),
                                       data))
        app.fit_thread.start()
        logger.info(f"Fitting thread started")
        return {"message": "Training in process!", "status": True}
    else:
        return {"message": "Training already in the process!", "status": False}


@app.get("/get_train_status")
async def get_train_status():
    if app.fit_thread is None:
        return {"message": "Ready for train!", "status": True}
    else:
        if not app.fit_thread.is_alive():
            logger.info(f"Start training")
            return {"message": "Ready for train!", "status": True}
        else:
            return {"message": "Training in the process!", "status": False}


@app.post("/get_saved_data_full")
async def get_saved_data(data=Body()):
    global clients_list
    data = []
    data.extend(data_collectr.get_list_of_data_full())

    for client in clients_list.get_clients_list():
        try:
            response = requests.post(f"http://{client.address}:{client.port}/get_data_list_full", json={}, timeout=5)
            response.raise_for_status()
            data.extend(response.json()["data"])
        except requests.RequestException as e:
            logger.info(f"Exception while get data: {e}")
            return {"result": False, "message": "Loading",
                    "progress": int(data_collectr.load_status)} if data_collectr.load_status else {"result": False,
                                                                                                   "message": "Error!"}
    return {"data": data}


if __name__ == "__main__":
    """Запуск uvicorn сервера."""
    ip = str(get_ip())
    logger.info(f"Starting... Current IP: {ip}")
    uvicorn.run(app, host=ip, port=8668, log_level="info")

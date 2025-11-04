import matplotlib.pyplot as plt
import pandas as pd
import os
from tqdm import tqdm
from sklearn.utils import shuffle
from fedot_ind.api.main import FedotIndustrial
from fedot_ind.tools.loader import DataLoader
import pandas as pd
import json
import numpy 
import random 
from time import sleep
import threading
plt.switch_backend('agg')
from multiprocessing import Process, Pipe 
import numpy as np
train_in_pocess = False
from log import logger


def get_freq(data_list):
    acc_spectrum = np.fft.fft(data_list)
    return acc_spectrum.real

def model_train(data, use_spectr, labels, model_classes, model_good_name, folder, timeout, n_jobs, pop_size, add_params):
    global train_in_pocess
    """"
    pop_size": pop_size,
    "use_spectr": use_spectr,
    "lines": lines,
    "seconds": seconds,
    "description": description
    """
    #try:
    logger.info(f"Model start training: {model_good_name}")
    train_in_pocess = True
    data_array = numpy.array(data)
    clean_index = numpy.array(labels)
    params = {
                "problem": 'classification',
                "metric": 'f1',
                "timeout": timeout,
                "n_jobs": n_jobs,
                "pop_size": pop_size,
                "with_tuning":True,
                "logging_level": 20,
                #"t": 1000,
                "output_folder": folder
            }

    root, old_dirs, files = next(os.walk(folder), ([], [], []))
    autoML_model = FedotIndustrial(
                **params)
    logger.info(f"AutoML continued learning: {model_good_name}")
    autoML_model.fit((data_array, clean_index))
    autoML_model.save_best_model()
    root, new_dirs, files = next(os.walk(folder), ([], [], []))
    for dir in new_dirs:
        if dir not in old_dirs:
            temp_dict: dict = {
                "model_name": dir,
                "model_good_name": model_good_name,
                "data_shape": data_array[0].shape,
                "model_classes": model_classes,
                "model_save_folder": "",
                "description": add_params["description"],
                "use_spectr": use_spectr,
                "lines": add_params["lines"],
                "seconds": add_params["seconds"],
                "s3_bucket": "",
                "s3_access_key": "",
                "s3_secret_key": "",
                "s3_region": "",
                "s3_endpoint_url": "",
            }
            out_fiel = open(f"{folder}/{dir}/context", "w")
            json.dump(temp_dict, out_fiel, indent=6)
            out_fiel.close()
    train_in_pocess = False
    logger.info(f"Model training is over: {model_good_name}")
    return True, "Training is over."



if __name__ == "__main__":
    pass
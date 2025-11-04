import matplotlib.pyplot as plt
import pandas as pd
import os
from tqdm import tqdm
from sklearn.utils import shuffle
from fedot_ind.api.main import FedotIndustrial
from fedot_ind.tools.loader import DataLoader
import pandas as pd
import numpy as np
import numpy 
import random
full_data = []
clean_index = []

'''
Для примера я сгенерирую две класса данных, чтобы просто показать как обучать и делать предикт
'''
# класс 1

for _ in range(100):
    tmp_data = []
    for __ in range(100):
        tmp_data.append(random.uniform(1, 2))
    full_data.append(tmp_data)
    clean_index.append(0)
# класс 2

for _ in range(100):
    tmp_data = []
    for __ in range(100):
        tmp_data.append(random.uniform(3, 4))
    full_data.append(tmp_data)
    clean_index.append(1)



data_array = numpy.array(full_data)
clean_index = numpy.array(clean_index)

print(data_array.shape)


params = {
            "problem": 'classification',
            "metric": 'f1',
            "timeout": 20,
            "n_jobs": 1,
            "pop_size": 1,
            "with_tuning":False,
            "logging_level": 20,
            #"t": 1000,
            "output_folder": "output_1"
        }
# результат будет сохранен в папке "output_1"

autoML_model = FedotIndustrial(
            **params)

autoML_model.fit((data_array, clean_index))
autoML_model.save_best_model()

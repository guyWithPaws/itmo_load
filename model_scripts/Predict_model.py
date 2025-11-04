import matplotlib.pyplot as plt
import pandas as pd
import os
from tqdm import tqdm
from sklearn.utils import shuffle
from fedot_ind.api.main import FedotIndustrial
from fedot_ind.tools.loader import DataLoader
import pandas as pd
import pickle
import numpy 
from fedot_ind.api.utils.data import init_input_data

import random
# clean_index здесь нужно просто для запуска, его надо заполнить нулями
full_data = []
clean_index = []

labels = []
for _ in range(100):
    tmp_data = []
    for __ in range(100):
        tmp_data.append(random.uniform(1, 2))
    full_data.append(tmp_data)
    clean_index.append(0)
    labels.append(0)

for _ in range(100):
    tmp_data = []
    for __ in range(100):
        tmp_data.append(random.uniform(3, 4))
    full_data.append(tmp_data)
    clean_index.append(0)
    labels.append(1)



data_array = numpy.array(full_data)
clean_index = numpy.array(clean_index)

print(data_array.shape)

path = "output_1/2025-08-18_14-23-09_pipeline_saved" # 1500 0.84


params = {
            "problem": 'classification',
            "metric": 'f1',
            "timeout": 15,
            "n_jobs": 1,
            "pop_size": 2,
            "with_tuning":False,
            "logging_level": 20,
            #"t": 1000,
            "output_folder": "output"
        }


autoML_model = FedotIndustrial(
            **params)

autoML_model.load(path)


features = autoML_model.predict((data_array, clean_index))
result = []
for item in features:
   result.append(item[0]) 


for i in range(len(result)):
    print(f"Label - {labels[i]} Predict - {result[i]}")
    

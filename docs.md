# Документация об api

## Сервер (server_API)

### GET запросы

   
### */*

Выдает сбилженный сайт в виде страницы

### */get_loading_status*

Выдает процент загрузки или её статус в случае ошибки или завершения

 #### Удачный результат
 ```json
 {
  "result": false, 
  "message": "str", 
  "progress": "int"
 }
 ```
 
 #### Не удачный результат
 ```json
 {
  "result": false,
  "message": "str"
}
 ```


### */getEngines_tree*

Отправляет список объектов, соединенных по группам (станкам) в виде, нужном для генерации дерева

#### Удачный результат

```json
[
 {
  "id": "int",
  "label": "str",
  "open": true,
  "children": [{"id":  "str", "label":  "str", "children":  {}}]
 }
]
```

### */getClient_tree*

Отправляет список клиентов в виде нужном для генерации дерева

#### Удачный результат

```json
[
 {
  "id": "int",
  "label": "str",
  "open": true,
  "children": [{"id":  "str", "label":  "str"}]
 }
]
```

### */getModels_tree*

Отправляет список моделей в виде нужном для генерации дерева

#### Удачный результат

```json
[
 {
  "id": "int",
  "label": "str",
  "open": true,
  "children": [{"id":  "str", "label":  "str"}]
 }
]
```

### */getEngines*

Получаем список объектов

#### Удачный результат

```json
{
 "engines": [
  {
   "data_len": "int",
   "s3_sources": [
    "str"
   ],
   "spectr": [
    [
     [
      "float"
     ],
     [
      "float"
     ]
    ]
   ],
   "s3_save_filename": "str",
   "models_name": "str",
   "clients": "str",
   "s3_save_endpoint": "str",
   "mqtt": "str",
   "description": "str",
   "current_status_class": "int",
   "s3_save_access_key": "str",
   "mqtt_port": "str",
   "classes_names": [
    "str"
   ],
   "current_status": "str",
   "s3_save_secret_key": "str",
   "mqtt_password": "str",
   "general_system_id": "int",
   "s3_access_key": "str",
   "current_data": [
    [
     "float"
    ],
    [
     "float"
    ]
   ],
   "s3_save_region": "str",
   "mqtt_username": "str",
   "s3_secret_key": "str",
   "spectr_data": "null",
   "s3_save_folder": "str",
   "topic": [
    "str"
   ],
   "name": "str",
   "s3_region": "str",
   "system_status": "str",
   "s3_save_bucket": "str",
   "mqtt_data_field": "str",
   "s3_endpoint": "str",
   "status": "str"
  }
 ]
}
```

### */getMachines*

Возвращает список групп (станков)

#### Удачный результат

```json
{
  "stanks":
  [
    {
      "id": "int",
      "name": "str",
      "description": "str",
      "status": "str",
      "engines": "str",
      "good_statuses": "str",
      "s3_save_endpoint": "str",
      "s3_save_access_key": "str",
      "s3_save_secret_key": "str",
      "s3_save_region": "str",
      "s3_save_folder": "str",
      "s3_save_bucket": "str",
      "s3_save_filename": "str"
    }
  ]
}
```

### */getClients*

Возвращает список клиентов

#### Удачный результат

```json
{
 "clients": 
 [
  {
   "address": "str",
   "description": "str",
   "id": "int",
   "port": "str",
   "name": "str"
  }
 ]
}
```

### */getModels*

Возвращает список моделей

#### Удачный результат

```json
{
  "models":
  [
    {
      "model_name": "str",
      "description": "str",
      "data_shape": "list[int]",
      "model_classes": "list[str]",
      "model_good_name": "str"
    }
  ]
}
```

### */getEngines/{engine_id}*

> engine_id:**int** - идентификатор объекта

Возвращает информацию по конкретному объекту

#### Удачный результат

```json
{
 "engines":
  {
   "data_len": "int",
   "s3_sources": [
    "str"
   ],
   "spectr": [
    [
     [
      "float"
     ],
     [
      "float"
     ]
    ]
   ],
   "s3_save_filename": "str",
   "models_name": "str",
   "clients": "str",
   "s3_save_endpoint": "str",
   "mqtt": "str",
   "description": "str",
   "current_status_class": "int",
   "s3_save_access_key": "str",
   "mqtt_port": "str",
   "classes_names": [
    "str"
   ],
   "current_status": "str",
   "s3_save_secret_key": "str",
   "mqtt_password": "str",
   "general_system_id": "int",
   "s3_access_key": "str",
   "current_data": [
    [
     "float"
    ],
    [
     "float"
    ]
   ],
   "s3_save_region": "str",
   "mqtt_username": "str",
   "s3_secret_key": "str",
   "spectr_data": "null",
   "s3_save_folder": "str",
   "topic": [
    "str"
   ],
   "name": "str",
   "s3_region": "str",
   "system_status": "str",
   "s3_save_bucket": "str",
   "mqtt_data_field": "str",
   "s3_endpoint": "str",
   "status": "str"
  }
}
```

#### Неудачный результат

```json
false
```

### */getStanks/{stank_id}*

> stank_id:**int** - идентификатор группы

Возвращает информацию по конкретной группе

### Удачный результат

```json
{
  "stanks": {
    "name": "str",
    "engines": "str", 
    "description": "str",
    "s3_save_endpoint": "str",
    "s3_save_secret_key": "str",
    "s3_save_folder": "str",
    "s3_save_filename": "str",
    "id": "int",
    "status": "str",
    "good_statuses": "str",
    "s3_save_access_key": "str",
    "s3_save_region": "str",
    "s3_save_bucket": "str"
  }
}
```

#### Неудачный результат

```json
false
```

### */getClients/{client_id}*

> client_id:**int** - идентификатор клиента

Возвращает информацию по конкретному клиенту

#### Удачный результат
```json
{
 "clients":
  {
   "address": "str",
   "description": "str",
   "id": "int",
   "port": "str",
   "name": "str"
  }
}
```
#### Неудачный результат

```json
false
```

### */getModels/{model_name}*

> model_name:**str** - название модели

Возвращает информацию по конкретной модели

#### Удачный результат
```json
{
  "models": {
    "model_name": "str",
    "description": "str",
    "data_shape": "list[int]",
    "model_classes": "list[str]", 
    "model_good_name": "str"
  }
}
```

#### Неудачный результат

```json
false
```


### */get_train_status*

Проверяет статус обучения модели

#### Удачный результат
```json
{
  "message": "str",
  "status": true
}
```
#### Неудачный результат
```json
{
  "message": "str",
  "status": false
}
```

## POST запросы

### */get_data_points*

Возвращает данные для построения графиков и спектрограмм

#### Удачный результат

```json
{
 "result": true,
 "data": {
  "time_load_array": ["str"],
  "add_load_data": [["float"]],
  "add_load_colors": ["int"],
  "data_to_save": [[["float"], ["float"]]],
  "add_x_arr": ["int"],
  "spectr_array": [["float"]],
  "2d_data_X": ["float"],
  "2d_data_Y": ["float"],
  "3d_data_X": ["float"],
  "3d_data_Y": ["float"],
  "3d_data_Z": ["float"],
  "classes": ["int"],
  "folders_info": [
   {
    "data_len_new": "int",
    "samples": "int",
    "samples_seconds_len": "float",
    "total_files": "int"
   }
  ]
 }
}
```

#### Неудачный результат

```json
{
 "result": false
}
```

### */start_gathering_points*

Запускает процесс предикта и подготовки данных для графиков

> read_full_file:**bool** - флаг чтения полного файла<br>
> data_len:**int** - длина данных для обработки<br>
> samples_number:**int** - количество образцов<br>
> cluster_number:**int** - количество кластеров для кластеризации<br>
> futures:**[bool]** - массив флагов используемых фич [Mean temp, Sum, Amplitude, q95, STD, Trend, Fourier transform]<br>
> aws_access_key_id:**str** - AWS ключ доступа<br>
> aws_secret_access_key:**str** - AWS секретный ключ<br>
> aws_region:**str** - AWS регион<br>
> endpoint_url:**str** - URL endpoint S3 хранилища<br>
> bucket:**str** - имя основного бакета S3<br>
> folders:**[str]** - список путей к папкам с данными в основном бакете<br>
> telemetry_bucket:**str** - имя бакета S3 для телеметрии<br>
> telemetry_folders:**[str]** - список путей к папкам с телеметрией<br>
> clusterization:**str** - алгоритм кластеризации (SpectralClustering, MeanShift, KMeans и др.)

#### Результат

```json
{}
```


### */start_loading_data*

Запускает скачивание данных с сервера для их последующей обработки

> read_full_file:**bool** - флаг чтения полного файла<br>
> data_len:**int** - длина данных для обработки<br>
> samples_number:**int** - количество образцов<br>
> cluster_number:**int** - количество кластеров для кластеризации<br>
> futures:**[bool]** - массив флагов используемых фич [Mean temp, Sum, Amplitude, q95, STD, Trend, Fourier transform]<br>
> aws_access_key_id:**str** - AWS ключ доступа<br>
> aws_secret_access_key:**str** - AWS секретный ключ<br>
> aws_region:**str** - AWS регион<br>
> endpoint_url:**str** - URL endpoint S3 хранилища<br>
> bucket:**str** - имя основного бакета S3<br>
> folders:**[str]** - список путей к папкам с данными в основном бакете<br>
> telemetry_bucket:**str** - имя бакета S3 для телеметрии<br>
> telemetry_folders:**[str]** - список путей к папкам с телеметрией<br>
> clusterization:**str** - алгоритм кластеризации (SpectralClustering, MeanShift, KMeans и др.)


#### Результат

```json
{}
```


### */set_data_classes*

Устанавливает классы для предикта

> new_classes:**[str]** - список классов

#### Результат

```json
{}
```

### */delete_static_data*

Принудительно очищает кэш данных

#### Результат

```json
{}
```

### */deleteClient*

Удаление клиента по его id

> client_id:**int** - идентификатор клиента

#### Удачный результат

```json
{
 "result": true
}
```

#### Неудачный результат

```json
{
 "result": false,
 "error": "str"
}
```


### */deleteModel*

Удаление модели по идентификаторам

> model_id:**int** - идентификатор модели
> models_good_name:**str** - настоящее наименование модели

#### Удачный результат

```json
true
```

#### Неудачный результат

```json
false
```


### */deleteEngine*

Удаление объекта по его id

> engine_id:**int** - идентификатор объекта

#### Удачный результат

```json
{
 "result": true
}
```

#### Неудачный результат

```json
{
 "result": false,
 "error": "str"
}
```

### */deleteStank*

Удаление станка по его id, двигатели не удаляются

> id:**int** - идентификатор станка

#### Удачный результат

```json
{
 "result": true
}
```

#### Неудачный результат

```json
{
 "result": false,
 "error": "str"
}
```

### */download_model*

Скачать файл модели

> models_good_name:**str** - настоящее наименование модели

#### Удачный результат

**model.zip** - файл, с запакованной моделью

#### Неудачный результат

```json
{
 "result": false,
 "error": "str"
}
```

### */create_engine*

Создание нового объекта

> name:**str** - название объекта<br>
> description:**str** - описание объекта<br>
> data_len:**int** - длина данных для обработки<br>
> clients:**int** - ID выбранного клиента (из списка клиентов)<br>
> model_name:**str** - название модели (из списка моделей)<br>
> classes_names:**[str]** - список классов объекта<br>
> s3_access_key:**str** - ключ доступа S3<br>
> s3_secret_key:**str** - секретный ключ S3<br>
> s3_region:**str** - регион S3<br>
> s3_endpoint:**str** - endpoint S3 хранилища<br>
> s3_sources:**list[str]** - список источников S3<br>
> s3_save_endpoint:**str** - endpoint для сохранения в S3<br>
> s3_save_region:**str** - регион для сохранения в S3<br>
> s3_save_access_key:**str** - ключ доступа для сохранения в S3<br>
> s3_save_secret_key:**str** - секретный ключ для сохранения в S3<br>
> s3_save_folder:**str** - папка для сохранения в S3<br>
> s3_save_bucket:**str** - бакет для сохранения в S3<br>
> s3_save_filename:**str** - имя файла для сохранения (опционально)<br>
> mqtt:**str** - IP MQTT брокера (опционально)<br>
> mqtt_port:**str** - порт MQTT брокера (опционально)<br>
> mqtt_password:**str** - пароль MQTT (опционально)<br>
> mqtt_username:**str** - пользователь MQTT (опционально)<br>
> mqtt_data_field:**str** - поле данных MQTT (опционально)<br>
> topics:**[str]** - список MQTT топиков (опционально)<br>


#### Удачный результат

```json
{
 "result": true
}
```

#### Неудачный результат

```json
{
 "result": false, 
 "error": "str"
}
```

### */create_client*

Создание клиента

> name:**str** - название клиента<br>
> description:**str** - описание клиента<br>
> address:**str** - IP-адрес или доменное имя клиента<br>
> port:**str** - порт клиента<br>

#### Удачный результат

```json
{
 "result": true
}
```

#### Неудачный результат

```json
{
 "result": false, 
 "error": "str"
}
```

### */create_stank*

Создание новой группы

> name:**str** - название станка<br>
> description:**str** - описание станка<br>
> engines:**[int]** - список ID двигателей (general_system_id)<br>
> good_statuses:**{int: [str]}** - словарь с допустимыми статусами для каждого двигателя<br>
> s3_save_endpoint:**str** - endpoint для сохранения в S3<br>
> s3_save_access_key:**str** - ключ доступа для сохранения в S3<br>
> s3_save_secret_key:**str** - секретный ключ для сохранения в S3<br>
> s3_save_region:**str** - регион для сохранения в S3<br>
> s3_save_folder:**str** - папка для сохранения в S3<br>
> s3_save_bucket:**str** - бакет для сохранения в S3<br>
> s3_save_filename:**str** - имя файла для сохранения<br>

#### Удачный результат

```json
{
 "result": true
}
```

#### Неудачный результат

```json
{
 "result": false, 
 "error": "str"
}
```


### */update_engine*

Обновление данных о двигателе

> general_system_id:**int** - идентификатор объекта<br>
> name:**str** - название объекта<br>
> description:**str** - описание объекта<br>
> data_len:**int** - длина данных для обработки<br>
> clients:**int** - ID выбранного клиента (из списка клиентов)<br>
> model_name:**str** - название модели (из списка моделей)<br>
> classes_names:**[str]** - список классов объекта<br>
> s3_access_key:**str** - ключ доступа S3<br>
> s3_secret_key:**str** - секретный ключ S3<br>
> s3_region:**str** - регион S3<br>
> s3_endpoint:**str** - endpoint S3 хранилища<br>
> s3_sources:**list[str]** - список источников S3<br>
> s3_save_endpoint:**str** - endpoint для сохранения в S3<br>
> s3_save_region:**str** - регион для сохранения в S3<br>
> s3_save_access_key:**str** - ключ доступа для сохранения в S3<br>
> s3_save_secret_key:**str** - секретный ключ для сохранения в S3<br>
> s3_save_folder:**str** - папка для сохранения в S3<br>
> s3_save_bucket:**str** - бакет для сохранения в S3<br>
> s3_save_filename:**str** - имя файла для сохранения (опционально)<br>
> mqtt:**str** - IP MQTT брокера (опционально)<br>
> mqtt_port:**str** - порт MQTT брокера (опционально)<br>
> mqtt_password:**str** - пароль MQTT (опционально)<br>
> mqtt_username:**str** - пользователь MQTT (опционально)<br>
> mqtt_data_field:**str** - поле данных MQTT (опционально)<br>
> topics:**[str]** - список MQTT топиков (опционально)<br>

#### Удачный результат

```json
{
 "result": true
}
```

#### Неудачный результат

```json
{
 "result": false, 
 "error": "str"
}
```

### */update_model*

Обновление данных о модели

> model_name:**str** - техническое название модели (неизменяемое)<br>
> model_good_name:**str** - отображаемое название модели<br>
> description:**str** - описание модели<br>
> data_shape:**list[int]** - размерность данных модели<br>
> model_classes:**list[str]** - список классов модели<br>

#### Удачный результат

```json
{
 "result": true
}
```

#### Неудачный результат

```json
{
 "result": false, 
 "error": "str"
}
```

### */update_client*

Обновление данных о клиенте

> client_id:**int** - идентификатор клиента<br>
> name:**str** - название клиента<br>
> description:**str** - описание клиента<br>
> address:**str** - IP-адрес или доменное имя клиента<br>
> port:**str** - порт клиента<br>

#### Удачный результат

```json
{
 "result": true
}
```

#### Неудачный результат

```json
{
 "result": false, 
 "error": "str"
}
```

### */update_stank*

Обновление данных о группе

> stank_id:**int** - идентификатор станка<br>
> name:**str** - название станка<br>
> description:**str** - описание станка<br>
> engines:**[int]** - список ID двигателей (general_system_id)<br>
> good_statuses:**{int: [str]}** - словарь с допустимыми статусами для каждого двигателя<br>
> s3_save_endpoint:**str** - endpoint для сохранения в S3<br>
> s3_save_access_key:**str** - ключ доступа для сохранения в S3<br>
> s3_save_secret_key:**str** - секретный ключ для сохранения в S3<br>
> s3_save_region:**str** - регион для сохранения в S3<br>
> s3_save_folder:**str** - папка для сохранения в S3<br>
> s3_save_bucket:**str** - бакет для сохранения в S3<br>
> s3_save_filename:**str** - имя файла для сохранения<br>

#### Удачный результат

```json
{
 "result": true
}
```

#### Неудачный результат

```json
{
 "result": false, 
 "error": "str"
}
```

### */start_to_collect_samples*

Функция запускает получение сэмплов с клиента

> engine_id:**int** - идентификатор двигателя
> class:**str** - класс
> number:**int** - количество сэмплов

#### Удачный результат

```json
{
 "result": true
}
```

#### Неудачный результат

```json
{
 "result": false, 
 "error": "str"
}
```

### */set_data_for_training*

Установка данных для обучения модели

> data:**[{},{}]** - массив объектов с данными для обучения<br>
> name:**str** - название обучающей задачи<br>
> timeout:**int** - таймаут в минутах<br>
> n_jobs:**int** - количество параллельных задач (по умолчанию 1)<br>
> pop_size:**int** - размер популяции<br>
> use_spectr:**bool** - флаг использования спектральных данных (<br>
> lines:**int** - количество строк данных <br>
> seconds:**int** - количество секунд данных <br>
> description:**str** - описание задачи<br>

#### Удачный результат

```json
{
 "result": true, 
 "message": "str"
}
```

#### Неудачный результат

```json
{
 "result": false, 
 "message": "str"
}
```


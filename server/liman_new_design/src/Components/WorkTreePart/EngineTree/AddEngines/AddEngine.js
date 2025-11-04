import React, {useEffect, useState} from 'react';
import ClassNamesInput from "../../../standart_elements/DynamicInputs/ClassNamesInput";
import StandartButton from '../../../standart_elements/button/standartButton';

const AddEngine = () => {
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [clients, setClients] = useState([]);
    const [selectedClients, setSelectedClients] = useState(null);
    const [models, setModels] = useState([]);
    const [selectedModels, setSelectedModels] = useState([]);
    const [selectedClasses, setSelectedClasses] = useState([]);
    const [selectedS3, setSelectedS3] = useState([]);
    const [topics, setTopics] = useState([])

    useEffect(() => {
        const fetchClients = async () => {
            try {
                const response = await fetch('/getClients');
                if (response.ok) {
                    const clientsData = await response.json();
                    setClients(clientsData["clients"]);
                    setSelectedClients([clientsData["clients"][0].id]);
                } else {
                    setErrorMessage('Ошибка при загрузке клиентов');
                }
            } catch (error) {
                setErrorMessage(`Ошибка сети: ${error.message}`);
            }
        };

        fetchClients();

        const fetchModels = async () => {
            try {
                const response = await fetch('/getModels');
                if (response.ok) {
                    const clientsData = await response.json();
                    setModels(clientsData["models"]);
                    setSelectedModels([clientsData["models"][0].model_name]);
                } else {
                    setErrorMessage('Ошибка при загрузке клиентов');
                }
            } catch (error) {
                setErrorMessage(`Ошибка сети: ${error.message}`);
            }
        };

        fetchModels()
    }, []);

    const create_engine = async (event) => {
        event.preventDefault();

        const formData = new FormData(event.target);
        const engineData = Object.fromEntries(formData.entries());
        engineData.data_len = "1500"
        engineData.classes_names = selectedClasses;
        engineData.general_system_id = Number(engineData.general_system_id);
        engineData.data_len = Number(engineData.data_len);
        engineData.clients = selectedClients;
        engineData.model_name = selectedModels;
        engineData.s3_sources = selectedS3
        engineData.topic = topics

        if (typeof  selectedClients == "object")
            engineData.clients = selectedClients[0]

        try {
            const response = await fetch('/create_engine', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(engineData),
            });

            if (response.ok) {
                setSuccessMessage('Двигатель успешно зарегистрирован!');
                setErrorMessage('');
            } else {
                const errorData = await response.json();
                setErrorMessage(`Ошибка регистрации: ${errorData.detail || response.statusText}`);
                setSuccessMessage('');
            }
        } catch (error) {
            setErrorMessage(`Ошибка сети: ${error.message}`);
            setSuccessMessage('');
        }
    };

    const handleClientChange = (e) => {
            setSelectedClients(Number(e.target.value));
    };

    const handleModelChange = (event) => {
        const options = event.target.options;
        const selected = [];
        for (let i = 0; i < options.length; i++) {
            if (options[i].selected) {
                selected.push(options[i].value);
            }
        }
        setSelectedModels(selected);
    };


    return (
        <div className="add-engine-page">
            <h1 className="create-engine-header">Create object</h1>
            <div className="create-engine-container">
                {successMessage && <div className="success-message">{successMessage}</div>}
                {errorMessage && <div className="error-message">{errorMessage}</div>}
                <form className="engineForm" onSubmit={create_engine}>
                    <div className="inputsContainer">
                        <h4>Object name</h4>
                        <input className="input adaptive_placeholder" name="name"
                               placeholder="Write object name" required/>
                        <h4>Object description</h4>
                        <input className="input adaptive_placeholder" name="description"
                               placeholder="Write object description"/>
                        {/*<h4>Length of data</h4>*/}
                        {/*<input className="input adaptive_placeholder" name="data_len" placeholder="Write length of data"*/}
                        {/*       required/>*/}
                        <h4>Choose client</h4>
                        <select
                            className="input"
                            name="clients"
                            value={selectedClients}
                            onChange={handleClientChange}
                            required>
                            {clients.map(client => (
                                <option key={client.id} value={client.id}>
                                    {client.name}
                                </option>
                            ))}
                        </select>
                        <h4>Choose model</h4>
                        <select
                            className="input"
                            name="models"
                            value={selectedModels}
                            onChange={handleModelChange}
                            required>
                            {models.map(model => (
                                <option key={model.model_name} value={model.model_name}>
                                    {model.model_good_name}
                                </option>
                            ))}
                        </select>
                        <h4>Add classes</h4>
                        <ClassNamesInput
                            label="Classes"
                            btn_label="Add class"
                            classNames={selectedClasses}
                            onClassNamesChange={setSelectedClasses}
                        />
                        <h4>Write s3 access key</h4>
                        <input className="input" name="s3_access_key" placeholder="Write s3 access key" required/>
                        <h4>Write s3 secret key</h4>
                        <input className="input" name="s3_secret_key" placeholder="Write s3 secret key" required/>
                        <h4>Write s3 region</h4>
                        <input className="input" name="s3_region" placeholder="Write s3 region" required/>
                        <h4>Write s3 endpoint</h4>
                        <input className="input" name="s3_endpoint" placeholder="Write s3 endpoint" required/>
                        <h4>Write s3 sources</h4>
                        <ClassNamesInput
                            label="S3 sources"
                            btn_label="Add S3 source"
                            classNames={selectedS3}
                            onClassNamesChange={setSelectedS3}
                        />
                        <h4>Write s3 save endpoint</h4>
                        <input className="input" name="s3_save_endpoint" placeholder="Write s3 save endpoint" required/>
                        <h4>Write s3 save region</h4>
                        <input className="input" name="s3_save_region" placeholder="Write s3 save region" required/>
                        <h4>Write s3 save access key</h4>
                        <input className="input" name="s3_save_access_key" placeholder="Write s3 save access key"
                               required/>
                        <h4>Write s3 save secret key</h4>
                        <input className="input" name="s3_save_secret_key" placeholder="Write s3 save secret key"
                               required/>
                        <h4>Write s3 save folder</h4>
                        <input className="input" name="s3_save_folder" placeholder="Write s3 save folder" required/>
                        <h4>Write s3 save bucket</h4>
                        <input className="input" name="s3_save_bucket" placeholder="Write s3 save bucket" required/>
                        <h4>Write s3 save filename</h4>
                        <input className="input" name="s3_save_filename" placeholder="Write s3 save filename"/>
                        <h4>Write mqtt ip</h4>
                        <input className="input" name="mqtt" placeholder="Write mqtt ip"/>
                        <h4>Write mqtt port</h4>
                        <input className="input" name="mqtt_port" placeholder="Write mqtt port"/>
                        <h4>Write mqtt password</h4>
                        <input className="input" name="mqtt_password" placeholder="Write mqtt password"/>
                        <h4>Write mqtt username</h4>
                        <input className="input" name="mqtt_username" placeholder="Write mqtt username"/>
                        <h4>Write mqtt data field</h4>
                        <input className="input" name="mqtt_data_field" placeholder="Write mqtt data field"/>
                        <h4>Write mqtt topic</h4>
                        <ClassNamesInput
                            label="Mqtt topics"
                            btn_label="Add mqtt topic"
                            classNames={topics}
                            onClassNamesChange={setTopics}
                        />
                    </div>
                    <StandartButton type="submit"><span>Create object</span></StandartButton>
                </form>
            </div>
        </div>
    );
};

export default AddEngine;
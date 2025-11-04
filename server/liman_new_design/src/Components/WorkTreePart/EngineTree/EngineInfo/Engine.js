import React, {Component} from 'react';
import Plot from "react-plotly.js";
import StandartButton from "../../../standart_elements/button/standartButton";
import ClassNamesInput from "../../../standart_elements/DynamicInputs/ClassNamesInput";
import "./main_page.css";


class Engine extends Component {
   constructor(props) {
    super(props);

    const safeJsonParse = (str, defaultValue = []) => {
        try {
            return str ? JSON.parse(str) : defaultValue;
        } catch (e) {
            return defaultValue;
        }
    };
    console.log(props)
    this.state = {
        redact: false,
        inner_id: props.current_engine.inner_id,
        generalSystemId: props.current_engine.general_system_id,
        name: props.current_engine.name,
        description: props.current_engine.description,
        modelsName: props.current_engine.models_name,
        s3AccessKey: props.current_engine.s3_access_key,
        s3SecretKey: props.current_engine.s3_secret_key,
        s3Region: props.current_engine.s3_region,
        s3EndPoint: props.current_engine.s3_endpoint,
        current_data: props.current_engine.current_data,
        dataLen: props.current_engine.data_len,
        url: props.current_engine.url,
        clients: Number(props.current_engine.clients),
        selectedClients: props.current_engine.selected_clients || [],
        selectedModels: props.current_engine.selected_models || [],
        clientList: [],
        modelList: [],
        s3Sources: safeJsonParse(props.current_engine.s3_sources),
        classesNames: safeJsonParse(props.current_engine.classes_names),
        topic: safeJsonParse(props.current_engine.topic),
        s3SaveEndpoint: props.current_engine.s3_save_endpoint,
        s3SaveAccessKey: props.current_engine.s3_save_access_key,
        s3SaveSecretKey: props.current_engine.s3_save_secret_key,
        s3SaveRegion: props.current_engine.s3_save_region,
        s3SaveFolder: props.current_engine.s3_save_folder,
        s3SaveBucket: props.current_engine.s3_save_bucket,
        s3SaveFileName: props.current_engine.s3_save_filename,
        mqtt: props.current_engine.mqtt || "",
        mqtt_port: props.current_engine.mqtt_port || "",
        mqtt_password: props.current_engine.mqtt_password || "",
        mqtt_username: props.current_engine.mqtt_username || "",
        mqtt_data_field: props.current_engine.mqtt_data_field
    };
}

    componentWillReceiveProps(nextProps) {
        if (nextProps.current_engine.general_system_id !== this.state.generalSystemId) {
            this.setState({
                generalSystemId: nextProps.current_engine.general_system_id,
                name: nextProps.current_engine.name,
                description: nextProps.current_engine.description,
                modelsName: nextProps.current_engine.models_name,
                s3AccessKey: nextProps.current_engine.s3_access_key,
                s3SecretKey: nextProps.current_engine.s3_secret_key,
                s3Region: nextProps.current_engine.s3_region,
                s3EndPoint: nextProps.current_engine.s3_endpoint,
                s3Sources: JSON.parse(nextProps.current_engine.s3_sources),
                classesNames: JSON.parse(nextProps.current_engine.classes_names),
                current_data: nextProps.current_engine.current_data,
                dataLen: nextProps.current_engine.data_len,
                url: nextProps.current_engine.url,
                clients: Number(nextProps.current_engine.clients),
                selectedClients: nextProps.current_engine.selected_clients || [],
                selectedModels: nextProps.current_engine.selected_models || [],
            });
        }
    }

    handleClassNamesChange = (newClassNames) => {
        this.setState({classesNames: newClassNames});
    };
    handleS3EndpointsChange = (s3EndPoint) => {
        this.setState({s3Sources: s3EndPoint}, () => {
            console.log(this.state.s3Sources)
        });
    };

    componentDidUpdate(prevProps) {
        if (prevProps.current_engine.general_system_id !== this.props.current_engine.general_system_id) {
            this.setState({modelsName: this.props.current_engine.models_name});
        }
    }

    redact = () => {
        this.setState({redact: true});
    }

    delete = () => {
        fetch("/deleteEngine", {
            "method": "POST",
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                engine_id: this.state.generalSystemId
            })
        })
        window.location.reload()
    }

    componentDidMount() {
        this.interval = setInterval(() => {
            if (this.state.redact)
                return
            const fetchClients = async () => {
                try {
                    const response = await fetch('/getClients');
                    if (response.ok) {
                        const clientsData = await response.json();
                        this.setState({
                            clientList: clientsData.clients, selectedClients: clientsData.clients.filter(client =>
                                this.state.clients === client.id
                            ).map(client => client.id)
                        });
                    }
                } catch (error) {
                    console.error('Failed to fetch clients:', error);
                }
            };

            const fetchModels = async () => {
                try {
                    const response = await fetch('/getModels');
                    if (response.ok) {
                        const modelsData = await response.json();
                        this.setState({
                            modelList: modelsData.models, selectedModels: modelsData.models.filter(model =>
                                this.state.modelsName.includes(model.model_name)
                            ).map(model => model.model_name)
                        });
                    }
                } catch (error) {
                    console.error('Failed to fetch models:', error);
                }
            };

            fetchClients();
            fetchModels();
        }, 1000)
    }

    componentWillUnmount() {
        clearInterval(this.interval)
    }

    handleClientChange = (event) => {
        const options = event.target.options;
        const selected = Array.from(options).filter(option => option.selected).map(option => Number(option.value));
        this.setState({selectedClients: selected});
    };
    handleModelChange = (event) => {
        const options = event.target.options;
        const selected = Array.from(options).filter(option => option.selected).map(option => option.value);
        this.setState({selectedModels: selected});
    };
    handleTopicChange = (newTopic) => {
        this.setState({topic: [...newTopic]});
    };
    update_data = async (event) => {
        event.preventDefault();
        this.setState({redact: false});
        const formData = new FormData(event.target);
        const engineData = Object.fromEntries(formData.entries());
        try {
            engineData.classes_names = this.state.classesNames
            engineData.general_system_id = Number(this.props.current_engine.general_system_id);
            engineData.data_len = Number("1500");
            engineData.clients = this.state.selectedClients[0];
            engineData.model_name = this.state.selectedModels[0];
            engineData.s3_sources = this.state.s3Sources.map(item => item.trim());
            engineData.name = this.state.name
            engineData.description = this.state.description

            engineData.s3_save_endpoint = this.state.s3SaveEndpoint
            engineData.s3_save_region = this.state.s3SaveRegion
            engineData.s3_save_access_key = this.state.s3SaveAccessKey
            engineData.s3_save_secret_key = this.state.s3SaveSecretKey
            engineData.s3_save_folder = this.state.s3SaveFolder
            engineData.s3_save_bucket = this.state.s3SaveBucket
            engineData.s3_save_filename = this.state.s3SaveFileName
            engineData.mqtt = this.state.mqtt
            engineData.mqtt_port = this.state.mqtt_port
            engineData.mqtt_username = this.state.mqtt_username
            engineData.mqtt_password = this.state.mqtt_password
            engineData.topic = this.state.topic
        } catch (e) {
            console.log(e)
        }

        try {
            const response = await fetch('/update_engine', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(engineData),
            });

            if (response.ok) {
                console.log("Update successful");
                this.setState({modelsName: this.state.selectedModels[0]})
            } else {
                console.log("Update failed");
            }
        } catch (error) {
            console.error("Error during update:", error);
        }
    };

    // reboot = async (event) => {
    //     let res = await fetch("/reboot", {
    //         "method": "POST",
    //         headers: {
    //             "Content-Type": "application/json",
    //         },
    //         body: JSON.stringify({
    //             "id": this.state.generalSystemId
    //         })
    //     })
    // }

    render() {
        let listItems = <div></div>;

        // Добавляем проверку на существование current_data и что это массив
        if (this.props.current_engine?.current_data && Array.isArray(this.props.current_engine.current_data) &&
            this.state.s3Sources && this.state.s3Sources.length !== 0 && this.state.s3Sources[0] !== "") {

            listItems = this.props.current_engine.current_data.map((plotData, i) =>
                <div key={`plot-${i}`}>
                    <h2>Source: {this.state.s3Sources[i]}</h2>
                    <div className="container">
                        <div className="left-div">
                            <Plot
                                data={[{
                                    z: this.props.current_engine.spectr[i],
                                    zsmooth: 'best',
                                    colorscale: 'Viridis',
                                    type: 'heatmap'
                                }]}
                                layout={{
                                    width: 300, height: 500, paper_bgcolor: 'rgba(0,0,0,0)',
                                    plot_bgcolor: 'rgba(0,0,0,0)', font: {
                                        family: 'Courier New, monospace',
                                        size: 18,
                                        color: '#ffffff'
                                    }
                                }}
                            />
                        </div>
                        <div className="right-div">
                            <Plot
                                data={[{
                                    name: "Vibrations",
                                    x: plotData.map((_, i) => plotData.length - i),
                                    y: plotData,
                                    type: 'scatter',
                                    mode: 'lines',
                                    marker: {color: 'rgba(255,160,122,1)'},
                                    line: {shape: 'spline', width: 2},
                                }]}
                                layout={{
                                    title: 'Вибрация',
                                    width: 400,
                                    height: 500,
                                    xaxis: {
                                        title: '',
                                        zeroline: false,
                                        showline: false,
                                        showgrid: false,
                                        gridcolor: 'white',
                                        ticks: 'outside',
                                        tickcolor: 'white',
                                        tickfont: {size: 20, family: 'Inter', color: 'white'}
                                    },
                                    yaxis: {
                                        title: '',
                                        zeroline: false,
                                        showline: false,
                                        showgrid: false,
                                        gridcolor: 'white',
                                        tickfont: {size: 20, family: 'Inter', color: 'rgba(0,0,0,0)'}
                                    },
                                    paper_bgcolor: 'rgba(0,0,0,0)',
                                    plot_bgcolor: 'rgba(0,0,0,0)',
                                    legend: {
                                        font: {size: 20, family: "Inter", color: 'white'},
                                    },
                                    margin: {l: 30, r: 30, t: 30, b: 30},
                                }}
                            />
                        </div>
                    </div>
                </div>
            );
        } else {
            listItems = (<div><h2>No s3 sources or data available</h2></div>);
        }


        return (
            <div className="">
                <div className="information-block">
                    <div className="info-block">
                        <h2>ID:</h2>
                        <h3><span className="main-info"> {this.props.current_engine.general_system_id}</span></h3>
                    </div>
                    <div className="info-block">
                        <h2>Name: </h2>
                        <h3><span className="main-info model-name">{this.props.current_engine.name}</span></h3>
                    </div>
                    <div className="info-block">
                        <h2>Status:</h2>
                        <h3><span className="main-info"> {this.props.current_engine.status}</span></h3>
                    </div>
                    <div className="info-block">
                        <h2>Description:</h2>
                        <h3><span
                            className="main-info"> {this.props.current_engine.description || "Без описания"}</span></h3>
                    </div>
                    {/*<div className="info-block">*/}
                    {/*    <StandartButton onClick={this.reboot}>Reboot</StandartButton>*/}
                    {/*</div>*/}
                </div>
                <hr></hr>
                <div className="container">
                    <div class="left-div">{listItems}</div>
                    <div class="right-div">
                        <div className="client-info-container">
                            {this.state.redact === true ? (
                                <div className="change-info-container">
                                    <form className="engineForm" onSubmit={this.update_data}>
                                        {console.log("101010gergergre2222")}
                                        <div className='field-container'>
                                            Name
                                            <input
                                                placeholder="Наименование"
                                                className="input"
                                                type="text"
                                                name="name"
                                                value={this.state.name}
                                                onChange={(e) => this.setState({name: e.target.value})}
                                            />
                                            {console.log("7777777gergergre2222")}
                                            Description
                                            <input
                                                placeholder="Описание"
                                                className="input"
                                                type="text"
                                                name="name"
                                                value={this.state.description}
                                                onChange={(e) => this.setState({description: e.target.value})}
                                            />
                                            Model
                                            {console.log("666666gergergre2222")}
                                            <select
                                                className="input"
                                                name="models"
                                                value={this.state.selectedModels}
                                                onChange={this.handleModelChange}
                                                required>
                                                {this.state.modelList.map(model => (
                                                    <option key={model.model_name} value={model.model_name}>
                                                        {model.model_good_name}
                                                    </option>
                                                ))}
                                                {console.log("11212gergergre2222")}
                                            </select>
                                        </div>
                                        <div className='field-container'>
                                            s3 access key
                                            <input
                                                placeholder="Ключ доступа s3"
                                                className="input"
                                                type="text"
                                                name="s3_access_key"
                                                value={this.state.s3AccessKey}
                                                onChange={(e) => this.setState({s3AccessKey: e.target.value})}
                                            />
                                            s3 secret key
                                            <input
                                                placeholder="Секретный ключ s3"
                                                className="input"
                                                type="text"
                                                name="s3_secret_key"
                                                value={this.state.s3SecretKey}
                                                onChange={(e) => this.setState({s3SecretKey: e.target.value})}
                                            />
                                            s3 region
                                            <input
                                                placeholder="s3 регион"
                                                className="input"
                                                type="text"
                                                name="s3_region"
                                                value={this.state.s3Region}
                                                onChange={(e) => this.setState({s3Region: e.target.value})}
                                            />
                                            s3 endpoint
                                            <input
                                                placeholder="s3 endpoint"
                                                className="input"
                                                type="text"
                                                name="s3_endpoint"
                                                value={this.state.s3EndPoint}
                                                onChange={(e) => this.setState({s3EndPoint: e.target.value})}
                                            />
                                            S3 sources
                                            <ClassNamesInput
                                                classNames={this.state.s3Sources}
                                                onClassNamesChange={this.handleS3EndpointsChange}
                                            />
                                        </div>
                                        <div className='field-container'>
                                            Classes
                                            <ClassNamesInput
                                                classNames={this.state.classesNames}
                                                onClassNamesChange={this.handleClassNamesChange}
                                            />
                                            {/*Data length*/}
                                            {/*<input*/}
                                            {/*    placeholder="data len"*/}
                                            {/*    className="input"*/}
                                            {/*    type="text"*/}
                                            {/*    name="data_len"*/}
                                            {/*    value={this.state.dataLen}*/}
                                            {/*    onChange={(e) => this.setState({dataLen: e.target.value})}*/}
                                            {/*/>*/}
                                            Clients
                                            <select
                                                className="input"
                                                name="clients"
                                                value={this.state.selectedClients}
                                                onChange={this.handleClientChange}
                                                required>
                                                {this.state.clientList.map(client => (
                                                    <option key={client.id} value={client.id}>
                                                        {client.name}
                                                    </option>
                                                ))}
                                                {console.log("gergergre2222")}
                                            </select>
                                        </div>
                                        <div className="field-container">
                                            S3 save endpoint
                                            <input
                                                placeholder="S3 save endpoint"
                                                className="input"
                                                type="text"
                                                name="save_endpoint"
                                                value={this.state.s3SaveEndpoint}
                                                onChange={(e) => this.setState({s3SaveEndpoint: e.target.value})}
                                            />
                                            S3 save region
                                            <input
                                                placeholder="S3 save region"
                                                className="input"
                                                type="text"
                                                name="save_region"
                                                value={this.state.s3SaveRegion}
                                                onChange={(e) => this.setState({s3SaveRegion: e.target.value})}
                                            />
                                            S3 save access key
                                            <input
                                                placeholder="S3 save access key"
                                                className="input"
                                                type="text"
                                                name="save_access_key"
                                                value={this.state.s3SaveAccessKey}
                                                onChange={(e) => this.setState({s3SaveAccessKey: e.target.value})}
                                            />
                                            S3 save secret key
                                            <input
                                                placeholder="S3 save secret key"
                                                className="input"
                                                type="text"
                                                name="save_secret_key"
                                                value={this.state.s3SaveSecretKey}
                                                onChange={(e) => this.setState({s3SaveSecretKey: e.target.value})}
                                            />
                                            S3 save bucket
                                            <input
                                                placeholder="S3 save bucket"
                                                className="input"
                                                type="text"
                                                name="save_secret_key"
                                                value={this.state.s3SaveBucket}
                                                onChange={(e) => this.setState({s3SaveBucket: e.target.value})}
                                            />
                                            S3 save folder
                                            <input
                                                placeholder="S3 save folder"
                                                className="input"
                                                type="text"
                                                name="save_secret_key"
                                                value={this.state.s3SaveFolder}
                                                onChange={(e) => this.setState({s3SaveFolder: e.target.value})}
                                            />
                                            S3 save filename
                                            <input
                                                placeholder="S3 save filename"
                                                className="input"
                                                type="text"
                                                name="save_secret_key"
                                                value={this.state.s3SaveFileName}
                                                onChange={(e) => this.setState({s3SaveFileName: e.target.value})}
                                            />
                                        </div>
                                        <div className="field-container">
                                            mqtt ip
                                            <input
                                                placeholder="mqtt ip"
                                                className="input"
                                                type="text"
                                                name="mqtt_ip"
                                                value={this.state.mqtt}
                                                onChange={(e) => this.setState({mqtt: e.target.value})}
                                            />
                                            mqtt port
                                            <input
                                                placeholder="mqtt  port"
                                                className="input"
                                                defaultValue={"1883"}
                                                type="text"
                                                name="mqtt_port"
                                                value={this.state.mqtt_port}
                                                onChange={(e) => this.setState({mqtt_port: e.target.value})}
                                            />
                                            mqtt username
                                            <input
                                                placeholder="mqtt username"
                                                className="input"
                                                type="text"
                                                name="mqtt_username"
                                                value={this.state.mqtt_username}
                                                onChange={(e) => this.setState({mqtt_username: e.target.value})}
                                            />
                                            mqtt password
                                            <input
                                                placeholder="mqtt password"
                                                className="input"
                                                type="text"
                                                name="mqtt_password"
                                                value={this.state.mqtt_password}
                                                onChange={(e) => this.setState({mqtt_password: e.target.value})}
                                            />
                                            mqtt data field
                                            <input
                                                placeholder="mqtt data field"
                                                className="input"
                                                type="text"
                                                name="mqtt_data_field"
                                                value={this.state.mqtt_data_field}
                                                onChange={(e) => this.setState({mqtt_data_field: e.target.value})}
                                            />
                                            mqtt topic
                                            <ClassNamesInput
                                                classNames={this.state.topic}
                                                onClassNamesChange={this.handleTopicChange}
                                            />
                                        </div>
                                        <StandartButton type="submit">Write changes</StandartButton>
                                    </form>
                                </div>
                            ) : (
                                <div className="change-info-container">
                                    <div className='field-container'>
                                        <label className="general-label">
                                            Name:
                                            <div className="client-info-info">{this.state.name}</div>
                                        </label>
                                        <label className="general-label">
                                            Models Name:
                                            <div className="client-info-info">{this.state.modelsName}</div>
                                        </label>
                                        <label className="general-label">
                                            Description:
                                            <div className="client-info-info">{this.state.description}</div>
                                        </label>
                                    </div>
                                    <div className='field-container'>
                                        <label className="general-label">
                                            S3 Access Key:
                                            <div className="client-info-info">{this.state.s3AccessKey}</div>
                                        </label>
                                        <label className="general-label">
                                            S3 Secret Key:
                                            <div className="client-info-info">{this.state.s3SecretKey}</div>
                                        </label>
                                        <label className="general-label">
                                            S3 Region:
                                            <div className="client-info-info">{this.state.s3Region}</div>
                                        </label>
                                        <label className="general-label">
                                            S3 Endpoint:
                                            <div className="client-info-info">{this.state.s3EndPoint}</div>
                                        </label>
                                        <label className="general-label">
                                            S3 Sources:
                                            <div className="client-info-info">{this.state.s3Sources.join(', ')}</div>
                                        </label>
                                    </div>
                                    <div className='field-container'>
                                        <label className="general-label">
                                            Classes Names:
                                            <div className="client-info-info">{this.state.classesNames.join(', ')}</div>
                                        </label>
                                        {/*<label className="general-label">*/}
                                        {/*    Data Length:*/}
                                        {/*    <div className="client-info-info">{this.state.dataLen}</div>*/}
                                        {/*</label>*/}
                                        <label className="general-label">
                                            Clients:
                                            <div
                                                className="client-info-info">{this.state.selectedClients.join(', ')}</div>
                                        </label>
                                    </div>
                                    <div className="field-container">
                                        <label className="general-label">
                                            S3 save endpoint
                                            <div className="client-info-info">
                                                {this.state.s3SaveEndpoint}
                                            </div>
                                        </label>
                                        <label className="general-label">
                                            S3 save region
                                            <div className="client-info-info">
                                                {this.state.s3SaveRegion}
                                            </div>
                                        </label>
                                        <label className="general-label">
                                            S3 save access key
                                            <div className="client-info-info">
                                                {this.state.s3SaveAccessKey}
                                            </div>
                                        </label>
                                        <label className="general-label">
                                            S3 save secret key
                                            <div className="client-info-info">
                                                {this.state.s3SaveSecretKey}
                                            </div>
                                        </label>
                                        <label className="general-label">
                                            S3 save bucket
                                            <div className="client-info-info">
                                                {this.state.s3SaveBucket}
                                            </div>
                                        </label>
                                        <label className="general-label">
                                            S3 save folder
                                            <div className="client-info-info">
                                                {this.state.s3SaveFolder}
                                            </div>
                                        </label>
                                        <label className="general-label">
                                            S3 save filename
                                            <div className="client-info-info">
                                                {this.state.s3SaveFileName}
                                            </div>
                                        </label>
                                    </div>
                                    <div className="field-container">
                                        <label className="general-label">
                                            Mqtt ip
                                            <div className="client-info-info">
                                                {this.state.mqtt}
                                            </div>
                                        </label>
                                        <label className="general-label">
                                            Mqtt port
                                            <div className="client-info-info">
                                                {this.state.mqtt_port}
                                            </div>
                                        </label>
                                        <label className="general-label">
                                            Mqtt password
                                            <div className="client-info-info">
                                                {this.state.mqtt_password}
                                            </div>
                                        </label>
                                        <label className="general-label">
                                            Mqtt username
                                            <div className="client-info-info">
                                                {this.state.mqtt_username}
                                            </div>
                                        </label>
                                        <label className="general-label">
                                            Mqtt datafield
                                            <div className="client-info-info">
                                                {this.state.mqtt_data_field}
                                            </div>
                                        </label>
                                        <label className="general-label">
                                            Mqtt topic
                                            <div className="client-info-info">
                                                {this.state.topic.join(", ")}
                                            </div>
                                        </label>
                                    </div>
                                    <StandartButton className="standart-button"
                                                    onClick={this.redact}>Redact</StandartButton>
                                    <StandartButton className="standart-button"
                                                    onClick={this.delete}>Delete Engine</StandartButton>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    }
}

export default Engine;
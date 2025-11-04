import React from 'react';
import "./RedactModels.css"

import StandartButton from '../../../standart_elements/button/standartButton';
import ClassNamesInput from '../../../standart_elements/DynamicInputs/ClassNamesInput';
import LoaderPlaceholder from "../../../LoaderPlaceholder/LoaderPlaceholder";

class RedactModels extends React.Component {
    constructor(props) {
        super(props);

        this.state = {
            model: {},
            redact: false,
            model_good_name: "",
            description: "",
            model_name: this.props.model_name,
            data_shape: [],
            model_classes: [],
            saveStatus: null,
            loaded: false
        }
        this.save_model_in_s3 = this.save_model_in_s3.bind(this);
    }

    setNewData() {
        this.setState(
            {
                redact: false
            }
        )
        this.update_data()
    }


    componentWillReceiveProps(nextProps) {
        this.interval = setInterval(() => {
            fetch(`/getModels/${this.props.model_name}`)
                .then(res => res.json())
                .then(data => {
                    if (data["models"]) {
                        let model = data["models"];
                        if (model.model_good_name !== null && model.data_shape !== null && model.model_classes !== null) {
                            clearInterval(this.interval);
                        }

                        console.log(this.props.model_name)
                        console.log(model.model_good_name)

                        this.setState(prevState => ({
                            model_name: this.props.model_name,
                            model_good_name: model.model_good_name,
                            data_shape: model.data_shape,
                            model_classes: model.model_classes,
                            description: model.description,
                            model_save_folder: model.model_save_folder,
                            s3_bucket: model.s3_bucket,
                            s3_access_key: model.s3_access_key,
                            s3_secret_key: model.s3_secret_key ,
                            s3_endpoint_url: model.s3_endpoint_url ,
                            s3_region: model.s3_region
                        }));
                    }
                });
        }, 650);
    }

    handleShapeChange = (newClassNames) => {
        this.setState({data_shape: newClassNames});
    };

    handleClassesChange = (newClassNames) => {
        this.setState({model_classes: newClassNames});
    };

    componentDidMount() {
        this.interval = setInterval(() => {
            fetch(`/getModels/${this.props.model_name}`)
                .then(res => res.json())
                .then(data => {
                    if (data["models"]) {
                        this.setState({redact: false,})
                        let model = data["models"];
                        if (model.model_good_name !== null && model.data_shape !== null && model.model_classes !== null) {
                            clearInterval(this.interval);
                        }

                        this.setState(prevState => ({
                            model_good_name: model.model_good_name,
                            data_shape: model.data_shape,
                            model_classes: model.model_classes,
                            description: model.description,
                            model_save_folder: model.model_save_folder,
                            s3_bucket: model.s3_bucket,
                            s3_access_key: model.s3_access_key ,
                            s3_secret_key: model.s3_secret_key,
                            s3_endpoint_url: model.s3_endpoint_url,
                            s3_region: model.s3_region,
                            loaded: true,
                        }));
                    }
                });
        }, 650);
    }

    componentWillUnmount() {
        clearInterval(this.interval);
    }

    save_model_in_s3() {
        let modelName = this.state.model_name;
        this.setState({saveStatus: 'loading', saveMessage: 'Сохранение модели...'});

        fetch("/save_model_to_S3", {
            method: "POST",
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({model_name: modelName})
        })
            .then(res => res.json())
            .then(data => {
                if (data["result"]) {
                    this.setState({
                        saveStatus: 'success',
                        saveMessage: 'Модель успешно сохранена на сервер!'
                    });
                    console.log("Ok!");
                } else {
                    this.setState({
                        saveStatus: 'error',
                        saveMessage: data["error"] || 'Ошибка при сохранении модели'
                    });
                    console.log(data["error"]);
                }
            })
            .catch(error => {
                this.setState({
                    saveStatus: 'error',
                    saveMessage: 'Ошибка сети: ' + error.message
                });
                console.error("Fetch error:", error);
            });
    }

    update_data() {
        console.log(this.state.data_shape);

        let modelData = {
            "model_name": this.state.model_name,
            "model_good_name": this.state.model_good_name,
            "data_shape": this.state.data_shape,
            "model_classes": this.state.model_classes,
            "description": this.state.description,
            "model_save_folder": this.state.model_save_folder,
            "s3_bucket": this.state.s3_bucket || "",
            "s3_access_key": this.state.s3_access_key || "",
            "s3_secret_key": this.state.s3_secret_key || "",
            "s3_endpoint_url": this.state.s3_endpoint_url || "",
            "s3_region": this.state.s3_region || ""
        }

        try {
            const response = fetch('/update_model', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(modelData),
            });

            if (response.ok) {
                console.log("all cool");
            } else {
                console.log("bad");
            }
        } catch (error) {
            console.log("bad error");
        }
    };


    checkDataCompleted() {
        const requiredFields = [
            's3_access_key',
            's3_secret_key',
            's3_bucket',
            's3_endpoint_url',
            's3_region'
        ];

        return requiredFields.every(field => this.state[field] !== "");
    }

    render() {
        return (
            this.state.loaded ? (
                <div className="">
                    {this.state.saveStatus && (
                        <div className={`save-status ${this.state.saveStatus}`}>
                            {this.state.saveStatus === 'loading' && (
                                <div className="status-loading">
                                    <div className="spinner"></div>
                                    <span>{this.state.saveMessage}</span>
                                </div>
                            )}
                            {this.state.saveStatus === 'success' && (
                                <div className="status-success">
                                    <span>✓</span>
                                    <span>{this.state.saveMessage}</span>
                                </div>
                            )}
                            {this.state.saveStatus === 'error' && (
                                <div className="status-error">
                                    <span>✗</span>
                                    <span>{this.state.saveMessage}</span>
                                </div>
                            )}
                        </div>
                    )}
                    {this.state.redact === true ? (
                        <div className="redact-models-page change-info-container">
                            <form className="engineForm" onSubmit={this.update_data}>
                                <input
                                    placeholder="Имя модели"
                                    className="input"
                                    type="text"
                                    name="model_good_name"
                                    value={this.state.model_good_name}
                                    onChange={(e) => this.setState({model_good_name: e.target.value})}
                                />
                                <input
                                    placeholder="Description"
                                    className="input"
                                    type="text"
                                    name="description"
                                    value={this.state.description}
                                    onChange={(e) => this.setState({description: e.target.value})}
                                />
                                <ClassNamesInput
                                    label="Model classes"
                                    classNames={this.state.model_classes}
                                    onClassNamesChange={this.handleClassesChange}
                                />
                                <ClassNamesInput
                                    label="Data shape"
                                    classNames={this.state.data_shape}
                                    onClassNamesChange={this.handleShapeChange}
                                />
                                <input
                                    placeholder="Model save folder"
                                    className="input"
                                    type="text"
                                    name="model_save_folder"
                                    value={this.state.model_save_folder}
                                    onChange={(e) => this.setState({model_save_folder: e.target.value})}
                                />
                                <input
                                    placeholder="s3 bucket"
                                    className="input"
                                    type="text"
                                    name="s3_bucket"
                                    value={this.state.s3_bucket}
                                    onChange={(e) => this.setState({s3_bucket: e.target.value})}
                                />
                                <input
                                    placeholder="s3 access key"
                                    className="input"
                                    type="text"
                                    name="s3_access_key"
                                    value={this.state.s3_access_key}
                                    onChange={(e) => this.setState({s3_access_key: e.target.value})}
                                />
                                <input
                                    placeholder="s3 secret key"
                                    className="input"
                                    type="text"
                                    name="s3_secret_key"
                                    value={this.state.s3_secret_key}
                                    onChange={(e) => this.setState({s3_secret_key: e.target.value})}
                                />
                                <input
                                    placeholder="s3 endpoint url"
                                    className="input"
                                    type="text"
                                    name="s3_endpoint_url"
                                    value={this.state.s3_endpoint_url}
                                    onChange={(e) => this.setState({s3_endpoint_url: e.target.value})}
                                />
                                <input
                                    placeholder="s3 s3_region"
                                    className="input"
                                    type="text"
                                    name="s3_region"
                                    value={this.state.s3_region}
                                    onChange={(e) => this.setState({s3_region: e.target.value})}
                                />
                                <StandartButton type="submit"
                                                onClick={() => this.setNewData()}>Write changes</StandartButton>
                            </form>
                        </div>
                    ) : (
                        <div className="redact-models-page change-info-container">
                            <label className="general-label">
                                Model name
                                <div className="client-info-info">{this.state.model_good_name}</div>
                            </label>
                            <label className="general-label">
                                Model description
                                <div className="client-info-info">{this.state.description}</div>
                            </label>
                            <label className="general-label">
                                Model classes
                                <div
                                    className="client-info-info">{this.state.model_classes ? this.state.model_classes.join(', ') : ''}</div>
                            </label>
                            <label className="general-label">
                                Data shape
                                <div
                                    className="client-info-info">{this.state.data_shape ? this.state.data_shape.join(', ') : ''}</div>
                            </label>
                            <label className="general-label">
                                Model save folder
                                <div
                                    className="client-info-info">{this.state.model_save_folder}
                                </div>
                            </label>
                            <label className="general-label">
                                S3 bucket
                                <div
                                    className="client-info-info">{this.state.s3_bucket}
                                </div>
                            </label>
                            <label className="general-label">
                                S3 access key
                                <div
                                    className="client-info-info">{this.state.s3_access_key}
                                </div>
                            </label>
                            <label className="general-label">
                                S3 secret key
                                <div
                                    className="client-info-info">{this.state.s3_secret_key}
                                </div>
                            </label>
                            <label className="general-label">
                                S3 endpoint url
                                <div
                                    className="client-info-info">{this.state.s3_endpoint_url}
                                </div>
                            </label>
                            <label className="general-label">
                                s3_region
                                <div
                                    className="client-info-info">{this.state.s3_region}
                                </div>
                            </label>
                            <StandartButton className="standart-button" type=""
                                            onClick={(e) => this.setState({redact: true})}>Change</StandartButton>
                            {this.checkDataCompleted() ? (<StandartButton className="standart-button" type=""
                                                                          onClick={this.save_model_in_s3}>Save model to
                                s3</StandartButton>) : null}
                        </div>

                    )}

                </div>
            ) : (<LoaderPlaceholder/>)
        );
    }
}

export default RedactModels

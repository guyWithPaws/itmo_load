import React from 'react';
import "./RedactClients.css"

import StandartButton from "../../../standart_elements/button/standartButton";
import LoaderPlaceholder from "../../../LoaderPlaceholder/LoaderPlaceholder";


class RedactClients extends React.Component {
    constructor(props) {
        super(props);

        this.state = {
            redact: false,
            name: "",
            description: "",
            id: this.props.id,
            address: "",
            port: "",
            loaded: false,
        }

    }

    componentWillReceiveProps(nextProps) {
        this.interval = setInterval(() => {
            fetch(`/getClients/${this.props.id}`)
                .then(res => res.json())
                .then(data => {
                    if (data["clients"]) {
                        let client = data["clients"];
                        if (client.name !== null && client.address !== null && client.port !== null) {
                            clearInterval(this.interval);
                        }

                        this.setState(prevState => ({
                            id: this.props.id,
                            name: client.name,
                            address: client.address,
                            port: client.port,
                            description: client.description,
                        }));
                    }
                });
        }, 650);
    }

    componentDidMount() {
        this.interval = setInterval(() => {
            fetch(`/getClients/${this.props.id}`)
                .then(res => res.json())
                .then(data => {
                    if (data["clients"]) {
                        let client = data["clients"];
                        if (client.name !== null && client.address !== null && client.port !== null) {
                            clearInterval(this.interval);
                        }

                        this.setState(prevState => ({
                            name: client.name,
                            address: client.address,
                            port: client.port,
                            description: client.description,
                            loaded: true,
                        }));
                    }
                });
        }, 650);
    }

    componentWillUnmount() {
        clearInterval(this.interval);
    }

    update_data = async () => {
        this.setState({redact: false})
        //event.preventDefault();
        this.state.redact = false;

        const clientData = {}
        clientData.id = this.props.id
        clientData.name = this.state.name
        clientData.address = this.state.address
        clientData.port = this.state.port
        clientData.description = this.state.description
        const response = await fetch('/update_client', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(clientData),
        });

        if (response.ok) {
            console.log("all cool");
        } else {
            console.log("bad");
        }

    };


    render() {
        return (
            this.state.loaded ? (
            <div className="">
                <div className=''>
                {this.state.redact === true ? (
                    <div className="redact-models-page">
                        <form className="engineForm">
                            Client name
                            <input
                                placeholder="Client name"
                                className="input"
                                type="text"
                                name="name"
                                value={this.state.name}
                                onChange={(e) => this.setState({name: e.target.value})}
                            />
                            Client description
                            <input
                                placeholder="Client description"
                                className="input"
                                type="text"
                                name="name"
                                value={this.state.description}
                                onChange={(e) => this.setState({description: e.target.value})}
                            />
                            Client address
                            <input
                                placeholder="Client address"
                                className="input"
                                type="text"
                                name="address"
                                value={this.state.address}
                                onChange={(e) => this.setState({address: e.target.value})}
                            />
                            Client port
                            <input
                                placeholder="Client port"
                                className="input"
                                type="text"
                                name="port"
                                value={this.state.port}
                                onChange={(e) => this.setState({port: e.target.value})}
                            />
                            <StandartButton onClick={this.update_data}>Write changes</StandartButton>
                        </form>
                    </div>
                ) : (
                    <div className="redact-models-page change-info-container">
                        <label className="general-label">
                            Client name
                            <div className="client-info-info">{this.state.name}</div>
                        </label>
                        <label className="general-label">
                            Client description
                            <div className="client-info-info">{this.state.description}</div>
                        </label>
                        <label className="general-label">
                            Client address
                            <div
                                className="client-info-info">{this.state.address ? this.state.address : ''}</div>
                        </label>
                        <label className="general-label">
                            Client port
                            <div
                                className="client-info-info">{this.state.port ? this.state.port : ''}</div>
                        </label>
                        <StandartButton className="standart-button" type=""
                                        onClick={(e) => this.setState({redact: true})}>Redact</StandartButton>
                    </div>

                )}
                </div>
            </div>
                ) : (<LoaderPlaceholder/>)
        );
    }
}

export default RedactClients

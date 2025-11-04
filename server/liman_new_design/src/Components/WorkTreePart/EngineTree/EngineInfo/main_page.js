import React from 'react';
import StandartButton from '../../../standart_elements/button/standartButton';
import {connect} from 'react-redux';
import Engine from "./Engine"
import "./main_page.css";
import LoaderPlaceholder from "../../../LoaderPlaceholder/LoaderPlaceholder";

class EngineInfo extends React.Component {
    constructor(props) {
        super(props);

        this.state = {
            engine: {},
            chartReferences: {},
            data: {},
            engineId: this.props.currentEngine,
            samples_number: 10,
            class: "class_1",
            loaded: false,
        }

        this.start_to_collect_samples = this.start_to_collect_samples.bind(this);
        this.handleChange = this.handleChange.bind(this);
        this.handleChangeClass = this.handleChangeClass.bind(this);
    }

    componentDidUpdate(prevProps, prevState, snapshot) {
         if (this.props.currentEngine !== prevProps.currentEngine) {
            clearInterval(this.interval);
            this.setState({loaded: false}, () => {
                this.componentDidMount();
            });
        }
    }

    componentDidMount() {

        this.abortController = new AbortController();
        this.interval = setInterval(() => {
            fetch(`/getEngines/${this.props.currentEngine}`, {
                signal: this.abortController.signal
            })
                .then(res => {
                    if (!res.ok) throw new Error("Network response was not ok");
                    return res.json();
                })
                .then(data => {
                    if (data?.engines) {
                        this.setState({
                            engine: data.engines,
                            loaded: true,
                        });
                    }
                })
                .catch(error => {
                    if (error.name !== "AbortError") {
                        console.error("Fetch error:", error);
                    }
                });
        }, 1000);
    }

    componentWillReceiveProps(nextProps) {
        console.log("_____________________pppppp")
        console.log(this.state.currentEngine)
    }

    componentWillUnmount() {
        clearInterval(this.interval);
        this.abortController.abort();
    }

    start_to_collect_samples() {
        console.log("_____________________")
        console.log(this.state.class)
        const requestOptions = {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                "engine_id": this.props.currentEngine,
                "class": this.state.class,
                "number": this.state.samples_number
            })
        };
        fetch('/start_to_collect_samples', requestOptions).then(r => console.log(r))
    }

    handleChange = (e) => {
        this.setState({
            samples_number: e.target.value
        })
    };

    handleChangeClass = (e) => {
        this.setState({
            class: e.target.value
        })
    };

    render() {
        const {engine, data} = this.state;
        if (this.state.engineId === -1) {
            return (
                <div></div>
            )

        }

        return (
            this.state.loaded ? (
                <div>
                    <div className='engine-container'>
                        {engine && Object.keys(engine).length > 0 ? (
                            <Engine
                                key={this.props.currentEngine}
                                current_engine={this.state.engine}
                            />
                        ) : (
                            <div style={{textAlign: 'center', marginTop: '20px'}}>
                                <h3>Не обнаружено!</h3>
                            </div>
                        )}
                    </div>
                    <div style={{display: 'none'}}>
                        <div className="data-gather-container">
                            <div className="change-info-container-custom">
                                <label className="general-label">Class:</label>
                                <input
                                    placeholder="Class"
                                    className="input"
                                    type="text"
                                    name="general_system_id"
                                    style={{border: "#FFFFF", borderStyle: "solid", width: "300px"}}
                                    value={this.state.class}
                                    onChange={(e) => this.handleChangeClass(e)}
                                />
                            </div>
                            <div className="change-info-container-custom">
                                <label className="general-label">Number of samples to collect:</label>
                                <input
                                    placeholder="Number of samples to collect:"
                                    className="input"
                                    type="number"
                                    name="general_system_id"
                                    style={{border: "#FFFFF", borderStyle: "solid", width: "300px"}}
                                    value={this.state.samples_number}
                                    onChange={(e) => this.handleChange(e)}
                                />
                            </div>
                            <StandartButton className="standart-button" type=""
                                            onClick={this.start_to_collect_samples}>Start to collect
                                samples</StandartButton>
                        </div>
                    </div>

                </div>
            ) : (<LoaderPlaceholder/>)
        );
    }
}

const mapStateToProps = (state) => ({
    currentEngine: state.currentEngine,
});

export default connect(mapStateToProps)(EngineInfo);
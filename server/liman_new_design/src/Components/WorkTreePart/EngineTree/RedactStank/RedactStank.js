import React, {useEffect, useState} from 'react';
import StandartButton from "../../../standart_elements/button/standartButton";
import {connect} from "react-redux";
import "./RedactStank.css"
import LoaderPlaceholder from "../../../LoaderPlaceholder/LoaderPlaceholder";
import {setCurrenEngine, setCurrentStank} from "../../../../redux/intActions";


const RedactStank = (stankId) => {
    const [redact, setRedact] = useState(false)
    const [name, setName] = useState("");
    const [id, setId] = useState(stankId.stankId);
    const [description, setDescription] = useState("");
    const [engines, setEngines] = useState([]);
    const [status, setStatus] = useState("");
    const [s3_save_endpoint, setS3SaveEndpoint] = useState("");
    const [s3_save_access_key, setS3SaveAccessKey] = useState("");
    const [s3_save_secret_key, setS3SaveSecretKey] = useState("");
    const [s3_save_region, setS3SaveRegion] = useState("");
    const [s3_save_folder, setS3SaveFolder] = useState("");
    const [s3_save_bucket, setS3SaveBucket] = useState("");
    const [s3_save_filename, setS3SaveFileName] = useState("");
    const [selectedEngines, setSelectedEngines] = useState([])
    const [selectedGoodStatuses, setSelectedGoodStatuses] = useState([])
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [isLoaded, setIsLoaded] = useState(false)

    useEffect(() => {
        fetch("getEngines")
            .then(res => res.json())
            .then(data => {
                setEngines(data["engines"])
            })

        fetch(`getStanks/${stankId.stankId}`)
            .then(res => res.json())
            .then(data => {
                setRedact(false)
                setId(null)

                console.log(data)
                let stank = data["stanks"]
                setId(stank["id"])
                setName(stank["name"])
                setDescription(stank["description"])
                setSelectedEngines(JSON.parse(stank["engines"]))
                setStatus(stank["status"])
                setSelectedGoodStatuses(JSON.parse(stank["good_statuses"]))
                setS3SaveEndpoint(stank["s3_save_endpoint"])
                setS3SaveBucket(stank["s3_save_bucket"])
                setS3SaveAccessKey(stank["s3_save_access_key"])
                setS3SaveFileName(stank["s3_save_filename"])
                setS3SaveFolder(stank["s3_save_folder"])
                setS3SaveRegion(stank["s3_save_region"])
                setS3SaveSecretKey(stank["s3_save_secret_key"])
            })
        setIsLoaded(true)

    }, [stankId.stankId])

    useEffect(() => {
        return () => {
            setRedact(false);
            if (isLoaded) {
                setIsLoaded(false)
                setCurrentStank(-2)
                setCurrenEngine(-3)
            }
        };
    }, []);

    const handleSelectEngine = (event) => {
        const selected = Array.from(event.target.selectedOptions)
            .map(option => Number(option.value));
        setSelectedEngines(selected);
        setSelectedGoodStatuses({});
    };

    const handleSelectedStatuses = (engineId) => (event) => {
        const selectedOptions = Array.from(event.target.options)
            .filter(option => option.selected)
            .map(option => option.value);

        setSelectedGoodStatuses(prev => ({
            ...prev,
            [engineId]: selectedOptions
        }));
    };

    const getSelectedEngineNames = () => {
        return selectedEngines.map(engineId => {
            const engine = engines.find(e => e.general_system_id === engineId);
            return engine ? engine.name : '';
        }).join(', ');
    };

    const getSelectedGoodNames = () => {
        return Object.values(selectedGoodStatuses).flat().map(status => status).join(", ")
    };

    const setStankData = () => {
        setRedact(false)

        const stankData = {}
        stankData.id = id
        stankData.name = name
        stankData.description = description
        stankData.status = status
        stankData.engines = selectedEngines
        stankData.good_statuses = selectedGoodStatuses
        stankData.s3_save_endpoint = s3_save_endpoint
        stankData.s3_save_access_key = s3_save_access_key
        stankData.s3_save_secret_key = s3_save_secret_key
        stankData.s3_save_region = s3_save_region
        stankData.s3_save_folder = s3_save_folder
        stankData.s3_save_bucket = s3_save_bucket
        stankData.s3_save_filename = s3_save_filename

        return stankData
    }

    const update_data = async () => {


        const response = await fetch('/update_stank', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(setStankData()),
        });

        if (response.ok) {
            setSuccessMessage("Data Updated")
        } else {
            setErrorMessage("Error!")
        }

    };

    const drop_stank = async () => {

        const response = await fetch('/deleteStank', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(setStankData()),
        });

        if (response.ok) {
            setSuccessMessage("Drop stank!")
        } else {
            setErrorMessage("Error!")
        }

        setCurrentStank(-1)
        setCurrenEngine(-1)
    }


    return (
        isLoaded ? (
            <div className="">
                <div className=''>
                    {redact === true ? (
                        <div className="redact-models-page">
                            <form className="stanks-form">
                                Machine name
                                <input
                                    placeholder="Machine name"
                                    className="input"
                                    type="text"
                                    name="name"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                                Machine description
                                <input
                                    placeholder="Machine description"
                                    className="input"
                                    type="text"
                                    name="description"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                />
                                Write s3 save endpoint
                                <input className="input" name="s3_save_endpoint" value={s3_save_endpoint}
                                       onChange={(e) => setS3SaveEndpoint(e.target.value)}
                                       placeholder="Write s3 save endpoint"
                                       required/>
                                Write s3 save region
                                <input
                                    className="input"
                                    name="s3_save_region"
                                    value={s3_save_region}
                                    onChange={(e) => setS3SaveRegion(e.target.value)}
                                    placeholder="Write s3 save region"
                                    required
                                />
                                Write s3 save access key
                                <input className="input" name="s3_save_access_key" value={s3_save_access_key}
                                       onChange={(e) => setS3SaveAccessKey(e.target.value)}
                                       placeholder="Write s3 save access key"
                                       required/>
                                Write s3 save secret key
                                <input
                                    className="input"
                                    name="s3_save_secret_key"
                                    value={s3_save_secret_key}
                                    onChange={(e) => setS3SaveSecretKey(e.target.value)}
                                    placeholder="Write s3 save secret key"
                                    required
                                />
                                Write s3 save folder
                                <input
                                    className="input"
                                    name="s3_save_folder"
                                    value={s3_save_folder}
                                    onChange={(e) => setS3SaveFolder(e.target.value)}
                                    placeholder="Write s3 save folder"
                                    required
                                />
                                Write s3 save bucket
                                <input
                                    className="input"
                                    name="s3_save_bucket"
                                    value={s3_save_bucket}
                                    onChange={(e) => setS3SaveBucket(e.target.value)}
                                    placeholder="Write s3 save bucket"
                                    required
                                />
                                Write s3 save filename
                                <input
                                    className="input"
                                    name="s3_save_filename"
                                    value={s3_save_filename}
                                    onChange={(e) => setS3SaveFileName(e.target.value)}
                                    placeholder="Write s3 save filename"
                                    required
                                />
                                Engines
                                <select
                                    className="input"
                                    name="engines"
                                    value={selectedEngines}
                                    onChange={handleSelectEngine}
                                    multiple
                                    required>
                                    {engines.map(engine => (
                                        <option key={engine.general_system_id} value={engine.general_system_id}>
                                            {engine.name}
                                        </option>
                                    ))}
                                </select>
                                <div>
                                    {selectedEngines.map(selectedEngineId => {
                                        const engine = engines.find(engine => engine.general_system_id === selectedEngineId);
                                        if (!engine) {
                                            return <></>;
                                        }
                                        return (
                                            <div key={selectedEngineId}>
                                                <label>Select good statuses for engine: {engine.name}</label>
                                                <select
                                                    className="input"
                                                    name={`goodStatuses-${selectedEngineId}`}
                                                    multiple
                                                    value={selectedGoodStatuses[selectedEngineId] || []}
                                                    onChange={handleSelectedStatuses(selectedEngineId)}>
                                                    {engine.classes_names && Array.isArray(JSON.parse(engine.classes_names)) ? (
                                                        JSON.parse(engine.classes_names).map((className, index) => (
                                                            <option key={`${selectedEngineId}-${index}`}
                                                                    value={className}>
                                                                {className}
                                                            </option>
                                                        ))
                                                    ) : (
                                                        <></>
                                                    )}
                                                </select>
                                            </div>
                                        );
                                    })}
                                </div>
                                <StandartButton className="standart-button" style={{width: "100%"}} onClick={update_data}>Write changes</StandartButton>
                            </form>
                        </div>
                    ) : (
                        <div className="stanks-redact">
                            <div className="status">Status <span className="status-num">{status}</span></div>
                            <div className="redact-models-page change-info-container">
                                <label className="general-label">
                                    Machine name
                                    <div className="client-info-info">{name}</div>
                                </label>
                                <label className="general-label">
                                    Machine description
                                    <div className="client-info-info">{description}</div>
                                </label>
                                <label className="general-label">
                                    S3 save endpoint
                                    <div className="client-info-info">{s3_save_endpoint}</div>
                                </label>
                                <label className="general-label">
                                    S3 save region
                                    <div className="client-info-info">{s3_save_region}</div>
                                </label>
                                <label className="general-label">
                                    S3 save access key
                                    <div className="client-info-info">{s3_save_access_key}</div>
                                </label>
                                <label className="general-label">
                                    S3 save secret key
                                    <div className="client-info-info">{s3_save_secret_key}</div>
                                </label>
                                <label className="general-label">
                                    S3 save folder
                                    <div className="client-info-info">{s3_save_folder}</div>
                                </label>
                                <label className="general-label">
                                    S3 save bucket
                                    <div className="client-info-info">{s3_save_bucket}</div>
                                </label>
                                <label className="general-label">
                                    S3 save filename
                                    <div className="client-info-info">{s3_save_filename}</div>
                                </label>
                                <label className="general-label">
                                    Machine engines
                                    <div
                                        className="client-info-info">{getSelectedEngineNames()}
                                    </div>
                                </label>
                                <label className="general-label">
                                    Machine good statuses
                                    <div
                                        className="client-info-info">{getSelectedGoodNames()}
                                    </div>
                                </label>
                                <StandartButton className="standart-button" type="" style={{width: "100%"}}
                                                onClick={(e) => setRedact(true)}>Redact</StandartButton>
                                <StandartButton onClick={drop_stank}>Drop stank</StandartButton>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        ) : (<LoaderPlaceholder/>)
    );
};

const mapStateToProps = (state) => ({
    stankId: state.currentStank,
});

export default connect(mapStateToProps)(RedactStank);
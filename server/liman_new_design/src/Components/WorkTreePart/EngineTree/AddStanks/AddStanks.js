import React, {useEffect, useState} from 'react';
import "./AddStanks.css";
import StandartButton from "../../../standart_elements/button/standartButton";
import LoaderPlaceholder from "../../../LoaderPlaceholder/LoaderPlaceholder";

const AddStanks = () => {
    const [name, setName] = useState(null);
    const [s3_save_endpoint, setS3SaveEndpoint] = useState(null);
    const [s3_save_access_key, setS3SaveAccessKey] = useState(null);
    const [s3_save_secret_key, setS3SaveSecretKey] = useState(null);
    const [s3_save_region, setS3SaveRegion] = useState(null);
    const [s3_save_folder, setS3SaveFolder] = useState(null);
    const [s3_save_bucket, setS3SaveBucket] = useState(null);
    const [s3_save_filename, setS3SaveFileName] = useState(null);
    const [description, setDescription] = useState("");
    const [engines, setEngines] = useState([]);
    const [goodStatuses, setGoodStatuses] = useState({});
    const [selectedGoodStatuses, setSelectedGoodStatuses] = useState([]);
    const [selectedEngines, setSelectedEngines] = useState([])
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [isLoaded, setIsLoaded] = useState(false)


    useEffect(() => {
        fetch("getEngines")
            .then(res => res.json())
            .then(data => {
                setEngines(data["engines"])
                setIsLoaded(true)
            })
    }, [])


    const handleSelectEngine = (event) => {
        const selected = Array.from(event.target.selectedOptions)
            .map(option => Number(option.value));
        setSelectedEngines(selected);
        setGoodStatuses({});
    };

    const handleSelectedStatuses = (engineId) => (event) => {
        const selectedOptions = Array.from(event.target.options)
            .filter(option => option.selected)
            .map(option => option.value);

        setGoodStatuses(prev => ({
            ...prev,
            [engineId]: selectedOptions
        }));
    };

    const createStank = async () => {
        const data = {
            name: name,
            description: description,
            engines: selectedEngines,
            good_statuses: goodStatuses,
            s3_save_endpoint: s3_save_endpoint,
            s3_save_access_key: s3_save_access_key,
            s3_save_secret_key: s3_save_secret_key,
            s3_save_region: s3_save_region,
            s3_save_folder: s3_save_folder,
            s3_save_bucket: s3_save_bucket,
            s3_save_filename: s3_save_filename
        }
        try {
            const response = await fetch("/create_stank", {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            })

            if (response.ok) {
                setSuccessMessage('Machine created successful!');
                setErrorMessage('');
            } else {
                const errorData = await response.json();
                setErrorMessage(`Create error!: ${errorData.detail || response.statusText}`);
                setSuccessMessage('');
            }
        } catch (error) {
            setErrorMessage(`Error: ${error.message}`);
            setSuccessMessage('');
        }
    }

    return (
        <div className="create-stanks-page">
            <h1 className="create-engine-header">Create stank</h1>
            {successMessage && <div className="success-message">{successMessage}</div>}
            {errorMessage && <div className="error-message">{errorMessage}</div>}
            <form className="stanks-form" onSubmit={(e) => {
                e.preventDefault();
                createStank();
            }}>
                Machine name
                <input
                    placeholder="Machine name"
                    className="input"
                    type="text"
                    name="name"
                    value={name}
                    required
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
                       onChange={(e) => setS3SaveEndpoint(e.target.value)} placeholder="Write s3 save endpoint"
                       required/>
                Write s3 save region
                <input
                    className="input"
                    name="s3_save_region"
                    value={s3_save_region}
                    onChange={(e) => setS3SaveRegion(e.target.value)}
                    placeholder="Write s3 save region"
                    required={true}
                />
                Write s3 save access key
                <input className="input" name="s3_save_access_key" value={s3_save_access_key}
                       onChange={(e) => setS3SaveAccessKey(e.target.value)} placeholder="Write s3 save access key"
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
                                {isLoaded ? (<select
                                    className="input"
                                    name={`goodStatuses-${selectedEngineId}`}
                                    multiple
                                    onChange={handleSelectedStatuses(selectedEngineId)}>
                                    {engine.classes_names && Array.isArray(JSON.parse(engine.classes_names)) ? (
                                        JSON.parse(engine.classes_names).map((className, index) => (
                                            <option key={`${selectedEngineId}-${index}`} value={className}>
                                                {className}
                                            </option>
                                        ))
                                    ) : (
                                        <LoaderPlaceholder/>
                                    )}
                                </select>) : (<LoaderPlaceholder/>)}
                            </div>
                        );
                    })}
                </div>
                <div className="create-machine-button">
                    <StandartButton type={"submit"}>Create machine</StandartButton>
                </div>
            </form>
        </div>
    );
};

export default AddStanks;
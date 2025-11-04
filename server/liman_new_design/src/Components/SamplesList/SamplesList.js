import React, {useEffect, useRef, useState} from 'react';
import "./SamplesList.css"
import StandartButton from '../standart_elements/button/standartButton';
import DataClusterisation from "./data_clusterisation/data_clusterisation"
import LoaderPlaceholder from "../LoaderPlaceholder/LoaderPlaceholder";


const SamplesList = () => {
    const data1 = [
        {
            id: 0,
            class: "Frog1",
            size: "toad1",
            date: "14.02.2003",
            eng_name: "FROG1",
            client_name: "Kva1",
            checked: false
        },
    ];

    const [groupedData, setGroupedData] = useState([]);
    const [textResponse, setTextResponse] = useState("Ready to work!");


    const [name, setName] = useState("-");
    const [description, setDescription] = useState("-");
    const [timeout, setTimeout] = useState("2");
    const [seconds, setSeconds] = useState("10");
    const [lines, setLines] = useState("1000");

    
    const [n_jobs, setN_jobs] = useState("1");
    const [pop_size, setPop_size] = useState("2");
    const [use_spectr, setUse_spectr] = useState(false);

    


    const [data, setData] = useState([
        {
            id: 0,
            class: "Frog1",
            size: "toad1",
            date: "14.02.2003",
            eng_name: "FROG1",
            client_name: "Kva1",
            checked: false
        },
    ]);
    const [currentGrouping, setCurrentGrouping] = useState("eng_name");
    const interval = useRef()
    const [isLoaded, setIsLoaded] = useState(false)
    const [downloadStatus, setDownloadStatus] = useState("Waiting for loading start...")
    const [downloadNum, setDownloadNum] = useState(0)




    useEffect(() => {
        get_data()
        interval.current = setInterval(() => {
            fetch("/get_train_status")
                .then(res => res.json())
                .then(data => {
                    setTextResponse(data["message"])
                })
        }, 2000);
        return () => {
            clearInterval(interval.current);
        }
    }, []);

    function handleCheckboxChange() {
        setUse_spectr(!use_spectr)
    };

    useEffect(() => {    // Update the document title using the browser API    
        groupDataBy(currentGrouping)
    }, [data]);


    function onChangeName(event) {
        setName(event.target.value)
    }
    function onChangeDescription(event) {
        setDescription(event.target.value)
    }


    function onSecondsChange(event) {
        setSeconds(event.target.value)
    }

    function onLinesChange(event) {
        setLines(event.target.value)
    }


    function onTimeoutChange(event) {
        setTimeout(event.target.value)
    }

    function onN_jobsChange(event) {
        setN_jobs(event.target.value)
    }

    function onPop_sizeChange(event) {
        setPop_size(event.target.value)
    }

    function groupDataBy(by) {
        const grouped = data.reduce((acc, item) => {
            const key = item[by];
            if (!acc[key]) {
                acc[key] = [];
            }
            acc[key].push(item);
            return acc;
        }, {});

        setGroupedData(grouped);
        setCurrentGrouping(by)
    }

    function get_data() {
        const requestOptions = {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({})
        };
        fetch("/get_saved_data", requestOptions)
            .then(res => res.json())
            .then(data => {
                let temp_data = [...data["data"]]
                for (let i in temp_data) {
                    temp_data[i].checked = false
                }
                setData(temp_data)
            })
    }

    function handle_check(number) {
        let temp_data = [...data]
        for (let i in temp_data) {
            if (temp_data[i].id == number) {
                if (temp_data[i].checked) {
                    temp_data[i].checked = false
                } else {
                    temp_data[i].checked = true
                }
            }
        }
        setData(temp_data)
    }

    function handle_check_group(key) {
        console.log(key)
        console.log(currentGrouping)
        let temp_data = [...data]
        for (let i in temp_data) {
            if (temp_data[i][currentGrouping] == key) {
                if (temp_data[i].checked) {
                    temp_data[i].checked = false
                } else {
                    temp_data[i].checked = true
                }
            }
        }
        setData(temp_data)
    }

    function handle_send() {
        console.log(data)
        const requestOptions = {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                "data": data,
                "name": name,
                "timeout": timeout,
                "n_jobs": n_jobs,
                "pop_size": pop_size,
                "use_spectr": use_spectr,
                "lines": lines,
                "seconds": seconds,
                "description": description
            })
        };
        fetch("/set_data_for_training", requestOptions)
            .then(res => res.json())
            .then(data => {
                setTextResponse(data["message"])
            })
    }

    const renderGroupedData = () => {
        return Object.keys(groupedData).map(key => (
            <div key={key} className="group">
                <h3 style={{height: "75px"}} className="group-key">Group by: {currentGrouping}, value: {key}
                    
                    
                    <div style={{float: "right", marginRight: "2%"}}>
                        <StandartButton onClick={() => handle_check_group(key)}>Choose all</StandartButton></div>
                    
                </h3>

                {groupedData[key].map((info, index) => (
                    <div key={index} className="table-row">
                        <div>{info.class}</div>
                        <div>{info.size.toString()}</div>
                        <div>{info.date}</div>
                        <div>{info.eng_name}</div>
                        <div>{info.client_name}</div>
                        <div><input type="checkbox" checked={info.checked} onClick={() => handle_check(info.id)}/></div>
                    </div>
                ))}
            </div>
        ));
    };

    return (
        <div className={isLoaded ? "SamplesList" : "SamplesList-not-loaded"}>
            <DataClusterisation setIsLoad={setIsLoaded} setDownloadStatus={setDownloadStatus} setDownloadNum={setDownloadNum}/>
            {isLoaded == true ? (
                <div>
                    <div className="containter_lbl">
                        <h2 className="create-engine-header">+++ Industrial model train +++</h2>
                        <h2 className="create-engine-header">Current server status: {textResponse}</h2>
                        <form className="trainForm">
                            <div className="trainInputsContainer">
                                <span>Enter model name</span>
                                <input className="trainInput adaptive_placeholder" onChange={onChangeName} name="name"
                                       placeholder="Enter model name" required/>
                                <span>Enter model description</span>
                                <input className="trainInput adaptive_placeholder" onChange={onChangeDescription} name="name"
                                       placeholder="-" required/>
                                <span>Enter timeout(minutes) </span>
                                <input className="trainInput adaptive_placeholder" onChange={onTimeoutChange}
                                       name="timeout"
                                       placeholder="Enter timeout(minutes) - default 4" required/>
                                <span>Enter number of processes</span>
                                <input className="trainInput" name="n_jobs" onChange={onN_jobsChange}
                                       placeholder="Enter number of processes - default 1"
                                       required/>
                                <span>Enter population size for reaining</span>
                                <input className="trainInput" name="pop_size" onChange={onPop_sizeChange}
                                       placeholder="Enter population size for reaining - default 2" required/>
                                <span>Enter data lenght in seconds for model's data</span>
                                <input className="trainInput" name="pop_size" onChange={onSecondsChange}
                                       placeholder="10" required/>
                                <span>Enter number of lines for fourier transform</span>
                                <input className="trainInput" name="pop_size" onChange={onLinesChange}
                                       placeholder="1000" required/>
                                <div style={{display: "flex"}}>
                                    <div style={{width: "50%"}}><label for="horns"><h3>Use fourier transform on training data?</h3></label></div>
                                    <div style={{width: "50%"}}><input style={{marginTop: "12px"}}
                                        className="trainInput"
                                        name="horns"
                                        type="checkbox"
                                        checked={use_spectr}
                                        onChange={handleCheckboxChange}
                                    /></div>
                                </div>
                                                                
                                
                                
                                
                            </div>

                        </form>
                        <div className="model_buttons">
                            <button className="registerButton train_button" onClick={handle_send}>
                                <span>Train model</span></button>

                        </div>
                    </div>

                    <div className="table">
                        <center><h2>+++ Data list +++</h2></center>
                        <center><StandartButton className="standart-button update-button" type=""
                                                onClick={get_data}>Update data</StandartButton></center>
                        <div className="table-head">
                            <button onClick={() => groupDataBy("class")} className="group-button">Class</button>
                            <button onClick={() => groupDataBy("size")} className="group-button">Shape</button>
                            <button onClick={() => groupDataBy("date")} className="group-button">Date</button>
                            <button onClick={() => groupDataBy("eng_name")} className="group-button">Equipment Name
                            </button>
                            <button onClick={() => groupDataBy("client_name")} className="group-button">Client Name
                            </button>
                            <button className="group-button">Use for training</button>
                        </div>
                        {renderGroupedData()}
                    </div>
                </div>
            ) : (
                <div className="data-loader">
                    <LoaderPlaceholder/>
                    <div className="load-status">{downloadStatus}</div>
                    <progress id="load-progress-bar" className="load-progress-bar" value={downloadNum} max={100}/>
                </div>

            )}
        </div>
    );
}

export default SamplesList;

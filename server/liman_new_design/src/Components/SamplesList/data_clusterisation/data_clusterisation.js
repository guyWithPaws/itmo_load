import React, {useEffect, useRef, useState} from 'react';
import "./data_clusterisation.css"
import StandartButton from '../../standart_elements/button/standartButton';
import Plot from 'react-plotly.js';
import {OrbitProgress} from "react-loading-indicators";

const DataClusterisation = ({setIsLoad, setDownloadStatus, setDownloadNum}) => {
    let colors_vars = ["red", "green", "blue", "pink", "orange", "purple", "beige", "yellow", "brown", "gray", "cyan", "magenta"]
    const colorNameToRgb = {
        "red": "rgb(255, 0, 0)",
        "green": "rgb(0, 255, 0)",
        "blue": "rgb(0, 0, 255)",
        "pink": "rgb(255, 192, 203)",
        "orange": "rgb(255, 165, 0)",
        "purple": "rgb(128, 0, 128)",
        "beige": "rgb(245, 245, 220)",
        "yellow": "rgb(255, 255, 0)",
        "brown": "rgb(165, 42, 42)",
        "gray": "rgb(128, 128, 128)",
        "cyan": "rgb(0, 255, 255)",
        "magenta": "rgb(255, 0, 255)"
    };


    const endpoints = [
        ['Омск - Ток фаза 3', '59/60/61/62/mp19'],
        ['Омск - Подшипник B ось Y', '59/60/61/62/mp16'],
        ['Омск - Подшипник B ось X', '59/60/61/62/mp15'],
        ['Омск - Подшипник A ось Y', '59/60/61/62/mp14'],
        ['Омск - Подшипник A ось X', '59/60/61/62/mp13'],
        ['Омск - Ток фаза 1', '59/60/61/62/mp17'],
        ['Омск - Тахометр вх. вал', '59/60/61/62/mp21'],
        ['Омск - Ток фаза 2', '59/60/61/62/mp18'],
        ['Омск - Тахометр вых. вал', '59/60/61/62/mp22'],
        ['Завод 1 (Сапфир) - Подшипник ось X', '53/54/55/56/mp11'],
        ['Стенд, 04/24', '53/54/55/56/mp11/2025/02/24'],
        ['Стенд, 04/25', '53/54/55/56/mp11/2025/02/25'],
    ]


    const [x_2d, setX_2d] = useState([]);

    const [y_2d, setY_2d] = useState([]);
    const [x_3d, setX_3d] = useState([]);
    const [y_3d, setY_3d] = useState([]);
    const [z_3d, setZ_3d] = useState([]);
    const [classes_for_points, setClassesForPoints] = useState([]);
    const [current_class, setCurrentClass] = useState(0);
    const [lines_number, setLinesNumber] = useState(1000);
    const [spectr_array, setSpectr_array] = useState([]);
    const [not_show_AWS_fields, set_no_Show_AWS_fields] = useState(true);
    const [current_mode, setCurrentMode] = useState(false);
    const [read_full_file, setRead_full_file] = useState(false);

    const [ready_spectr_data, setReady_spectr_data] = useState([]);
    const [ready_data, setReady_data] = useState([]);

    const [time_load_array, setTime_load_array] = useState([]);

    const [add_data_array, setAdd_data_array] = useState([]);
    const [add_colors_array, setAdd_colors_array] = useState([]);
    const [add_x_array, setAdd_x_array] = useState([]);
    const [chanks_len, setChanks_len] = useState(0);

    const [classes_list, setClassesList] = useState([]);
    const [classes_names, setClassesNames] = useState([]);
    const [point_colors, setPointColors] = useState([]);
    const [data_len, setDataLen] = useState(2)
    const [samples_number, setSamplesNumber] = useState(10)
    const [clustersNumber, setClustersNumber] = useState(2)
    const [needFutures, setNeedFutures] = useState([false, false, false, false, false, false, true])
    const [futuresNames] = useState(["Mean temp", "Sum", "Amplitude", "q95", "STD", "Trend", "Fourier transform",])
    const [clusterization, setClusterization] = useState("SpectralClustering")

    const [aws_access_key_id, setAwsIdKey] = useState("")
    //"wekamXH4sR8Eu8ZjX5Vq"
    const [aws_secret_access_key, setAwsKey] = useState("")
    //"6e7GTTla0R1zuwpEoph16wPRrKirC5wcGmsL4DDI"
    const [aws_region, setAwsRegion] = useState("")
    //"ru-1"
    const [endpoint_url, setAwsEndpoint] = useState("")
    //"http://172.16.15.100:9010"
    const [bucket, setBucket] = useState("")
    //"rawdata"
    const [telemetryBucket, setTelemetryBucket] = useState("")
    //"telemetry"
    const [isVisible, setIsVisible] = useState(false);
    const [theirData, setTheirData] = useState([])
    const [timeLoadArray, setTimeLoadArray] = useState([])
    const isLoader = useRef(false)
    const interval = useRef()

    const [filesCount, setFilesCount] = useState()
    const [filesSize, setFilesSize] = useState()

    const [newFolderValue, setNewFolderValue] = useState("")
    const [newTelemetryFolderValue, setNewTelemetryFolderValue] = useState("")
    const [folders, setFolders] = useState([])
    // "59/60/61/62/mp16"
    const [telemetryFolders, setTelemetryFolders] = useState([])
//"59/60/61/294/mp243/2025/06/19"
    const [data_len_new, setDataLenNew] = useState()
    const [samples_count_len, setSamplesCountLen] = useState()
    const [total_files, setTotalFiles] = useState()

    const [folderInfo, setFoldersInfo] = useState([])
    const [sampledTickText, setSampledTickText] = useState()
    const [sampledXValues, setSampledXValues] = useState([])

    const [paramsFlag, setParamsFlag] = useState(false)

    const handleChangeFolders = (event, index, newValue) => {
        const newFoldersArray = [...folders];
        newFoldersArray[index] = newValue;
        if (newFoldersArray[index] === "") {
            newFoldersArray.splice(index, index)
        }
        setFolders(newFoldersArray);
    };
    const handleChangeTelemetryFolders = (event, index, newValue) => {
        const newFoldersArray = [...telemetryFolders];
        newFoldersArray[index] = newValue;
        if (newValue === "") {
            newFoldersArray.splice(index, 1);
        }
        setTelemetryFolders(newFoldersArray);
    };
    const handleFullFIleChange = (event) => {
        setRead_full_file(!read_full_file)
    }

    const addNewFolder = (event) => {
        const newFoldersArray = [...folders];
        newFoldersArray.push(newFolderValue)
        setNewFolderValue("")
        setFolders(newFoldersArray);
    }
    const addNewTelemetryFolder = (event) => {
        const newFoldersArray = [...telemetryFolders];
        newFoldersArray.push(newTelemetryFolderValue)
        setNewTelemetryFolderValue("")
        setTelemetryFolders(newFoldersArray);
    }

    useEffect(() => {
        load_data_start()
        return () => {
            clearInterval(interval.current);
        };
    }, []);

    function load_data_start(reDownload = false) {
        console.log("*************")
        console.log("Try to download!")
        setIsLoad(false)

        setParamsFlag(false)

        if (!aws_access_key_id || !aws_secret_access_key || !aws_region || !endpoint_url || !bucket) {
            alert("Ошибка: Не все параметры подключения к S3 заполнены!\n\n" +
                "Необходимо указать:\n" +
                "- AWS Access Key ID\n" +
                "- AWS Secret Access Key\n" +
                "- AWS Region\n" +
                "- Endpoint URL\n" +
                "- Bucket");
            setIsLoad(true)
            setParamsFlag(false)
            console.log("hrerere")

            return;
        }

        setParamsFlag(true)
        start_load(reDownload);

        interval.current = setInterval(() => {
            fetch("/get_loading_status")
                .then(res => res.json())
                .then(data => {
                    setDownloadNum(data.progress);

                    if (typeof data.progress === "number") {
                        setDownloadStatus(`${data.message} : ${data.progress}%`);

                        if (data.progress === 100) {
                            setDownloadStatus(data.message);
                            if (data.result === true) {
                                isLoader.current = true
                                clearInterval(interval.current);
                                work_with_point();
                            }
                        }
                    } else {
                        setDownloadStatus(data.message);
                    }
                });
        }, 500);
    }

    // function get_their_data() {
    //     console.log("Fetching data..."); // Отладочное сообщение
    //     fetch("/get_n_folder_files", {
    //         method: "POST",
    //         headers: {'Content-Type': 'application/json'},
    //         body: JSON.stringify({
    //             folder: folders[0],
    //             max_files: samples_number,
    //             storage_options: {
    //                 aws_access_key_id: aws_access_key_id,
    //                 aws_secret_access_key: aws_secret_access_key,
    //                 aws_region: aws_region,
    //                 endpoint_url: endpoint_url,
    //                 bucket: bucket
    //             },
    //         })
    //     }).then(res => res.json()
    //     ).then(data => {
    //
    //         const filesData = data.files;
    //         const {plotData, xLabels} = processDataForPlotly(filesData);
    //         setFilesCount(data.files_count)
    //         setFilesSize(data.total_size)
    //         setTheirData(plotData);
    //         setTimeLoadArray(xLabels);
    //     })
    // }

    function processDataForPlotly(filesData) {
        let allDataPoints = [];

        filesData.forEach(fileObj => {
            if (fileObj.data && fileObj.data.length > 0) {
                fileObj.data.forEach(dataPoint => {
                    if (dataPoint.ts && dataPoint.values !== undefined) {
                        allDataPoints.push({
                            ts: dataPoint.ts,
                            value: dataPoint.values
                        });
                    }
                });
            }
        });

        allDataPoints.sort((a, b) => new Date(a.ts) - new Date(b.ts));

        const xValues = allDataPoints.map((_, index) => index);

        const plotData = [{
            x: xValues,
            y: allDataPoints.map(point => point.value),
            type: 'scatter',
            mode: 'lines',
            line: {color: '#00FFFF', width: 1},
            name: 'Values',
            text: allDataPoints.map(point => point.ts),
            hoverinfo: 'y+text',
            hovertemplate: '%{text}<br>Value: %{y}<extra></extra>'
        }];

        return {
            plotData,
            xLabels: allDataPoints.map(point => point.ts)
        };
    }

    function getNonEmptyValues(originalArray) {
        return originalArray.filter(item => item !== "");
    }

    function getUniformlySampledFromNonEmpty(originalArray, desiredLength) {
        const nonEmptyValues = getNonEmptyValues(originalArray);
        const nonEmptyIndices = [];

        for (let i = 0; i < originalArray.length; i++) {
            if (originalArray[i] !== "") {
                nonEmptyIndices.push(i);
            }
        }

        if (nonEmptyValues.length <= desiredLength) {
            return {
                values: [...nonEmptyValues],
                indices: [...nonEmptyIndices]
            };
        }

        const step = (nonEmptyValues.length - 1) / (desiredLength - 1);
        const sampledValues = [];
        const sampledIndices = [];

        sampledValues.push(nonEmptyValues[0]);
        sampledIndices.push(nonEmptyIndices[0]);

        for (let i = 1; i < desiredLength - 1; i++) {
            const index = Math.round(i * step);
            sampledValues.push(nonEmptyValues[index]);
            sampledIndices.push(nonEmptyIndices[index]);
        }

        if (sampledValues[sampledValues.length - 1] !== nonEmptyValues[nonEmptyValues.length - 1] && sampledIndices[sampledIndices.length - 1] !== nonEmptyIndices[nonEmptyIndices.length - 1]) {
            sampledValues.push(nonEmptyValues[nonEmptyValues.length - 1]);
            sampledIndices.push(nonEmptyIndices[nonEmptyIndices.length - 1]);
        }
        return {
            values: sampledValues,
            indices: sampledIndices
        };
    }

    useEffect(() => {
        let ready_data_temp = [];

        const generateArray =
            (aroundNumber, range) => Array(range * 2 + 1).fill(0).map((_, index) => index + aroundNumber - range);


        const timeSampling = getUniformlySampledFromNonEmpty(time_load_array, 50);
        const sampledTickText = timeSampling.values;
        const sampledTimeIndices = timeSampling.indices;

        const sampledXValues = sampledTimeIndices.map(index => add_x_array[index]);

        const pairedData = sampledTickText.map((date, index) => ({
            date,
            xValue: sampledXValues[index]
        }));

        pairedData.sort((a, b) => new Date(a.date) - new Date(b.date));

        const sortedSampledTickText = pairedData.map(item => item.date);
        const sortedSampledXValues = pairedData.map(item => item.xValue);

        setSampledXValues(sortedSampledXValues);
        setSampledTickText(sortedSampledTickText);


        for (let i = 0; i < add_data_array.length; i++) {
            const yValues = add_data_array[i];
            const xValues = add_x_array;

            for (let j = 0; j < xValues.length - 1; j++) {
                ready_data_temp.push({
                    x: [xValues[j], xValues[j + 1]],
                    y: [yValues[j], yValues[j + 1]],
                    mode: 'lines',
                    line: {
                        width: 2,
                        color: add_colors_array[j]
                    },
                    type: 'scatter',
                    showlegend: false,
                });
            }
        }

        if (spectr_array !== undefined) {
            if (spectr_array[0] !== undefined) {
                let ready_spectr_data_temp = []
                if (false) {
                    for (let j = 0; j < spectr_array.length; j++) {
                        ready_spectr_data_temp.push({
                            x: generateArray(0, spectr_array[j].length),
                            y: Array(spectr_array[j].length).fill(j),
                            z: spectr_array[j],
                            mode: 'lines',
                            line: {
                                width: 4,
                                color: point_colors[j]
                            },
                            type: 'scatter3d',
                            showlegend: false,
                        });
                    }
                }
                ready_spectr_data_temp = [{
                    z: spectr_array,
                    type: 'surface',
                    contours: {
                        z: {
                            show: true,
                            usecolormap: true,
                            highlightcolor: "#42f462",
                            project: {z: true}
                        }
                    }
                }];


                let max_size = 1
                let p1 = [0, 0, 0]
                let p2 = [0, 0, 2]

                ready_spectr_data_temp.push(
                    {
                        type: "mesh3d",
                        x: [p1[0], p1[0], p2[0], p2[0], p1[0], p1[0], p2[0], p2[0]],
                        y: [p1[1], p1[1], p1[1], p1[1], p2[1], p2[1], p2[1], p2[1]],
                        z: [p1[2], p2[2], p2[2], p1[2], p1[2], p2[2], p2[2], p1[2]],

                        i: [7, 0, 0, 0, 4, 4, 6, 1, 4, 0, 3, 6],
                        j: [3, 4, 1, 2, 5, 6, 5, 2, 0, 1, 6, 3],
                        k: [0, 7, 2, 3, 6, 7, 1, 6, 5, 5, 7, 2],
                        opacity: 0.2,
                        color: point_colors[0],
                    }
                )

                let current_color = point_colors[0]

                p1 = [0, 0, 0]
                p2 = [spectr_array[0].length, 0, 1]
                for (let j = 0; j < spectr_array.length; j++) {
                    if (current_color != point_colors[j]) {
                        p2 = [spectr_array[0].length, j, max_size]
                        ready_spectr_data_temp.push(
                            {
                                type: "mesh3d",
                                x: [p1[0], p1[0], p2[0], p2[0], p1[0], p1[0], p2[0], p2[0]],
                                y: [p1[1], p1[1], p1[1], p1[1], p2[1], p2[1], p2[1], p2[1]],
                                z: [p1[2], p2[2], p2[2], p1[2], p1[2], p2[2], p2[2], p1[2]],

                                i: [7, 0, 0, 0, 4, 4, 6, 1, 4, 0, 3, 6],
                                j: [3, 4, 1, 2, 5, 6, 5, 2, 0, 1, 6, 3],
                                k: [0, 7, 2, 3, 6, 7, 1, 6, 5, 5, 7, 2],
                                opacity: 0.2,
                                color: current_color,
                            }
                        )
                        current_color = point_colors[j]
                        p1 = [0, j, 0]

                    }
                }
                p2 = [spectr_array[0].length, spectr_array.length, max_size]
                ready_spectr_data_temp.push(
                    {
                        type: "mesh3d",
                        x: [p1[0], p1[0], p2[0], p2[0], p1[0], p1[0], p2[0], p2[0]],
                        y: [p1[1], p1[1], p1[1], p1[1], p2[1], p2[1], p2[1], p2[1]],
                        z: [p1[2], p2[2], p2[2], p1[2], p1[2], p2[2], p2[2], p1[2]],

                        i: [7, 0, 0, 0, 4, 4, 6, 1, 4, 0, 3, 6],
                        j: [3, 4, 1, 2, 5, 6, 5, 2, 0, 1, 6, 3],
                        k: [0, 7, 2, 3, 6, 7, 1, 6, 5, 5, 7, 2],
                        opacity: 0.3,
                        color: current_color,
                    }
                )


                setReady_spectr_data(ready_spectr_data_temp)
            }
        }

        setReady_data(ready_data_temp)
    }, [add_data_array, add_x_array, add_colors_array, point_colors])

    useEffect(() => {
        if (paramsFlag) {
            console.log(ready_data && Object.keys(ready_data).length > 0)
            if (ready_data && Object.keys(ready_data).length > 0) {
                setIsLoad(true);
            } else {
                setIsLoad(false);
            }
        }
    }, [ready_data]);


    function work_with_point() {
        get_data()
        interval.current = setInterval(() => {
            const requestOptions = {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({})
            };
            fetch("/get_data_points", requestOptions)
                .then(res => res.json())
                .then(data => {
                    if (data["result"] == true) {
                        let add_colors = [];
                        for (let i = 0; i < data["data"]["add_load_colors"].length; i++) {
                            add_colors.push(colorNameToRgb[colors_vars[data["data"]["add_load_colors"][i]]]);
                        }
                        setSpectr_array(data["data"]["spectr_array"])
                        console.log("--------------------------------")
                        setTime_load_array(data["data"]["time_load_array"])

                        setChanks_len(Math.floor(data["data"]["add_load_colors"].length / data["data"]["3d_data_X"].length))

                        setAdd_data_array(data["data"]["add_load_data"])
                        setAdd_colors_array(add_colors)
                        setAdd_x_array(data["data"]["add_x_arr"])
                        setX_2d(data["data"]["2d_data_X"])
                        setY_2d(data["data"]["2d_data_Y"])
                        setX_3d(data["data"]["3d_data_X"])
                        setY_3d(data["data"]["3d_data_Y"])
                        setZ_3d(data["data"]["3d_data_Z"])
                        setClassesForPoints(data["data"]["classes"])
                        // setDataLenNew(data["data"]["data_len_new"])
                        // setSamplesCountLen(data["data"]["samples_count_len"])
                        setFoldersInfo(data["data"]["folders_info"])
                        console.log("**********************")
                        console.log(data["data"])
                        console.log(data["data"]["folders_info"])
                        setTotalFiles(data["data"]["total_files"])
                        var set = new Set(data["data"]["classes"]);
                        var array = [...set]
                        array.sort();
                        setClassesList(array)
                        setClassesNames(array)
                        let colors = [];
                        for (let i = 0; i <= data["data"]["classes"].length; i++) {
                            colors.push(colors_vars[data["data"]["classes"][i]]);
                        }
                        setPointColors(colors)
                        setIsVisible(false)
                    }

                })
        }, 1000);
    }

    function start_load(reDownload) {
        const requestOptions = {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                "read_full_file": read_full_file,
                "data_len": data_len,
                "lines_number": lines_number,

                "samples_number": samples_number,
                "cluster_number": clustersNumber,
                "futures": needFutures,
                "aws_access_key_id": aws_access_key_id,
                "aws_secret_access_key": aws_secret_access_key,
                "aws_region": aws_region,
                "endpoint_url": endpoint_url,
                "bucket": bucket,
                "folders": folders,
                "telemetry_bucket": telemetryBucket,
                "telemetry_folders": telemetryFolders,
                "clusterization": clusterization,
                "reDownload": reDownload
            })
        };
        setReady_data([])
        fetch("/start_loading_data", requestOptions)
    }

    function data_recalc() {
        const requestOptions = {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                "read_full_file": read_full_file,
                "data_len": data_len,
                "lines_number": lines_number,

                "samples_number": samples_number,
                "cluster_number": clustersNumber,
                "futures": needFutures,
                "aws_access_key_id": aws_access_key_id,
                "aws_secret_access_key": aws_secret_access_key,
                "aws_region": aws_region,
                "endpoint_url": endpoint_url,
                "bucket": bucket,
                "folders": folders,
                "telemetry_bucket": telemetryBucket,
                "telemetry_folders": telemetryFolders,
                "clusterization": clusterization
            })
        };
        console.log(requestOptions)
        fetch("/start_gathering_points", requestOptions)
    }

    function get_data() {
        setIsVisible(true)
        const requestOptions = {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                "read_full_file": read_full_file,
                "lines_number": lines_number,
                "data_len": data_len,
                "samples_number": samples_number,
                "cluster_number": clustersNumber,
                "futures": needFutures,
                "aws_access_key_id": aws_access_key_id,
                "aws_secret_access_key": aws_secret_access_key,
                "aws_region": aws_region,
                "endpoint_url": endpoint_url,
                "bucket": bucket,
                "folders": folders,
                "telemetry_bucket": telemetryBucket,
                "telemetry_folders": telemetryFolders,
                "clusterization": clusterization
            })
        };
        if (isLoader.current)
            fetch("/start_gathering_points", requestOptions)
    }

    function onSelect(e) {
        //console.log(e.points[0].pointNumber)
        console.log(e.points.length)
        if (e.points.length > 0) {
            console.log(e.points)

            let colors = [...point_colors];
            let classes = [...classes_for_points]

            let viz_points_colors = []
            for (let i = 0; i <= e.points.length - 1; i++) {
                //console.log(e.points[i].pointIndex)
                colors[e.points[i].pointIndex] = colors_vars[current_class]
                classes[e.points[i].pointIndex] = current_class
            }


            for (let i = 0; i < colors.length; i++) {
                //console.log(e.points[i].pointIndex)
                for (let j = 0; j < chanks_len; j++) {
                    viz_points_colors.push(colors[i]);
                }
            }
            setAdd_colors_array(viz_points_colors)

            setPointColors(colors)
            setClassesForPoints(classes)
        }

    }

    function handleChange(index, event) {
        const newClassesNames = [...classes_names];
        newClassesNames[index] = event.target.value;
        setClassesNames(newClassesNames)
        console.log("classs modify1")
    };

    function show_not_show() {
        set_no_Show_AWS_fields(!not_show_AWS_fields)
    }

    function handleSetClass(index, e) {
        setCurrentClass(index)
        console.log(index)
        if (current_mode === false) {
            setCurrentMode("lasso")
        }
    };

    function addClassName() {
        setClassesNames([...classes_names, ''])
        console.log("classs modify")
    };

    function saveBtn() {
        setCurrentMode(false)
    }

    function sendToServer() {
        let classes = [];

        for (let i = 0; i <= classes_for_points.length - 1; i++) {
            classes.push(String(classes_names[classes_for_points[i]]));
        }

        const requestOptions = {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                "new_classes": classes,
                "new_classes_numbers": classes_for_points,
            })
        };
        fetch("/set_data_classes", requestOptions)
            .then(res => res.json())
            .then(data => {
                console.log(data)
            })
    }

    function deleteToServer() {
        const requestOptions = {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({})
        };
        fetch("/delete_static_data", requestOptions)
            .then(res => res.json())
            .then(data => {
            })
    }

    const handleCheckboxChange = (index) => {
        const newNeedFutures = [...needFutures];


        newNeedFutures[index] = !newNeedFutures[index];
        let counts = 0;

        newNeedFutures.forEach(item => {
            if (item === true) {
                counts++;
            }
        });
        if (counts >= 1) {
            setNeedFutures(newNeedFutures);
        }

    };

    //useEffect(() => {
    //    get_data()
    //}, [needFutures, clusterization]);

    const changeFolder = (event, index) => {
        setFolders(() => [endpoints[index][1]]);
        // load_data_start(true)
    }

    return (
        <div className='main_container'>
            {/*<div className="their-data">*/}
            {/*    {theirData && theirData.length > 0 ? (*/}
            {/*        <div style={{display: "flex", justifyContent:"space-around", alignItems: "center"}}>*/}
            {/*            <Plot*/}
            {/*                data={theirData}*/}
            {/*                layout={{*/}
            {/*                    xaxis: {*/}
            {/*                        title: 'Data Points (chronological order)',*/}
            {/*                        tickfont: {color: "white"},*/}
            {/*                        autorange: true,*/}
            {/*                        showgrid: true,*/}
            {/*                        gridcolor: 'rgba(255, 255, 255, 0.1)',*/}
            {/*                        linecolor: 'white',*/}
            {/*                        titlefont: {color: "white"},*/}
            {/*                        tickvals: [theirData[0].x[0], theirData[0].x[theirData[0].x.length - 1]],*/}
            {/*                        ticktext: [*/}
            {/*                            new Date(timeLoadArray[0]).toISOString().replace('T', ' ').replace(/\.\d+Z$/, ''),*/}
            {/*                            new Date(timeLoadArray[timeLoadArray.length - 1]).toISOString().replace('T', ' ').replace(/\.\d+Z$/, '')*/}
            {/*                        ]*/}
            {/*                    },*/}
            {/*                    yaxis: {*/}
            {/*                        title: 'Value',*/}
            {/*                        tickfont: {color: "white"},*/}
            {/*                        autorange: true,*/}
            {/*                        gridcolor: 'rgba(255, 255, 255, 0.1)',*/}
            {/*                        linecolor: 'white',*/}
            {/*                        titlefont: {color: "white"}*/}
            {/*                    },*/}
            {/*                    autosize: true,*/}
            {/*                    width: 1400,*/}
            {/*                    height: 600,*/}
            {/*                    title: {*/}
            {/*                        text: 'Data Plot (Values over Time Sequence)',*/}
            {/*                        font: {color: "white"}*/}
            {/*                    },*/}
            {/*                    paper_bgcolor: "rgba(0,0,0,0)",*/}
            {/*                    plot_bgcolor: "rgba(0,0,0,0)",*/}
            {/*                    hovermode: 'closest',*/}
            {/*                    margin: {l: 60, r: 30, b: 150, t: 80},*/}
            {/*                    showlegend: false*/}
            {/*                }}*/}
            {/*                config={{*/}
            {/*                    displayModeBar: true,*/}
            {/*                    responsive: true,*/}
            {/*                    modeBarButtonsToRemove: [*/}
            {/*                        'toImage', 'pan2d', 'autoScale2d',*/}
            {/*                        'resetScale2d', 'zoom2d', 'zoomIn2d', 'zoomOut2d'*/}
            {/*                    ],*/}
            {/*                    displaylogo: false*/}
            {/*                }}*/}
            {/*                useResizeHandler={true}*/}
            {/*            />*/}
            {/*            <div>*/}
            {/*                Files count: {filesCount}*/}
            {/*                <br/>*/}
            {/*                Files len: {filesSize}*/}
            {/*            </div>*/}
            {/*        </div>*/}
            {/*    ) : (*/}
            {/*        <div style={{color: 'white', padding: '20px'}}>*/}
            {/*            No data available or loading...*/}
            {/*        </div>*/}
            {/*    )}*/}
            {/*</div>*/}

            <div className="main_container-header"><h2>+++ Data labeling +++</h2><h2>Текущая
                папка: <br/> {folders.join(" ")}</h2></div>
            <div className="class_redactor_with_data">
                <div className="class_redactor_container">
                    <StandartButton type="button" onClick={() => load_data_start(true)} className="SaveDataBtn">Reload
                        data from
                        server</StandartButton>
                    <StandartButton type="button" onClick={() => data_recalc()} className="SaveDataBtn">data
                        recalculation</StandartButton>
                    {/*<StandartButton type="button" onClick={() => get_their_data()} className="SaveDataBtn">clear data*/}
                    {/*    recalculation</StandartButton>*/}

                    <h2>Data classes</h2>
                    {classes_names.map((className, index) => (
                        <div className="element_container">
                            <input
                                key={index}
                                placeholder=""
                                className="input intput_elem"
                                type="text"
                                value={className}
                                onChange={(e) => handleChange(index, e)}
                            />
                            <StandartButton type="button" onClick={(e) => handleSetClass(index, e)}>Label
                                class</StandartButton>
                            <span className="dot" style={{backgroundColor: colors_vars[index]}}></span>
                        </div>
                    ))}
                    <p></p>
                    <StandartButton type="button" onClick={addClassName}>Add class</StandartButton>
                </div>

                <div className="class_redactor_data new_redact">
                    <div style={{display: "flex", flexDirection: "row"}}>
                        <div style={{display: "flex", flexDirection: "column"}}>
                            <div>
                                <span>Sample time len(seconds)</span>
                                <input
                                    placeholder=""
                                    className="input intput_elem"
                                    type="text"
                                    value={data_len}
                                    onChange={(e) => setDataLen(Number(e.target.value))}
                                />
                            </div>
                            <div>
                                <span>FFT lines number</span>
                                <br></br>
                                <input
                                    placeholder=""
                                    className="input intput_elem"
                                    type="text"
                                    value={lines_number}
                                    onChange={(e) => setLinesNumber(Number(e.target.value))}
                                />
                            </div>
                            <div>
                                <span>Numbers of files to read</span>
                                <input
                                    placeholder=""
                                    className="input intput_elem"
                                    type="text"
                                    value={samples_number}
                                    onChange={(e) => setSamplesNumber(Number(e.target.value))}
                                />
                            </div>
                            <div>
                                <span>Cluster Number</span>
                                <input
                                    placeholder=""
                                    className="input intput_elem"
                                    type="text"
                                    value={clustersNumber}
                                    onChange={(e) => setClustersNumber(Number(e.target.value))}
                                />
                            </div>
                        </div>
                        <details>
                            <summary style={{userSelect: "none"}}>Click to open/close folders info</summary>
                            {folderInfo.map(folder => (
                                <ul>
                                    <li><h3>{folder.name}</h3></li>
                                    <details>
                                        <summary>Information</summary>
                                        <ul>
                                            <li style={{fontSize: "20px"}}>Data len:<span
                                                style={{fontWeight: "bold"}}> {folder.data_len_new}</span></li>
                                            <li style={{fontSize: "20px"}}>Seconds: <span
                                                style={{fontWeight: "bold"}}>{folder.samples_seconds_len}</span></li>
                                            <li style={{fontSize: "20px"}}>Files:
                                                <span style={{fontWeight: "bold"}}> {folder.total_files}</span>
                                            </li>
                                            <li style={{fontSize: "20px"}}>Samples:
                                                <span style={{fontWeight: "bold"}}> {folder.samples}</span>
                                            </li>
                                            <li style={{fontSize: "20px"}}>Total seconds:
                                                <span
                                                    style={{fontWeight: "bold"}}> {folder.total_files * folder.samples_seconds_len}</span>
                                            </li>
                                        </ul>
                                    </details>
                                </ul>
                            ))}
                        </details>
                    </div>
                    <StandartButton type="button" onClick={show_not_show}>Show additional parametres</StandartButton>
                    <div style={{display: not_show_AWS_fields ? 'none' : ''}}>
                        <span>Aws access key id</span>
                        <input
                            placeholder=""
                            className="input intput_elem"
                            type="text"
                            value={aws_access_key_id}
                            onChange={(e) => setAwsIdKey(e.target.value)}
                        />
                    </div>
                    <div style={{display: not_show_AWS_fields ? 'none' : ''}}>
                        <span>Aws secret access key</span>
                        <input
                            placeholder=""
                            className="input intput_elem"
                            type="text"
                            value={aws_secret_access_key}
                            onChange={(e) => setAwsKey(e.target.value)}
                        />
                    </div>
                    <div style={{display: not_show_AWS_fields ? 'none' : ''}}>
                        <span>Aws region</span>
                        <input
                            placeholder=""
                            className="input intput_elem"
                            type="text"
                            value={aws_region}
                            onChange={(e) => setAwsRegion(e.target.value)}
                        />
                    </div>
                    <div style={{display: not_show_AWS_fields ? 'none' : ''}}>
                        <span>Endpoint url</span>
                        <input
                            placeholder=""
                            className="input intput_elem"
                            type="text"
                            value={endpoint_url}
                            onChange={(e) => setAwsEndpoint(e.target.value)}
                        />
                    </div>
                    <div style={{display: not_show_AWS_fields ? 'none' : ''}}>
                        <span>Bucket</span>
                        <input
                            placeholder=""
                            className="input intput_elem"
                            type="text"
                            value={bucket}
                            onChange={(e) => setBucket(e.target.value)}
                        />
                    </div>
                    <div>
                        <span>Folders</span>
                        <div className="Tabs">
                            <div className="folders">
                                <div className="folders-container">
                                    {folders.map((url, index) => (
                                        <input
                                            key={index}
                                            placeholder=""
                                            className="input intput_elem"
                                            type="text"
                                            value={url}
                                            onChange={(e) => handleChangeFolders(e, index, e.target.value)}
                                        />
                                    ))}
                                </div>
                                <div className="folders-control">
                                    <input
                                        placeholder="New folder"
                                        value={newFolderValue}
                                        className="input intput_elem"
                                        type="text"
                                        onChange={event => setNewFolderValue(event.target.value)}
                                    />
                                    <StandartButton onClick={(e) => addNewFolder(e)}>Add Folder</StandartButton>
                                </div>
                            </div>
                        </div>
                        <div style={{marginTop: 20, display: "flex", flexDirection: "column"}}>
                            <span>Telemetry Bucket and Folders</span>
                            <input
                                placeholder="Telemetry bucket"
                                className="input intput_elem"
                                type="text"
                                value={telemetryBucket}
                                onChange={(e) => setTelemetryBucket(e.target.value)}
                            />
                            <div className="Tabs">
                                <div className="folders">
                                    <div className="folders-container">
                                        {telemetryFolders.map((url, index) => (
                                            <input
                                                key={index}
                                                placeholder=""
                                                className="input intput_elem"
                                                type="text"
                                                value={url}
                                                onChange={(e) => handleChangeTelemetryFolders(e, index, e.target.value)}
                                            />
                                        ))}
                                    </div>
                                    <div className="folders-control">
                                        <input
                                            placeholder="New folder"
                                            value={newTelemetryFolderValue}
                                            className="input intput_elem"
                                            type="text"
                                            onChange={event => setNewTelemetryFolderValue(event.target.value)}
                                        />
                                        <StandartButton onClick={(e) => addNewTelemetryFolder(e)}>Add
                                            Folder</StandartButton>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div style={{display: not_show_AWS_fields ? 'none' : ''}}>
                            <span>Saved endpoints</span>
                            <div className="checkboxes">
                                {endpoints.map((key, index) => (
                                    <button className="small-buttons"
                                            onClick={(e) => (changeFolder(e, index))}>{endpoints[index][0]}</button>
                                ))}
                            </div>
                        </div>
                    </div>
                    <div>
                        {isVisible && (
                            <div className="element-to-hide">
                                <OrbitProgress color="#ffa07a" size="medium" text="" textColor=""/>
                            </div>)}
                        <div style={{display: not_show_AWS_fields ? 'none' : ''}}>
                            <span>Features(only for clusterisation, not for model!)</span>
                            <div className="checkboxes">
                                {futuresNames.map((name, index) => (
                                    <label key={index}>
                                        <input
                                            type="checkbox"
                                            checked={needFutures[index]}
                                            onChange={() => handleCheckboxChange(index)}
                                        />
                                        {name}
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>
                    <div style={{display: not_show_AWS_fields ? 'none' : ''}}>
                        <label htmlFor="pet-select">Choose clusterization:</label>
                        <select className="input intput_elem" value={clusterization}
                                onChange={(e) => setClusterization(e.target.value)}>
                            <option value="SpectralClustering">SpectralClustering</option>
                            <option value="MeanShift">MeanShift</option>
                            <option value="KMeans">KMeans</option>
                            <option value="AgglomerativeClustering">AgglomerativeClustering</option>
                            <option value="HDBSCAN">HDBSCAN</option>
                        </select>
                    </div>
                </div>
            </div>
            <div className="class_redactor_container">
                <div className="CurrentClass">
                    <h2>Current class +{classes_names[current_class]}+ </h2><span className="dot"
                                                                                  style={{backgroundColor: colors_vars[current_class]}}></span>
                    <StandartButton type="button" onClick={saveBtn}>Stop labeling</StandartButton>
                </div>
                <div className="SaveDataBtn">
                    <StandartButton type="button" onClick={sendToServer} className="SaveDataBtn"> Save all
                        data</StandartButton>
                    <StandartButton type="button" onClick={deleteToServer} className="SaveDataBtn"> Delete all data
                        from
                        server</StandartButton>
                </div>
            </div>
            <Plot
                data={ready_data}
                layout={{
                    margin: {b: 150},
                    width: 900,
                    height: 500,
                    title: 'A Fancy Plot',
                    paper_bgcolor: "rgba(0,0,0,0)",
                    plot_bgcolor: "rgba(0,0,0,0)",
                    xaxis: {
                        tickmode: 'array',
                        tickvals: sampledXValues,
                        ticktext: sampledTickText,
                        showgrid: false,
                        tickfont: {
                            size: 15,
                            color: "white"
                        }
                    }
                }}
                config={{
                    displayModeBar: true,
                    modeBarButtonsToRemove: [
                        'toImage',

                    ]
                }}
            />
            <Plot
                data={ready_spectr_data}
                layout={
                    {
                        width: 900, height: 500, title: 'A Fancy Plot',
                        paper_bgcolor: "rgba(0,0,0,0)",
                        plot_bgcolor: "rgba(0,0,0,0)"
                    }
                }
                config={{
                    displayModeBar: true,
                }}
            />
            <div className="SamplesList">
                <div className="plot-container">
                    <Plot
                        onSelecting={onSelect}
                        data={[
                            {
                                x: x_2d,
                                y: y_2d,
                                type: 'scatter',
                                mode: 'markers',
                                marker: {color: point_colors},
                            }
                        ]}
                        layout={{
                            width: 900, height: 500, title: 'A Fancy Plot',
                            dragmode: current_mode,
                            paper_bgcolor: "rgba(0,0,0,0",
                            plot_bgcolor: "rgba(0,0,0,0)"
                        }
                        }
                        config={{
                            displayModeBar: true,
                            modeBarButtonsToRemove: ['toImage',
                            ]
                        }}
                    />
                </div>
                <div className="plot-container">
                    <Plot
                        data={[
                            {
                                opacity: 0.8,
                                type: "scatter3d",
                                mode: 'markers',
                                x: x_3d,
                                y: y_3d,
                                z: z_3d,
                                marker: {color: point_colors, size: 3},
                            }
                        ]}
                        layout={{
                            width: 500, height: 500, title: 'A Fancy Plot',
                            paper_bgcolor: "rgba(0,0,0,0",
                            plot_bgcolor: "rgba(0,0,0,0)"
                        }}
                        config={{
                            displayModeBar: true,
                            modeBarButtonsToRemove: ['toImage']
                        }}
                    />
                </div>
            </div>
        </div>
    );
}

export default DataClusterisation;

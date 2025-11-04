import React, {useRef, useState, useEffect} from 'react';
import "./ClientTree.css"
import tree from "../../../Assets/Images/tree.svg"
import tree_active from "../../../Assets/Images/tree_active.svg"
import menu from "../../../Assets/Images/menu.svg"
import menu_active from "../../../Assets/Images/menu_active.svg"
import notification from "../../../Assets/Images/notification.svg"
import notification_active from "../../../Assets/Images/notification_active.svg"
import search from "../../../Assets/Images/search.svg"
import arrow from "../../../Assets/Images/arrow.svg"
import hide_show from "../../../Assets/Images/hide_show.svg"
import {ReactTreeList} from "@bartaxyz/react-tree-list";

import StandartButton from "../../standart_elements/button/standartButton";

import {useSelector, useDispatch} from 'react-redux';
import {setCurrentClient, setPage} from '../../../redux/intActions.js';
import deleteButton from "../../../Assets/Images/delete.svg";
import LoaderPlaceholder from "../../LoaderPlaceholder/LoaderPlaceholder";


const ClientTree = () => {

    const [showTree, setShowTree] = useState(false);
    const [activeButton, setActiveButton] = useState("tree");
    const [needToShow, setNeedToShow] = useState(true);
    const [currentEng, setCurrentEng] = useState(-1);
    const [isLoaded, setIsLoaded] = useState(false)


    const intValue = useSelector((state) => state.int);
    const pageStatus = useSelector((state) => state.pageStatus);
    const dispatch = useDispatch();

    // создаем две функции для отправки экшенов в хранилище

    const tabs = [
        {id: "engTree", src: tree, active: tree_active, alt: "Объекты"},
        {id: "modelTree", src: menu, active: menu_active, alt: "Модели"},
        {id: "clientTree", src: notification, active: notification_active, alt: "Клиенты"}
    ]

    const [data, setData] = useState([
        {
            id: "1",
            label: "Item #1",
            open: true,
            children: [{label: "Item #2"}],
        },
        {
            id: "2",
            label: "Item #3",
        },
    ]);

    useEffect(() => {
        setCurrentEng(-1)
        dispatch(setCurrentClient(-1))
        const interval = setInterval(() => {
            fetch("/getClient_tree")
                .then(res => res.json())
                .then(data => {
                    setData(data["clients"])
                    setIsLoaded(true)
                })
        }, 1000);
        return () => {
            clearInterval(interval);
        }
    }, []);


    const deleteClient = async (id) => {
        try {
            const response = await fetch('/deleteClient', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({id}),
            });
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            setData(prevData => prevData.filter(item => item.id !== id));
        } catch (error) {
            console.error('Ошибка при удалении:', error);
        }
    };

    const renderItem = (item) => {
        return (
            <div style={{display: 'flex', alignItems: 'center', justifyContent: "space-between"}}>
                <span>{item.label}</span>
                <img
                    src={deleteButton}
                    alt="Delete"
                    style={{cursor: 'pointer', marginLeft: '10px'}}
                    onClick={() => deleteClient(item.id)}
                />
            </div>
        );
    };

    const toggleCornOptions = () => {
        setShowTree(!showTree)
    };


    const onTreeListChange = (data) => {
        setData(data);
    };

    const onTreeListSelected = (item) => {
        console.log("choosed item =", item.id);
        if (item.id === -1) {
            setCurrentEng(item.id)
            dispatch(setCurrentClient(item.id));
        } else {
            setCurrentEng(item.id - 1)
            dispatch(setCurrentClient(item.id - 1));
        }
    };

    const onBtnClock = () => {
        console.log("click")
        dispatch(setCurrentClient(-2));
    };

    return (
        <>
            <h4>Clients</h4>
            {/*<div className="search-container">*/}
            {/*    <div className="corneus" onClick={toggleCornOptions}>*/}
            {/*        <input className="choose_corn" readOnly={true} placeholder="Choose client group"/>*/}
            {/*        <span><img className={`arrow-img ${showTree ? ("rotate") : ("")}`} src={arrow} alt="arrow"/></span>*/}
            {/*    </div>*/}
            {/*</div>*/}

            <div className="tree_element">
                <div className="standart-button-Eng">
                    <StandartButton onClick={onBtnClock}
                    >Add client</StandartButton>
                </div>
                {isLoaded ? (<ReactTreeList
                    data={data}
                    draggable={false}
                    onChange={onTreeListChange}
                    itemDefaults={{open: false, arrow: "▸"}}
                    selectedId="1"
                    onSelected={onTreeListSelected}
                    itemRenderer={renderItem}
                    itemOptions={{
                        focusedOutlineColor: "rgba(255, 0, 0, 0.5)",
                        focusedOutlineWidth: 6,
                        focusedBorderRadius: 5,
                        focusedBackgroundColor: "rgba(250, 184, 167, 0.3)",
                    }}
                />) : (<LoaderPlaceholder/>)}
            </div>

        </>
    );
};


export default ClientTree;
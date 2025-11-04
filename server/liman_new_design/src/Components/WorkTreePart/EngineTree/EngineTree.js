import React, {useRef, useState, useEffect} from 'react';
import "./EngineTree.css"
import tree from "../../../Assets/Images/tree.svg"
import tree_active from "../../../Assets/Images/tree_active.svg"
import menu from "../../../Assets/Images/menu.svg"
import menu_active from "../../../Assets/Images/menu_active.svg"
import notification from "../../../Assets/Images/notification.svg"
import notification_active from "../../../Assets/Images/notification_active.svg"
import search from "../../../Assets/Images/search.svg"
import arrow from "../../../Assets/Images/arrow.svg"
import deleteButton from "../../../Assets/Images/delete.svg"
import hide_show from "../../../Assets/Images/hide_show.svg"
import {ReactTreeList} from "@bartaxyz/react-tree-list";

import StandartButton from "../../standart_elements/button/standartButton";

import {useSelector, useDispatch} from 'react-redux';
import {setCurrenEngine, setCurrentStank, setPage} from '../../../redux/intActions.js';
import LoaderPlaceholder from "../../LoaderPlaceholder/LoaderPlaceholder";


const EngineTree = (props) => {

    const [showTree, setShowTree] = useState(false);
    const [activeButton, setActiveButton] = useState("tree");
    const [needToShow, setNeedToShow] = useState(true);
    const [currentEng, setCurrentEng] = useState(props.e);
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

    const [data, setData] = useState([]);

    useEffect(() => {
        dispatch(setCurrenEngine(0));
        setCurrentEng(0);
    }, []);


    useEffect(() => {

        const fetchData = async () => {
            const response = await fetch("/getEngines_tree");
            return response.json();
        };

        const updateData = async () => {
            const {engines} = await fetchData();
            const openNodes = {};
            openNodes[-1] = true
            const collectOpenNodes = (nodes) => {
                nodes.forEach(node => {
                    if (node.open) {
                        openNodes[node.id] = true;
                        if (node.children) {
                            collectOpenNodes(node.children);
                        }
                    }
                });
            };

            if (data) {
                collectOpenNodes(data);
            }
            const updatedEngines = engines.map(machine => {
                if (machine.children) {
                    machine.children = machine.children.map(engine => {
                        if (engine.id in openNodes) {
                            return {...engine, open: true};
                        }
                        return engine;
                    });
                }

                const isOpen = openNodes[machine.id];
                return {
                    ...machine,
                    open: isOpen
                };
            });

            setData(updatedEngines);
            setIsLoaded(true)
        };

        const interval = setInterval(updateData, 1000);

        return () => {
            clearInterval(interval);
        };
    }, [data, dispatch]);


    const toggleCornOptions = () => {
        console.log("here")
    };


    const onTreeListChange = (data) => {
        setData(data);
    };

    const onTreeListSelected = (item) => {

        if (item.id === -1) {
            dispatch(setCurrenEngine(item.id));
            dispatch(setCurrentStank(-1))
        } else if (typeof item.id === 'string' && item.id.startsWith("stank")) {
            const id = Number(item.id.slice(5))
            console.log(id)
            dispatch(setCurrentStank(id));
            dispatch(setCurrenEngine(-3))
            setCurrentEng(-3)
        } else {
            dispatch(setCurrenEngine(item.id));
            setCurrentEng(item.id)
            dispatch(setCurrentStank(-1))
        }
    };

    const onBtnClock = () => {
        console.log("click")
        dispatch(setCurrenEngine(-2));
    };

    const onAddStankButtonClick = () => {
        dispatch(setCurrenEngine(-1))
    }

    return (
        <>
            {/*<h4>Objects</h4>*/}
            {/*<div className="search-container">*/}
            {/*    <div className="corneus" onClick={toggleCornOptions}>*/}
            {/*        <input className="choose_corn" readOnly={true} placeholder="Choose machine"/>*/}
            {/*        <span><img className={`arrow-img ${showTree ? ("rotate") : ("")}`} src={arrow}*/}
            {/*                   alt="arrow"/></span>*/}
            {/*    </div>*/}
            {/*</div>*/}
            <>
                 <h4>Objects</h4>
                <div className="standart-button-Eng">
                    <StandartButton onClick={onBtnClock}>Add object</StandartButton>
                    <StandartButton onClick={onAddStankButtonClick}>Add Stank</StandartButton>
                </div>
                {isLoaded ? (
                    <ReactTreeList
                        data={data}
                        draggable={false}
                        className="elementic"
                        onChange={onTreeListChange}
                        itemDefaults={{arrow: "▸"}}
                        selectedId="1"
                        onSelected={onTreeListSelected}
                        itemOptions={{
                            focusedOutlineColor: "rgba(255, 0, 0, 0.5)",
                            focusedOutlineWidth: 6,
                            focusedBorderRadius: 5,
                            focusedBackgroundColor: "rgba(250, 184, 167, 0.3)",
                        }}
                    />
                ) : (<LoaderPlaceholder/>)}
            </>

        </>
    );
};


export default EngineTree;
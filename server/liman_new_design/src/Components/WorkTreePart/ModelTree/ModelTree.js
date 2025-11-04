import React, {useRef, useState, useEffect} from 'react';
import "./ModelTree.css"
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


import {useSelector, useDispatch} from 'react-redux';
import {setCurrentModel, setPage} from '../../../redux/intActions.js';
import LoaderPlaceholder from "../../LoaderPlaceholder/LoaderPlaceholder";


const ModelsTree = () => {

    const [showTree, setShowTree] = useState(false);
    const [activeButton, setActiveButton] = useState("tree");
    const [needToShow, setNeedToShow] = useState(true);
    const [currentEng, setCurrentEng] = useState(-1);
    const [isLoaded, setIsLoaded] = useState(false)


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
        dispatch(setCurrentModel(-1));
        setCurrentEng(-1)
        const interval = setInterval(() => {
            fetch("/getModels_tree")
                .then(res => res.json())
                .then(data => {
                    setData(data["models"])
                    setIsLoaded(true)
                })
        }, 1000);
        return () => {
            clearInterval(interval);
        }
    }, []);


    const onTreeListChange = (data) => {
        setData(data);
    };

    const onTreeListSelected = (item) => {
        console.log("choosed item =", item.id);
        setCurrentEng(item.id)
        dispatch(setCurrentModel(item.id));
    };

    return (
        <>
            <h4>Models</h4>
            <div className="tree_element">
                {isLoaded ? (
                    <ReactTreeList
                        data={data}
                        draggable={false}
                        onChange={onTreeListChange}
                        itemDefaults={{open: false, arrow: "▸"}}
                        selectedId="1"
                        onSelected={onTreeListSelected}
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


export default ModelsTree;
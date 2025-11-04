import React, {useRef, useState, useEffect} from 'react';
import "./WorkTreePart.css"
import tree from "../../Assets/Images/tree.svg"
import tree_active from "../../Assets/Images/tree_active.svg"
import menu from "../../Assets/Images/menu.svg"
import menu_active from "../../Assets/Images/menu_active.svg"
import users from "../../Assets/Images/users.svg"
import users_active from "../../Assets/Images/users_active.svg"
import search from "../../Assets/Images/search.svg"
import arrow from "../../Assets/Images/arrow.svg"
import hide_show from "../../Assets/Images/hide_show.svg"
import {CSSTransition} from 'react-transition-group';
import EngineInfo from './EngineTree/EngineInfo/main_page.js';
import EngineTree from './EngineTree/EngineTree';
import ModelsTree from './ModelTree/ModelTree.js';
import RedactModels from './ModelTree/RedactModels/RedactModels.js';
import {useSelector, useDispatch} from 'react-redux';
import {setCurrenEngine, setPage} from '../../redux/intActions.js';
import AddEngine from './EngineTree/AddEngines/AddEngine.js';
import ClientTree from './ClientTree/ClientTree.js';
import AddClient from './ClientTree/AddClients/AddClient.js';
import RedactClient from './ClientTree/RedactClient/RedactClients.js';
import AddStanks from "./EngineTree/AddStanks/AddStanks";
import RedactStank from "./EngineTree/RedactStank/RedactStank";


const WorkTreePart = () => {

    const [showTree, setShowTree] = useState(false);
    const [activeButton, setActiveButton] = useState("tree");
    const [needToShow, setNeedToShow] = useState(true);
    const nodeRef = useRef(null);


    const currentEngine = useSelector((state) => state.currentEngine);
    const currentModel = useSelector((state) => state.currentModel);
    const currentClient = useSelector((state) => state.currentClient);
    const currentStank = useSelector((state) => state.currentStank);

    const pageStatus = useSelector((state) => state.pageStatus);
    const dispatch = useDispatch();

    // создаем две функции для отправки экшенов в хранилище

    const tabs = [
        {id: "engTree", src: tree, active: tree_active, alt: "Объекты"},
        {id: "modelTree", src: menu, active: menu_active, alt: "Модели"},
        {id: "clientTree", src: users, active: users_active, alt: "Клиенты"},
    ]


    const handleButtonClick = (id, needWorkTree) => {
        console.log("_____")
        dispatch(setPage(id));
        console.log(pageStatus)
        console.log(id)
        setActiveButton(id);
        console.log(currentEngine)

    };

    const showTreeAction = () => {
        setNeedToShow(!needToShow)
        dispatch(setCurrenEngine(currentEngine));
        dispatch(setPage(pageStatus));
    }

    return (
        <>
            <button className="hide-show hide-button" hidden={needToShow} onClick={showTreeAction}>
                <img className="hide-show-img" src={hide_show} alt="скрыть-раскрыть"/>
            </button>
            <CSSTransition
                in={needToShow}
                nodeRef={nodeRef}
                timeout={200}
                classNames="hide"
                unmountOnExit
            >
                <div ref={nodeRef} className="work-tree-part">
                    <div className="search-container">
                        <div className="search-block">
                            {/*<div className="search-block-container">*/}
                            {/*    <input className="search" placeholder="Search for item"/>*/}
                            {/*    <img className="search-img" src={search} alt="Поиск"/>*/}
                            {/*</div>*/}
                            <button className="hide-show" onClick={showTreeAction}>
                                <img className="hide-show-img" src={hide_show} alt="скрыть-раскрыть"/>
                            </button>
                        </div>
                    </div>
                    <div className="nav-list">
                        {tabs.map((button) => (
                            <div key={button.id}
                                 className={`nav-element ${activeButton === button.id ? 'active' : ''}`}>
                                <button onClick={() => handleButtonClick(button.id)}>
                                    <img className="search-img"
                                         src={activeButton === button.id ? button.active : button.src}
                                         alt={button.alt}/>
                                </button>
                            </div>
                        ))}
                    </div>

                    {pageStatus == "engTree" &&
                        <EngineTree></EngineTree>
                    }
                    {pageStatus == "modelTree" &&
                        <ModelsTree></ModelsTree>
                    }
                    {pageStatus == "clientTree" &&
                        <ClientTree></ClientTree>
                    }

                </div>
            </CSSTransition>
            <div className="tree_data">
                <div className="element-container">
                    {pageStatus == "engTree" &&
                        <div style={{height: "100%"}}>
                            {currentEngine > -1 &&
                                <EngineInfo engineID={currentEngine}/>
                            }
                            {currentEngine == -2 &&
                                <AddEngine/>
                            }
                            {currentEngine == -1 &&
                                <AddStanks/>
                            }
                            {(currentEngine == -3 && currentStank != -1) &&
                                <RedactStank stankId={currentStank}/>
                            }
                        </div>
                    }
                    {pageStatus == "modelTree" &&
                        currentModel != -1 &&
                        <RedactModels model_name={currentModel}/>
                    }
                    {pageStatus == "clientTree" &&
                        currentClient > -1 &&
                        <RedactClient id={currentClient}/>
                    }
                    {currentClient == -2 &&
                        <AddClient/>
                    }
                </div>
            </div>
        </>
    );
};


export default WorkTreePart;
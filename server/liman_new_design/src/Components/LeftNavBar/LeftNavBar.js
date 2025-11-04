import React, {useState} from 'react';
import "./LeftNavBar.css";
import logo from "../../Assets/Images/mini-logo.svg";
import settings from "../../Assets/Images/settings.svg";
import sun from "../../Assets/Images/sun.svg";
import menu from "../../Assets/Images/menu_nav.svg";
import cubes from "../../Assets/Images/cubes.svg";
import analitycs from "../../Assets/Images/analitics.svg";

const LeftNavBar = ({setIsNeedAddPage}) => {
    const [tooltip, setTooltip] = useState(null);
    const [tooltipPosition, setTooltipPosition] = useState({top: 0, left: 0});
    const [activeButton, setActiveButton] = useState("cubes");

    const handleMouseEnter = (text, event) => {
        setTooltip(text);
        const {top, left, height} = event.target.getBoundingClientRect();
        setTooltipPosition({top: top + height / 2, left: left + 56});
    };

    const handleMouseLeave = () => {
        setTooltip(null);
    };

    const handleButtonClick = (id, needWorkTree) => {
        setActiveButton(id);
        setIsNeedAddPage(needWorkTree)
    };

    const buttonData = [
        {id: "cubes", src: cubes, alt: "cubes", tooltip: "Обозреватель", needWorkTree: 0},
        {id: "menu", src: menu, alt: "menu", tooltip: "Журнал", needWorkTree: 1},
        // {id: "analytics", src: analitycs, alt: "analytics", tooltip: "Отчеты", needWorkTree: 2},
        {id: "theme", src: sun, alt: "theme", tooltip: "Оформление", needWorkTree: 3},
        {id: "settings", src: settings, alt: "settings", tooltip: "Настройки", needWorkTree: 4},
    ];

    return (
        <div className="left-nav-bar">
            <div className="icons-block upper-icons-block">
                {/*<div className="main-icon-cont">*/}
                {/*    <img id="logo" src={logo} alt="logo"/>*/}
                {/*</div>*/}
                <div className="main-icon-cont avatar">
                    <img id="avatar" src={logo} alt="avatar"/>
                </div>
                {buttonData.slice(0, 2).map((button, index) => (
                    <button
                        key={button.id}
                        className={activeButton === button.id ? 'active' : ''}
                        onMouseEnter={(event) => handleMouseEnter(button.tooltip, event)}
                        onMouseLeave={handleMouseLeave}
                        onClick={() => handleButtonClick(button.id, button.needWorkTree)}>
                        <img src={button.src} alt={button.alt}/>
                    </button>
                ))}
            </div>
            {/*<div className="icons-block">*/}
            {/*    {buttonData.slice(2).map((button, index) => (*/}
            {/*        <button*/}
            {/*            key={button.id}*/}
            {/*            className={activeButton === button.id ? 'active' : ''}*/}
            {/*            onMouseEnter={(event) => handleMouseEnter(button.tooltip, event)}*/}
            {/*            onMouseLeave={handleMouseLeave}*/}
            {/*            onClick={() => handleButtonClick(button.id)}*/}
            {/*        >*/}
            {/*            <img src={button.src} alt={button.alt}/>*/}
            {/*        </button>*/}
            {/*    ))}*/}
            {/*</div>*/}
            {tooltip && (
                <div
                    className="tooltip"
                    style={{
                        top: tooltipPosition.top,
                        left: tooltipPosition.left,
                    }}
                >
                    {tooltip}
                </div>
            )}
        </div>
    );
};

export default LeftNavBar;
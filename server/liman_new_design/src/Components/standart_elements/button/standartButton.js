import "./standartButton.css"

const StandartButton = ({onClick, type, children}) => {
    return (
        <button type={type} onClick={onClick} className="standart-button">
            <span>{children}</span>
        </button>
    )
}
export default StandartButton
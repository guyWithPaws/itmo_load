import StandartButton from "./standartButton";

const GoToMainPage = ({goToMainPage}) => {
    return (
        <StandartButton onClick={goToMainPage} type=""> На главную страницу</StandartButton>
    )
}

export default GoToMainPage
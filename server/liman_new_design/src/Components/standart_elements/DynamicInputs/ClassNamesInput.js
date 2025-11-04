import React from 'react';
import StandartButton from '../button/standartButton';

class ClassNamesInput extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            classesNames: this.props.classNames || [],
        };
    }

    handleChange = (index, event) => {
        const newClassesNames = [...this.state.classesNames];
        newClassesNames[index] = event.target.value;
        const filteredClassesNames = newClassesNames.filter(className => className !== "");
        this.setState({ classesNames: filteredClassesNames }, () => {
            this.props.onClassNamesChange(this.state.classesNames);
        });
    };

    addClassName = () => {
        this.setState((prevState) => ({
            classesNames: [...prevState.classesNames, '']
        }), () => {
            this.props.onClassNamesChange(this.state.classesNames);
        });
    };

    render() {
        return (
            <div className="class_names_container">
                <h2>{this.props.label}</h2>
                {this.state.classesNames.map((className, index) => (
                    <input
                        key={index}
                        placeholder=""
                        className="input"
                        type="text"
                        value={className}
                        onChange={(e) => this.handleChange(index, e)}
                    />
                ))}
                <StandartButton type="button" onClick={this.addClassName}>{this.props.btn_label || "Add item"}</StandartButton>
            </div>
        );
    }
}

export default ClassNamesInput;
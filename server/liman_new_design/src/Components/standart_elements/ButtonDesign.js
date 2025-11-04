import './ButtonDesign.css';
import React from 'react';

class ButtonDesign extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
          back: "#292929"
        };
      }
      
    mouse_on() {
      this.setState(
          {
              back: "#383838"
          })

    }

    mouse_off() {
      this.setState(
          {
              back: "#292929"
          })
    }
    // CustomBtn
    render() {
        return (
          <div>
            <button className="CustomBtn" type="button" 
              onMouseEnter={this.mouse_on.bind(this)} 
              onMouseLeave={this.mouse_off.bind(this)}
              onClick={this.props.onClick}
              style={
                {
                  width: 220,
                  height: 50, 
                  left: 0, 
                  top: 0, 
                  background: this.state.back,
                  extAlign: 'center', color: 'white', 
                  fontSize: 17, fontFamily: "inter", 
                  fontWeight: '600', wordWrap: 'break-word'}} 
                >
              {this.props.title}
            </button>
          </div>
            );
  }
}

export default ButtonDesign;

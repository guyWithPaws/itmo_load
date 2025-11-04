import './MenuBtn.css';
import React from 'react';

class MenuBtn extends React.Component {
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

    render() {
        return (
          <button className="CustomMenuBtn" type="button" 
            onMouseEnter={this.mouse_on.bind(this)} 
            onMouseLeave={this.mouse_off.bind(this)}
            onClick={this.props.onClick}
            style={
              {
                width: 180, 
                height: 32, 
                left: 0, 
                top: 0, 
                borderRadius: 34, 
                background: this.state.back,
                extAlign: 'center', color: 'white', 
                fontSize: 14, fontFamily: "inter", 
                fontWeight: '600', wordWrap: 'break-word'}} 
              >
            {this.props.title}
          </button>
            );
  }
}
  
  export default MenuBtn;
  
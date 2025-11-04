import './ButtonDesign.css';
import React from 'react';

class ProgressBar extends React.Component {
    constructor(props) {
        super(props);
    }
      
    // CustomBtn
    render() {
        return (
          <div>
            <ProgressBar completed={this.props.progress} 
                maxCompleted={this.props.max}
                bgColor="#94ce45"
                margin="30px"
                transitionDuration={this.props.duration}
                labelColor="#292929"
                />
            </div>
            );
  }
}
  
  export default ProgressBar;
  


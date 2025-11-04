import React from 'react';
import Plot from 'react-plotly.js';

class LineChart extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            name: 'React',
            data_chart: [],
            labels_chart: [],
            range: { x: [0, 1], y: [0, 1] }, // Инициализация значений места для range
            data: {
                x: [],
                y: [],
                electro: [],
                type: 'scatter',
                mode: 'lines+markers',
                marker: { color: 'rgba(255,160,122,0.7)' },
                line: { shape: 'spline', width: 2, color: 'rgba(255,160,122,1)' }
            },
        };
    }

    set_data(data) {
        console.log(data)
        const new_data = data[0].map(d => d + 1);
        const new_labels = data[0].map((_, i) => data.length - i);
        const new_data_electro = data[1].map(d => d + 1);
        this.setState((prevState) => {
            const data_max = Math.max(...new_data);
            const data_min = Math.min(...new_data)-1;

            return {
                data_chart: new_data,
                labels_chart: new_labels,
                data: {
                    ...prevState.data,
                    x: new_labels,
                    y: new_data,
                    electro: new_data_electro
                },
                range: {
                    x: [0, new_labels.length],
                    y: [data_min - data_min / 100, data_max + data_max / 100]
                }
            };
        });
    }

    componentWillUnmount() {
        if(this.main_interval) clearInterval(this.main_interval);
    }

    render() {
        console.log(this.state.data.electro)
        console.log(this.state.data.y)
        return (
            <Plot
                data={[{
                    name: "Vibrations",
                    x: this.state.data.x,
                    y: this.state.data.y,
                    type: 'scatter',
                    mode: 'lines',
                    marker: { color: 'rgba(255,160,122,1)' }, //'rgba(255,160,122,1)'
                    line: { shape: 'spline', width: 2 },
                },
                {
                    name: "Electricity",
                    x: this.state.data.x,
                    y: this.state.data.electro,
                    type: 'scatter',
                    mode: 'lines',
                    marker: { color: 'rgba(255,0,0,1)' },
                    line: { shape: 'spline', width: 2 },
                }]}
                layout={{
                    title: 'Вибрация',
                    width: 550,
                    height: 400,
                    xaxis: {
                        title: '',
                        zeroline: false,
                        showline: false,
                        showgrid: false,
                        gridcolor: 'white',
                        ticks: 'outside',
                        tickcolor: 'white',
                        tickfont: { size: 20, family: 'Inter', color: 'white' }
                    },
                    yaxis: {
                        title: '',
                        range: this.state.range.y,
                        zeroline: false,
                        showline: false,
                        showgrid: false,
                        gridcolor: 'white',
                        tickfont: { size: 20, family: 'Inter', color: 'rgba(0,0,0,0)' }
                    },
                    paper_bgcolor: 'rgba(0,0,0,0)',
                    plot_bgcolor: 'rgba(0,0,0,0)',
                    legend: {
                        font: { size: 20, family: "Inter", color: 'white' },
                    },
                    margin: { l: 30, r: 30, t: 30, b: 30 },
                }}
            />
        );
    }
}

export default LineChart;

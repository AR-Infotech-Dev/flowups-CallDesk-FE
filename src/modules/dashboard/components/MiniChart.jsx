import React from 'react'
import Chart from "react-apexcharts";

const toneColors = { blue: "#0078d4", green: "#16a34a", amber: "#d97706", red: "#dc2626", violet: "#7c3aed", cyan: "#0891b2" };

function MiniChart({ series = [], color }) {
    const options = {
        chart: {
            type: "area",
            sparkline: {
                enabled: true,
            },
            toolbar: {
                show: false,
            },
        },
        stroke: {
            curve: "smooth",
            width: 2,
        },
        fill: {
            type: "gradient",
            gradient: {
                opacityFrom: 0.25,
                opacityTo: 0,
            },
        },
        colors: [toneColors[color] || color || toneColors.blue],
        tooltip: {
            enabled: false,
        },
        dataLabels: {
            enabled: false,
        },
        grid: {
            show: false,
        },
        xaxis: {
            labels: {
                show: false,
            },
            axisBorder: {
                show: false,
            },
            axisTicks: {
                show: false,
            },
        },
        yaxis: {
            show: false,
        },
    };

    return (
        <Chart
            options={options}
            series={[
                {
                    name: "Performance",
                    data: series,
                },
            ]}
            type="area"
            height={44}
            width="100%"
        />
    );
}

export default MiniChart

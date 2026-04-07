'use client';

import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

interface StatsChartProps {
    labels: string[];
    data: number[];
    colors: string[];
}

export const StatsChart: React.FC<StatsChartProps> = ({ labels, data, colors }) => {
    const chartData = {
        labels,
        datasets: [{
            data,
            backgroundColor: colors,
            borderWidth: 0,
        }]
    };

    const chartOptions = {
        plugins: {
            legend: {
                position: 'bottom' as const,
                labels: {
                    padding: 20,
                    color: '#e6e6e6',
                    font: { size: 11 }
                }
            }
        },
        cutout: '72%',
        responsive: true,
        maintainAspectRatio: false
    };

    return (
        <div className="w-full h-64 flex items-center justify-center relative">
            <Doughnut data={chartData} options={chartOptions} />
        </div>
    );
};

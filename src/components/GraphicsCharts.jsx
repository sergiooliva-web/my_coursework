import {
    CategoryScale,
    Chart as ChartJS,
    LinearScale,
    LineElement,
    PointElement,
    Tooltip,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Tooltip);

const dates = ['01.12.2026', '02.12.2026', '03.12.2026', '04.12.2026', '05.12.2026', '06.12.2026'];

const charts = [
    {
        title: 'Динамика показателя 1',
        color: '#2563eb',
        values: [100, 200, 300, 200, 400, 500],
    },
    {
        title: 'Динамика показателя 2',
        color: '#10b981',
        values: [200, 100, 300, 400, 300, 500],
    },
];

function createChartData({ title, color, values }) {
    return {
        labels: dates,
        datasets: [
            {
                label: title,
                data: values,
                borderColor: color,
                backgroundColor: color,
                pointRadius: 4,
                pointHoverRadius: 6,
                tension: 0.3,
            },
        ],
    };
}

const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            display: false,
        },
        tooltip: {
            callbacks: {
                label: (context) => `${context.parsed.y} усл. ед.`,
            },
        },
    },
    scales: {
        x: {
            title: {
                display: true,
                text: 'Дата',
            },
            grid: {
                display: false,
            },
        },
        y: {
            min: 0,
            max: 600,
            ticks: {
                stepSize: 100,
            },
            title: {
                display: true,
                text: 'Условные единицы',
            },
        },
    },
};

export default function GraphicsCharts() {
    return (
        <>
            <section className="graphics-grid" aria-label="Графики показателей">
                {charts.map((chart) => (
                    <article className="table-card graphics-card" key={chart.title}>
                        <h2>{chart.title}</h2>
                        <div className="graphics-chart">
                            <Line data={createChartData(chart)} options={chartOptions} />
                        </div>
                    </article>
                ))}
            </section>

            <p className="graphics-note">Показаны демонстрационные данные в условных единицах.</p>
        </>
    );
}

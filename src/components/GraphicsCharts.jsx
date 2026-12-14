import {
    BarElement,
    CategoryScale,
    Chart as ChartJS,
    Legend,
    LinearScale,
    LineElement,
    PointElement,
    Tooltip,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';

ChartJS.register(
    BarElement,
    CategoryScale,
    Legend,
    LinearScale,
    LineElement,
    PointElement,
    Tooltip,
);

const currencyFormatter = new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
});

function formatMonth(period) {
    const [year, month] = period.split('-').map(Number);
    return new Date(year, month - 1, 1).toLocaleDateString('ru-RU', {
        month: 'short',
        year: 'numeric',
    });
}

const monthlyOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
        mode: 'index',
        intersect: false,
    },
    plugins: {
        legend: {
            position: 'bottom',
        },
        tooltip: {
            callbacks: {
                label: (context) => {
                    if (context.dataset.yAxisID === 'yQuantity') {
                        return `${context.dataset.label}: ${context.parsed.y} ед.`;
                    }

                    return `${context.dataset.label}: ${currencyFormatter.format(context.parsed.y)}`;
                },
            },
        },
    },
    scales: {
        x: {
            title: {
                display: true,
                text: 'Месяц',
            },
            grid: {
                display: false,
            },
        },
        yMoney: {
            type: 'linear',
            position: 'left',
            beginAtZero: true,
            title: {
                display: true,
                text: 'Стоимость, ₽',
            },
            ticks: {
                callback: (value) => currencyFormatter.format(value),
            },
        },
        yQuantity: {
            type: 'linear',
            position: 'right',
            beginAtZero: true,
            title: {
                display: true,
                text: 'Количество, шт.',
            },
            grid: {
                drawOnChartArea: false,
            },
            ticks: {
                precision: 0,
            },
        },
    },
};

const categoryOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            position: 'bottom',
        },
        tooltip: {
            callbacks: {
                label: (context) => `${context.dataset.label}: ${currencyFormatter.format(context.parsed.y)}`,
            },
        },
    },
    scales: {
        x: {
            stacked: true,
            title: {
                display: true,
                text: 'Категория техники',
            },
            grid: {
                display: false,
            },
        },
        y: {
            stacked: true,
            beginAtZero: true,
            title: {
                display: true,
                text: 'Стоимость, ₽',
            },
            ticks: {
                callback: (value) => currencyFormatter.format(value),
            },
        },
    },
};

export default function GraphicsCharts({ monthly = [], categories = [] }) {
    const monthlyData = {
        labels: monthly.map((item) => formatMonth(item.period)),
        datasets: [
            {
                label: 'Стоимость техники',
                data: monthly.map((item) => Number(item.equipment_cost)),
                borderColor: '#2563eb',
                backgroundColor: '#2563eb',
                yAxisID: 'yMoney',
                tension: 0.3,
            },
            {
                label: 'Стоимость ремонтов',
                data: monthly.map((item) => Number(item.repair_cost)),
                borderColor: '#f97316',
                backgroundColor: '#f97316',
                yAxisID: 'yMoney',
                tension: 0.3,
            },
            {
                label: 'Количество техники',
                data: monthly.map((item) => Number(item.quantity)),
                borderColor: '#10b981',
                backgroundColor: '#10b981',
                yAxisID: 'yQuantity',
                tension: 0.3,
            },
        ],
    };

    const categoryData = {
        labels: categories.map((item) => item.category),
        datasets: [
            {
                label: 'Стоимость техники',
                data: categories.map((item) => Number(item.equipment_cost)),
                backgroundColor: '#2563eb',
            },
            {
                label: 'Стоимость ремонтов',
                data: categories.map((item) => Number(item.repair_cost)),
                backgroundColor: '#f97316',
            },
        ],
    };

    return (
        <section className="graphics-grid" aria-label="Графики показателей">
            <article className="table-card graphics-card">
                <h2>Динамика за последние 12 месяцев</h2>
                <div className="graphics-chart">
                    <Line data={monthlyData} options={monthlyOptions} />
                </div>
            </article>
            <article className="table-card graphics-card">
                <h2>Структура затрат по категориям за весь период</h2>
                <div className="graphics-chart">
                    <Bar data={categoryData} options={categoryOptions} />
                </div>
            </article>
        </section>
    );
}

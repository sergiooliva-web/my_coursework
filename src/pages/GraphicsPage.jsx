import { useEffect, useState } from 'react';
import GraphicsCharts from '../components/GraphicsCharts';
import api from '../api/axios';

export default function GraphicsPage() {
    const [charts, setCharts] = useState({ monthly: [], categories: [] });

    useEffect(() => {
        api.get('/analytics')
            .then((response) => {
                if (response.data?.charts) {
                    setCharts({
                        monthly: response.data.charts.monthly || [],
                        categories: response.data.charts.categories || [],
                    });
                }
            })
            .catch((error) => console.error('Ошибка загрузки данных графиков:', error));
    }, []);

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Графики</h1>
                    <p className="page-subtitle">Динамика показателей по датам</p>
                </div>
            </div>

            <GraphicsCharts monthly={charts.monthly} categories={charts.categories} />
        </div>
    );
}

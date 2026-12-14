import GraphicsCharts from '../components/GraphicsCharts';

export default function GraphicsPage() {
    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Графики</h1>
                    <p className="page-subtitle">Динамика показателей по датам</p>
                </div>
            </div>

            <GraphicsCharts />
        </div>
    );
}

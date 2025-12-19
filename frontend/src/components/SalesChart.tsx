import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    TooltipProps,
} from 'recharts';

interface DailySale {
    fecha: string;
    total: number;
    transacciones: number;
}

interface SalesChartProps {
    data: DailySale[];
    isLoading?: boolean;
}

interface CustomPayload {
    fecha: string;
    total: number;
    transacciones: number;
}

function CustomTooltip({ active, payload, label }: TooltipProps<number, string>) {
    if (active && payload && payload.length) {
        const data = payload[0].payload as CustomPayload;
        return (
            <div className="bg-white rounded-lg shadow-lg border border-slate-200 p-4">
                <p className="text-sm font-medium text-slate-900">{label}</p>
                <p className="text-lg font-bold text-primary mt-1">
                    ${data.total.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                    {data.transacciones} transacciones
                </p>
            </div>
        );
    }
    return null;
}

export default function SalesChart({ data, isLoading = false }: SalesChartProps) {
    if (isLoading) {
        return (
            <div className="h-[300px] flex items-center justify-center bg-slate-50 rounded-lg">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-sm text-slate-500">Cargando gráfico...</p>
                </div>
            </div>
        );
    }

    if (!data || data.length === 0) {
        return (
            <div className="h-[300px] flex items-center justify-center bg-slate-50 rounded-lg">
                <div className="text-center">
                    <span className="material-symbols-outlined text-4xl text-slate-300">show_chart</span>
                    <p className="text-sm text-slate-500 mt-2">No hay datos para mostrar</p>
                </div>
            </div>
        );
    }

    const formattedData = data.map(item => ({
        ...item,
        fechaCorta: new Date(item.fecha).toLocaleDateString('es-ES', {
            day: '2-digit',
            month: 'short'
        }),
    }));

    return (
        <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={formattedData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                    <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#137fec" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#137fec" stopOpacity={0} />
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                    dataKey="fechaCorta"
                    tick={{ fontSize: 12, fill: '#64748b' }}
                    tickLine={{ stroke: '#e2e8f0' }}
                    axisLine={{ stroke: '#e2e8f0' }}
                />
                <YAxis
                    tick={{ fontSize: 12, fill: '#64748b' }}
                    tickLine={{ stroke: '#e2e8f0' }}
                    axisLine={{ stroke: '#e2e8f0' }}
                    tickFormatter={(value) => `$${value}`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                    type="monotone"
                    dataKey="total"
                    stroke="#137fec"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorTotal)"
                />
            </AreaChart>
        </ResponsiveContainer>
    );
}

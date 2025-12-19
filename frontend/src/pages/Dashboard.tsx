import { useState, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../api/axios';
import KPICard from '../components/KPICard';
import SalesChart from '../components/SalesChart';
import DateRangePicker from '../components/DateRangePicker';
import { format, subDays } from 'date-fns';

interface SalesSummary {
    totalVentas: number;
    promedioVentas: number;
    mejorDia: {
        fecha: string;
        total: number;
    };
    totalTransacciones: number;
}

interface DailySale {
    fecha: string;
    total: number;
    transacciones: number;
    promedio: number;
}

export default function Dashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const today = new Date();
    const [dateRange, setDateRange] = useState({
        startDate: format(subDays(today, 29), 'yyyy-MM-dd'),
        endDate: format(today, 'yyyy-MM-dd'),
    });

    const handleRangeChange = useCallback((startDate: string, endDate: string) => {
        setDateRange({ startDate, endDate });
    }, []);

    const {
        data: summary,
        isLoading: summaryLoading,
        error: summaryError
    } = useQuery<SalesSummary>({
        queryKey: ['sales-summary', dateRange.startDate, dateRange.endDate],
        queryFn: async () => {
            const response = await api.get('/sales/summary', {
                params: {
                    fecha_inicio: dateRange.startDate,
                    fecha_fin: dateRange.endDate,
                },
            });
            return response.data;
        },
    });

    const {
        data: dailySales,
        isLoading: dailyLoading,
        error: dailyError
    } = useQuery<DailySale[]>({
        queryKey: ['sales-daily', dateRange.startDate, dateRange.endDate],
        queryFn: async () => {
            const response = await api.get('/sales/daily', {
                params: {
                    fecha_inicio: dateRange.startDate,
                    fecha_fin: dateRange.endDate,
                },
            });
            return response.data;
        },
    });

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('es-ES', {
            style: 'currency',
            currency: 'USD',
        }).format(value);
    };

    const formatDate = (dateStr: string) => {
        if (!dateStr || dateStr === '-') return '-';
        return new Date(dateStr).toLocaleDateString('es-ES', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    return (
        <div className="min-h-screen bg-background-light">
            {/* Header */}
            <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center gap-3">
                            <div className="p-1.5 rounded-lg bg-primary/10">
                                <span className="material-symbols-outlined text-primary text-2xl">analytics</span>
                            </div>
                            <h1 className="text-xl font-bold tracking-tight text-slate-900">Panel de Ventas</h1>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-sm text-slate-500 hidden sm:block">
                                {user?.email}
                            </span>
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors"
                            >
                                <span className="material-symbols-outlined text-[20px]">logout</span>
                                <span className="hidden sm:inline">Cerrar Sesión</span>
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="py-8 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto space-y-8">
                    {/* Page Header */}
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                        <div>
                            <h2 className="text-3xl font-black tracking-tight text-slate-900">Resumen de Ventas</h2>
                            <p className="text-slate-500 mt-1">Analiza el rendimiento de tus ventas</p>
                        </div>
                        <DateRangePicker
                            onRangeChange={handleRangeChange}
                            initialStartDate={dateRange.startDate}
                            initialEndDate={dateRange.endDate}
                        />
                    </div>

                    {/* Error Message */}
                    {(summaryError || dailyError) && (
                        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center gap-2">
                            <span className="material-symbols-outlined">error</span>
                            Error al cargar los datos. Por favor, intenta de nuevo.
                        </div>
                    )}

                    {/* KPI Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <KPICard
                            title="Total Ventas"
                            value={summary ? formatCurrency(summary.totalVentas) : '-'}
                            icon="payments"
                            isLoading={summaryLoading}
                        />
                        <KPICard
                            title="Promedio Diario"
                            value={summary ? formatCurrency(summary.promedioVentas) : '-'}
                            icon="trending_up"
                            isLoading={summaryLoading}
                        />
                        <KPICard
                            title="Mejor Día"
                            value={summary ? formatCurrency(summary.mejorDia.total) : '-'}
                            subtitle={summary ? formatDate(summary.mejorDia.fecha) : undefined}
                            icon="star"
                            isLoading={summaryLoading}
                        />
                        <KPICard
                            title="Transacciones"
                            value={summary ? summary.totalTransacciones.toLocaleString('es-ES') : '-'}
                            icon="receipt_long"
                            isLoading={summaryLoading}
                        />
                    </div>

                    {/* Chart Section */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="p-6 border-b border-slate-100">
                            <h3 className="text-lg font-semibold text-slate-900">Ventas por Día</h3>
                            <p className="text-sm text-slate-500 mt-1">
                                Evolución de ventas en el período seleccionado
                            </p>
                        </div>
                        <div className="p-6">
                            <SalesChart
                                data={dailySales || []}
                                isLoading={dailyLoading}
                            />
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

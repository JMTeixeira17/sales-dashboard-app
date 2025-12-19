interface KPICardProps {
    title: string;
    value: string | number;
    icon: string;
    subtitle?: string;
    trend?: 'up' | 'down' | 'neutral';
    trendValue?: string;
    isLoading?: boolean;
}

export default function KPICard({
    title,
    value,
    icon,
    subtitle,
    trend,
    trendValue,
    isLoading = false
}: KPICardProps) {
    const trendColors = {
        up: 'text-emerald-600 bg-emerald-50',
        down: 'text-red-600 bg-red-50',
        neutral: 'text-slate-600 bg-slate-50',
    };

    const trendIcons = {
        up: 'trending_up',
        down: 'trending_down',
        neutral: 'trending_flat',
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">
                        {title}
                    </p>

                    {isLoading ? (
                        <div className="mt-2 space-y-2">
                            <div className="h-8 w-32 bg-slate-200 rounded animate-pulse"></div>
                            {subtitle && <div className="h-4 w-24 bg-slate-100 rounded animate-pulse"></div>}
                        </div>
                    ) : (
                        <>
                            <p className="mt-2 text-3xl font-bold text-slate-900">
                                {value}
                            </p>
                            {subtitle && (
                                <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
                            )}
                            {trend && trendValue && (
                                <div className="mt-3 flex items-center gap-2">
                                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${trendColors[trend]}`}>
                                        <span className="material-symbols-outlined text-[14px]">{trendIcons[trend]}</span>
                                        {trendValue}
                                    </span>
                                </div>
                            )}
                        </>
                    )}
                </div>

                <div className="flex-shrink-0 p-3 bg-primary/10 rounded-lg">
                    <span className="material-symbols-outlined text-primary text-2xl">{icon}</span>
                </div>
            </div>
        </div>
    );
}

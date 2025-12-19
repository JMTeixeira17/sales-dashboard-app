import { useState, useEffect } from 'react';
import { format, subDays } from 'date-fns';
import { es } from 'date-fns/locale';

interface DateRangePickerProps {
    onRangeChange: (startDate: string, endDate: string) => void;
    initialStartDate?: string;
    initialEndDate?: string;
}

type PresetRange = '7d' | '15d' | '30d' | 'custom';

export default function DateRangePicker({
    onRangeChange,
    initialStartDate,
    initialEndDate
}: DateRangePickerProps) {
    const today = new Date();

    const [startDate, setStartDate] = useState(
        initialStartDate || format(subDays(today, 29), 'yyyy-MM-dd')
    );
    const [endDate, setEndDate] = useState(
        initialEndDate || format(today, 'yyyy-MM-dd')
    );
    const [activePreset, setActivePreset] = useState<PresetRange>('30d');

    useEffect(() => {
        onRangeChange(startDate, endDate);
    }, [startDate, endDate, onRangeChange]);

    const handlePresetClick = (preset: PresetRange) => {
        setActivePreset(preset);
        const now = new Date();

        switch (preset) {
            case '7d':
                setStartDate(format(subDays(now, 6), 'yyyy-MM-dd'));
                setEndDate(format(now, 'yyyy-MM-dd'));
                break;
            case '15d':
                setStartDate(format(subDays(now, 14), 'yyyy-MM-dd'));
                setEndDate(format(now, 'yyyy-MM-dd'));
                break;
            case '30d':
                setStartDate(format(subDays(now, 29), 'yyyy-MM-dd'));
                setEndDate(format(now, 'yyyy-MM-dd'));
                break;
        }
    };

    const handleDateChange = (type: 'start' | 'end', value: string) => {
        setActivePreset('custom');
        if (type === 'start') {
            setStartDate(value);
        } else {
            setEndDate(value);
        }
    };

    const formatDisplayDate = (dateStr: string) => {
        return format(new Date(dateStr), "d 'de' MMM, yyyy", { locale: es });
    };

    return (
        <div className="flex flex-col md:flex-row md:items-center gap-4">
            {/* Preset Buttons */}
            <div className="flex items-center gap-2">
                <button
                    onClick={() => handlePresetClick('7d')}
                    className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${activePreset === '7d'
                            ? 'bg-primary text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                >
                    7 días
                </button>
                <button
                    onClick={() => handlePresetClick('15d')}
                    className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${activePreset === '15d'
                            ? 'bg-primary text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                >
                    15 días
                </button>
                <button
                    onClick={() => handlePresetClick('30d')}
                    className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${activePreset === '30d'
                            ? 'bg-primary text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                >
                    30 días
                </button>
            </div>

            {/* Date Inputs */}
            <div className="flex items-center gap-2">
                <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                        <span className="material-symbols-outlined text-[18px]">calendar_today</span>
                    </span>
                    <input
                        type="date"
                        value={startDate}
                        onChange={(e) => handleDateChange('start', e.target.value)}
                        max={endDate}
                        className="pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                    />
                </div>
                <span className="text-slate-400">—</span>
                <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                        <span className="material-symbols-outlined text-[18px]">calendar_today</span>
                    </span>
                    <input
                        type="date"
                        value={endDate}
                        onChange={(e) => handleDateChange('end', e.target.value)}
                        min={startDate}
                        max={format(today, 'yyyy-MM-dd')}
                        className="pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                    />
                </div>
            </div>

            {/* Display formatted range */}
            <div className="hidden lg:block text-sm text-slate-500">
                {formatDisplayDate(startDate)} - {formatDisplayDate(endDate)}
            </div>
        </div>
    );
}

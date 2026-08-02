"use client"
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
} from "chart.js"
import { Doughnut } from "react-chartjs-2"

ChartJS.register(ArcElement, Tooltip, Legend)

interface CategoryChartProps {
    data?: { category: string; total: number }[]
    noDataLabel?: string
}

const COLORS = ["#8B5CF6", "#3B82F6", "#10B981", "#F59E0B", "#F87171", "#06B6D4", "#EC4899"]

export default function CategoryChart({ data = [], noDataLabel }: CategoryChartProps) {
    const hasData = data.length > 0

    const chartData = {
        labels: data.map(d => d.category.charAt(0).toUpperCase() + d.category.slice(1).toLowerCase()),
        datasets: [
            {
                data: hasData ? data.map(d => d.total) : [1],
                backgroundColor: hasData ? COLORS.slice(0, data.length) : ["#E5E7EB"],
                borderWidth: 0,
                cutout: "72%",
            }
        ],
    }

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                enabled: hasData,
                backgroundColor: "#18181B",
                titleColor: "#FFFFFF",
                bodyColor: "#FFFFFF",
                padding: 12,
                cornerRadius: 12,
                displayColors: true,
            }
        }
    }

    return (
        <div
            className="w-[40%] h-[45vh] rounded-3xl p-6 bg-[#FFFFFF] flex justify-start items-start flex-col gap-6 shadow-[0_1px_4px_rgba(0,0,0,0.1)]"
            style={{ border: "1px solid #E2E4E9" }}
        >
            <div>
                <h2 className="text-[1.1rem] font-medium">Expenses by category</h2>
                <p className="text-[#90A1B9] text-sm font-medium">Spending's structure</p>
            </div>

            <div className="w-full flex-1 min-h-0 flex items-center justify-center relative">
                <div className="w-[220px] h-[220px]">
                    <Doughnut data={chartData} options={options} />
                </div>
            </div>

            {hasData && (
                <ul className="w-full flex flex-wrap gap-3">
                    {data.map((d, i) => (
                        <li key={d.category} className="flex items-center gap-2 text-sm text-[#65758B]">
                            <span
                                className="inline-block w-2.5 h-2.5 rounded-full"
                                style={{ background: COLORS[i % COLORS.length] }}
                            />
                            {d.category.charAt(0).toUpperCase() + d.category.slice(1).toLowerCase()}
                        </li>
                    ))}
                </ul>
            )}

            {!hasData && (
                <p className="text-[#65758B] text-sm">{noDataLabel ?? "No spendings yet"}</p>
            )}
        </div>
    )
}
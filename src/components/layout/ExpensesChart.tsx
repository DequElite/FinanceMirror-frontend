"use client"

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Tooltip,
    Legend,
    Filler
} from "chart.js"
import { Line } from "react-chartjs-2"

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler)

interface ExpensesChartProps {
    data?: number[]
}

const LABELS = Array.from({ length: 31 }, (_, i) => String(i + 1))

export default function ExpensesChart({ data }: ExpensesChartProps) {
    const chartData = {
        labels: LABELS,
        datasets: [
            {
                label: "Expenses",
                data: data ?? new Array(31).fill(0),
                borderColor: "#6467F2",
                backgroundColor: "rgb(100 103 242 / 0.1)",
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                pointRadius: 0,
            }
        ],
    }

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { intersect: false, mode: "index" as const },
        plugins: {
            legend: { display: false },
            tooltip: {
                enabled: true,
                backgroundColor: "#FFFFFF",
                titleColor: "#000000",
                bodyColor: "#6467F2",
                padding: 12,
                cornerRadius: 12,
                displayColors: false,
                callbacks: {
                    label: (ctx: any) => `Spent: ${ctx.raw.toLocaleString("uk-UA")}`
                }
            }
        },
        scales: {
            x: {
                grid: { display: false },
                border: { display: false },
                ticks: { maxTicksLimit: 8 }
            },
            y: {
                grid: { color: "#D9D9D9" },
                border: { display: false }
            }
        }
    }

    return (
        <div
            className="w-[50%] h-[45vh] rounded-3xl p-6 bg-[#FFFFFF] flex justify-start items-start flex-col gap-6 shadow-[0_1px_4px_rgba(0,0,0,0.1)]"
            style={{ border: "1px solid #E2E4E9" }}
        >
            <div>
                <h2 className="text-[1.1rem] font-medium">Expenses by day</h2>
                <p className="text-[#90A1B9] text-sm font-medium">Spending trends this month</p>
            </div>
            <div className="w-full flex-1 min-h-0">
                <Line data={chartData} options={options} />
            </div>
        </div>
    )
}
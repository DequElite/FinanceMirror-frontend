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

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Tooltip,
    Legend,
    Filler
)

export default function ExpensesChart() {
    const data = {
        labels: [
            "1","2","3","4","5","6","7",
            "8","9","10","11","12","13",
            "14","15","16","17","18","19",
            "20","21","22","23","24","25",
            "26","27","28","29","30","31"
        ],
        datasets: [
            {
                label: "Expenses",
                data: [
                    0,0,0,10000,1000,10000,1000,
                    0,0,0,0,0,0,0,0,0,0,0,0,
                    0,0,0,0,0,0,0,0,0,0,0,0
                ],
                borderColor: "#10B981",
                backgroundColor: "rgba(16, 185, 129, 0.1)",
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                pointRadius: 0
            }
        ],
    }

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
            intersect: false,
            mode: "index" as const
        },
        plugins: {
            legend: { display: false },
            tooltip: {
                enabled: true,
                backgroundColor: "#18181B",
                titleColor: "#FFFFFF",
                bodyColor: "#FFFFFF",
                padding: 12,
                cornerRadius: 12,
                displayColors: false,
                callbacks: {
                    label: function(context: any) {
                        return `Spent: ${context.raw}`
                    }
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
            className="w-[50%] h-[45vh] rounded-3xl p-6 bg-[#FFFFFF] flex justify-start items-start flex-col gap-6"
            style={{ border: "1px solid #E2E4E9" }}
        >
            <h2 className="text-[1.1rem] font-medium">
                Expenses by day
            </h2>
            <div className="w-full flex-1 min-h-0">
                <Line data={data} options={options} />
            </div>
        </div>
    )
}
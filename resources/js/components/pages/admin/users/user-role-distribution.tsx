import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Doughnut } from "react-chartjs-2"
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  ChartData,
  ChartOptions,
} from "chart.js"

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend)

export interface UserRoleDistributionProps {
  data: Array<{ name: string; value: number }>
}

export function UserRoleDistribution({ data }: UserRoleDistributionProps) {
  // Extract values for chart
  const labels = data.map(item => item.name);
  const values = data.map(item => item.value);
  
  // Skip rendering if no data
  if (values.reduce((a, b) => a + b, 0) === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>User Role Distribution</CardTitle>
          <CardDescription>Breakdown of users by role</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-[300px]">
          <p className="text-muted-foreground">No user data available</p>
        </CardContent>
      </Card>
    )
  }

  const chartData: ChartData<"doughnut"> = {
    labels,
    datasets: [
      {
        label: "Users",
        data: values,
        backgroundColor: [
          "rgba(53, 162, 235, 0.7)",
          "rgba(255, 99, 132, 0.7)",
          "rgba(255, 206, 86, 0.7)",
          "rgba(75, 192, 192, 0.7)",
        ],
        borderColor: [
          "rgba(53, 162, 235, 1)",
          "rgba(255, 99, 132, 1)",
          "rgba(255, 206, 86, 1)",
          "rgba(75, 192, 192, 1)",
        ],
        borderWidth: 1,
      },
    ],
  }

  const options: ChartOptions<"doughnut"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          padding: 20,
          usePointStyle: true,
          pointStyle: "circle",
        },
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0) as number;
            const value = context.raw as number;
            const percentage = ((value / total) * 100).toFixed(1);
            return `${context.label}: ${value} (${percentage}%)`;
          }
        }
      }
    },
    cutout: "70%",
  }

  console.log(chartData);
  

  return (
    <Card>
      <CardHeader>
        <CardTitle>User Role Distribution</CardTitle>
        <CardDescription>Breakdown of users by role</CardDescription>
      </CardHeader>
      <CardContent className="h-[300px]">
        <Doughnut data={chartData} options={options} />
      </CardContent>
    </Card>
  )
}


import React from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

// Register chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const BOOKINGS_BUCKETS = {
  Cheap: { min: 0, max: 100 },
  Normal: { min: 100, max: 200 },
  Expensive: { min: 200, max: 10000000 },
};

const BookingsChart = ({ bookings }) => {
  const labels = Object.keys(BOOKINGS_BUCKETS);
  const dataCounts = labels.map((bucket) =>
    bookings.reduce((count, booking) => {
      const price = booking.event.price;
      const { min, max } = BOOKINGS_BUCKETS[bucket];
      return price > min && price < max ? count + 1 : count;
    }, 0)
  );

  const data = {
    labels,
    datasets: [
      {
        label: "Number of Bookings",
        data: dataCounts,
        backgroundColor: "rgba(75,192,192,0.5)",
        borderColor: "rgba(75,192,192,1)",
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { display: true, position: "top" },
      title: { display: true, text: "Bookings by Price Range" },
    },
  };

  return (
    <div style={{ textAlign: "center", maxWidth: "600px", margin: "0 auto" }}>
      <Bar data={data} options={options} />
    </div>
  );
};

export default BookingsChart;

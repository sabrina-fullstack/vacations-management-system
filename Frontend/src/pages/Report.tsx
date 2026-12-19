import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import api from "../services/api";
import { downloadLikesCsv } from "../services/downloadCsv";

interface ReportRow {
  destination: string;
  likes: number;
}

function Report() {
  const [data, setData] = useState<ReportRow[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/reports/likes")
      .then((res) => setData(res.data))
      .catch(() => setError("Could not load the report"));
  }, []);

  const handleDownload = async () => {
    try {
      await downloadLikesCsv();
    } catch {
      setError("Could not download the CSV");
    }
  };

  return (
    <div style={{ padding: "12px" }}>
      <h1>Likes report</h1>
      <button onClick={handleDownload}>Download CSV</button>
      {error && <p style={{ color: "red" }}>{error}</p>}

      <div style={{ marginTop: "24px" }}>
        <ResponsiveContainer width="100%" height={420}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="destination"
              interval={0}
              angle={-30}
              textAnchor="end"
              height={100}
            />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="likes" fill="#4a90d9" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default Report;

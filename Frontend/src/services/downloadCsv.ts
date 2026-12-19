import api from "./api";

export async function downloadLikesCsv() {
  const res = await api.get("/reports/likes/csv", { responseType: "blob" });
  const url = window.URL.createObjectURL(
    new Blob([res.data], { type: "text/csv" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "vacations-likes.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

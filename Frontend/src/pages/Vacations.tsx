import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import VacationCard from "../components/VacationCard";
import type { Vacation } from "../types";

type Filter = "all" | "liked" | "active" | "upcoming";
type Region = "all" | "europe" | "asia" | "americas" | "africa";

const regions: {
  value: Region;
  label: string;
  cover: string;
  title: string;
  subtitle: string;
}[] = [
  {
    value: "all",
    label: "All destinations",
    cover: "hero",
    title: "Your Next Adventure Starts Here",
    subtitle:
      "Handpicked destinations around the world, ready for your next getaway.",
  },
  {
    value: "europe",
    label: "Europe",
    cover: "europe",
    title: "Discover Europe",
    subtitle: "Historic cities, charming streets and unforgettable sunsets.",
  },
  {
    value: "asia",
    label: "Asia",
    cover: "asia",
    title: "Explore Asia",
    subtitle: "Ancient temples, vibrant cities and tropical islands.",
  },
  {
    value: "americas",
    label: "Americas",
    cover: "americas",
    title: "Experience the Americas",
    subtitle: "Iconic skylines, vast landscapes and endless energy.",
  },
  {
    value: "africa",
    label: "Africa",
    cover: "africa",
    title: "Wonders of Africa",
    subtitle: "Golden deserts, vibrant markets and timeless culture.",
  },
];

function Vacations() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [vacations, setVacations] = useState<Vacation[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filter, setFilter] = useState<Filter>("all");
  const [region, setRegion] = useState<Region>("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const currentRegion = regions.find((r) => r.value === region) ?? regions[0];
  const invalidRange = from !== "" && to !== "" && to < from;

  useEffect(() => {
    if (invalidRange) return;
    const params: Record<string, string | number> = { page, filter, region };
    if (from) params.from = from;
    if (to) params.to = to;

    api
      .get("/vacations", { params })
      .then((res) => {
        setVacations(res.data.vacations);
        setTotalPages(res.data.totalPages);
        setError("");
      })
      .catch(() => setError("Could not load vacations"));
  }, [page, filter, region, from, to, reloadKey, invalidRange]);

  const changeFilter = (newFilter: Filter) => {
    setFilter(newFilter);
    setPage(1);
  };

  const changeRegion = (newRegion: Region) => {
    setRegion(newRegion);
    setPage(1);
  };

  const changeFrom = (value: string) => {
    setFrom(value);
    setPage(1);
  };

  const changeTo = (value: string) => {
    setTo(value);
    setPage(1);
  };

  const clearDates = () => {
    setFrom("");
    setTo("");
    setPage(1);
  };

  const toggleLike = async (vacation: Vacation) => {
    try {
      if (vacation.isLiked) {
        await api.delete(`/vacations/${vacation.id}/like`);
      } else {
        await api.post(`/vacations/${vacation.id}/like`);
      }
      setVacations((prev) =>
        prev.map((v) =>
          v.id === vacation.id
            ? {
                ...v,
                isLiked: !v.isLiked,
                likesCount: v.likesCount + (v.isLiked ? -1 : 1),
              }
            : v,
        ),
      );
    } catch {
      setError("Could not update the like");
    }
  };

  const handleDelete = async (vacation: Vacation) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${vacation.destination}"?`,
    );
    if (!confirmed) return;

    try {
      await api.delete(`/vacations/${vacation.id}`);
      // If it was the last card of the page, go back one page
      if (vacations.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        setReloadKey((k) => k + 1);
      }
    } catch {
      setError("Could not delete the vacation");
    }
  };

  const filters: { value: Filter; label: string }[] = [
    { value: "all", label: "All" },
    { value: "liked", label: "Liked" },
    { value: "active", label: "Active" },
    { value: "upcoming", label: "Not started yet" },
  ];

  return (
    <>
      <section
        className="hero"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.35), rgba(0,0,0,0.55)), url("/covers/${currentRegion.cover}.jpg")`,
        }}
      >
        <h1>{currentRegion.title}</h1>
        <p>{currentRegion.subtitle}</p>
      </section>

      <section className="search-card">
        <h2 className="search-title">Find your perfect vacation</h2>

        <div className="date-search">
          <label className="date-field">
            From
            <input
              type="date"
              value={from}
              max={to || undefined}
              onChange={(e) => changeFrom(e.target.value)}
            />
          </label>
          <label className="date-field">
            To
            <input
              type="date"
              value={to}
              min={from || undefined}
              onChange={(e) => changeTo(e.target.value)}
            />
          </label>
          {(from || to) && (
            <button className="btn-clear" onClick={clearDates}>
              Clear dates
            </button>
          )}
        </div>
        {invalidRange && (
          <p className="date-error">
            The end date cannot be before the start date.
          </p>
        )}

        <div className="region-tabs">
          {regions.map((r) => (
            <button
              key={r.value}
              className={
                region === r.value ? "region-tab active" : "region-tab"
              }
              onClick={() => changeRegion(r.value)}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="pills">
          {filters
            .filter((f) => !(isAdmin && f.value === "liked"))
            .map((f) => (
              <button
                key={f.value}
                className={filter === f.value ? "pill active" : "pill"}
                onClick={() => changeFilter(f.value)}
              >
                {f.label}
              </button>
            ))}
        </div>
      </section>

      {isAdmin && (
        <div className="admin-bar">
          <Link to="/vacations/new">
            <button>+ Add vacation</button>
          </Link>
        </div>
      )}

      {error && <p style={{ color: "red", textAlign: "center" }}>{error}</p>}
      {vacations.length === 0 && !error && !invalidRange && (
        <p style={{ textAlign: "center" }}>No vacations found.</p>
      )}

      <div className="cards-grid">
        {vacations.map((v) => (
          <VacationCard
            key={v.id}
            vacation={v}
            isAdmin={isAdmin}
            onToggleLike={toggleLike}
            onDelete={handleDelete}
          />
        ))}
      </div>

      <div className="pagination">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
          Previous
        </button>
        <span>
          Page {page} of {Math.max(totalPages, 1)}
        </span>
        <button disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
          Next
        </button>
      </div>
    </>
  );
}

export default Vacations;

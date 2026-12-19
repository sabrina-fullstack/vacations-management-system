import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import VacationForm, {
  type VacationFormValues,
} from "../components/VacationForm";
import type { Vacation } from "../types";

function EditVacation() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vacation, setVacation] = useState<Vacation | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/vacations/${id}`)
      .then((res) => setVacation(res.data))
      .catch(() => setError("Could not load the vacation"));
  }, [id]);

  const handleSubmit = async (data: FormData) => {
    await api.put(`/vacations/${id}`, data);
    navigate("/vacations");
  };

  if (error) {
    return <p style={{ color: "red", padding: "12px" }}>{error}</p>;
  }
  if (!vacation) {
    return <p style={{ padding: "12px" }}>Loading...</p>;
  }

  const initialValues: VacationFormValues = {
    destination: vacation.destination,
    description: vacation.description,
    startDate: vacation.startDate.slice(0, 10),
    endDate: vacation.endDate.slice(0, 10),
    price: String(vacation.price),
  };

  return (
    <div style={{ padding: "12px" }}>
      <h1>Edit vacation</h1>
      <VacationForm
        isEdit={true}
        initialValues={initialValues}
        currentImage={vacation.imageFileName}
        submitLabel="Save changes"
        onSubmit={handleSubmit}
      />
      <p>
        <Link to="/vacations">Back to vacations</Link>
      </p>
    </div>
  );
}

export default EditVacation;

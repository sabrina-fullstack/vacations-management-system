import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import VacationForm from "../components/VacationForm";

function AddVacation() {
  const navigate = useNavigate();

  const handleSubmit = async (data: FormData) => {
    await api.post("/vacations", data);
    navigate("/vacations");
  };

  return (
    <div style={{ padding: "12px" }}>
      <h1>Add vacation</h1>
      <VacationForm
        isEdit={false}
        submitLabel="Add vacation"
        onSubmit={handleSubmit}
      />
      <p>
        <Link to="/vacations">Back to vacations</Link>
      </p>
    </div>
  );
}

export default AddVacation;

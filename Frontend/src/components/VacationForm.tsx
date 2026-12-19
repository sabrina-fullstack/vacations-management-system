import { useState, type FormEvent } from "react";
import axios from "axios";

export interface VacationFormValues {
  destination: string;
  description: string;
  startDate: string;
  endDate: string;
  price: string;
}

interface Props {
  initialValues?: VacationFormValues;
  currentImage?: string;
  isEdit: boolean;
  submitLabel: string;
  onSubmit: (data: FormData) => Promise<void>;
}

const emptyValues: VacationFormValues = {
  destination: "",
  description: "",
  startDate: "",
  endDate: "",
  price: "",
};

function VacationForm({
  initialValues = emptyValues,
  currentImage,
  isEdit,
  submitLabel,
  onSubmit,
}: Props) {
  const [values, setValues] = useState<VacationFormValues>(initialValues);
  const [image, setImage] = useState<File | null>(null);
  const [error, setError] = useState("");

  // Today as YYYY-MM-DD
  const today = new Date().toLocaleDateString("en-CA");

  const handleChange = (field: keyof VacationFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    const { destination, description, startDate, endDate, price } = values;

    if (
      !destination.trim() ||
      !description.trim() ||
      !startDate ||
      !endDate ||
      price === ""
    ) {
      setError("All fields are required");
      return;
    }
    if (!isEdit && !image) {
      setError("An image is required");
      return;
    }

    const priceNumber = Number(price);
    if (isNaN(priceNumber) || priceNumber < 0) {
      setError("Price cannot be negative");
      return;
    }
    if (priceNumber > 10000) {
      setError("Price cannot be more than 10,000");
      return;
    }
    if (endDate < startDate) {
      setError("End date cannot be before start date");
      return;
    }
    if (!isEdit && (startDate < today || endDate < today)) {
      setError("Dates cannot be in the past");
      return;
    }

    const formData = new FormData();
    formData.append("destination", destination);
    formData.append("description", description);
    formData.append("startDate", startDate);
    formData.append("endDate", endDate);
    formData.append("price", price);
    if (image) {
      formData.append("image", image);
    }

    try {
      await onSubmit(formData);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            "Could not save the vacation",
        );
      } else {
        setError("Could not save the vacation");
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div>
        <label>Destination </label>
        <input
          type="text"
          value={values.destination}
          onChange={(e) => handleChange("destination", e.target.value)}
        />
      </div>
      <div>
        <label>Description </label>
        <textarea
          value={values.description}
          onChange={(e) => handleChange("description", e.target.value)}
        />
      </div>
      <div>
        <label>Start date </label>
        <input
          type="date"
          value={values.startDate}
          onChange={(e) => handleChange("startDate", e.target.value)}
        />
      </div>
      <div>
        <label>End date </label>
        <input
          type="date"
          value={values.endDate}
          onChange={(e) => handleChange("endDate", e.target.value)}
        />
      </div>
      <div>
        <label>Price </label>
        <input
          type="number"
          value={values.price}
          onChange={(e) => handleChange("price", e.target.value)}
        />
      </div>
      <div>
        <label>Image </label>
        {isEdit && currentImage && (
          <div>
            <img
              src={`http://localhost:4001/images/${currentImage}`}
              alt="Current"
              style={{ width: "160px", height: "100px", objectFit: "cover" }}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>
        )}
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files?.[0] ?? null)}
        />
      </div>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <button type="submit">{submitLabel}</button>
    </form>
  );
}

export default VacationForm;

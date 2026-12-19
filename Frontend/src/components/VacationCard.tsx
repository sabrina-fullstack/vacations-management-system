import { useState } from "react";
import { Link } from "react-router-dom";
import type { Vacation } from "../types";
import { formatDate } from "../services/formatDate";

const IMAGES_URL = "http://localhost:4001/images/";

interface Props {
  vacation: Vacation;
  isAdmin: boolean;
  onToggleLike: (vacation: Vacation) => void;
  onDelete: (vacation: Vacation) => void;
}

function VacationCard({ vacation, isAdmin, onToggleLike, onDelete }: Props) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="vacation-card">
      {imageFailed ? (
        <div className="card-image-placeholder">No image</div>
      ) : (
        <img
          className="card-image"
          src={IMAGES_URL + vacation.imageFileName}
          alt={vacation.destination}
          onError={() => setImageFailed(true)}
        />
      )}

      <div className="card-body">
        <h3 className="card-title">{vacation.destination}</h3>
        <p className="card-dates">
          {formatDate(vacation.startDate)} to {formatDate(vacation.endDate)}
        </p>
        <p className="card-desc">{vacation.description}</p>
        <p className="card-price">${vacation.price.toLocaleString("en-US")}</p>

        <div className="card-actions">
          {!isAdmin && (
            <button
              className={vacation.isLiked ? "btn-like liked" : "btn-like"}
              onClick={() => onToggleLike(vacation)}
            >
              {vacation.isLiked ? "♥ Unlike" : "♡ Like"}
            </button>
          )}
          <span className="likes">
            {vacation.likesCount} {vacation.likesCount === 1 ? "like" : "likes"}
          </span>
        </div>

        {isAdmin && (
          <div className="card-actions">
            <Link to={`/vacations/${vacation.id}/edit`}>
              <button>Edit</button>
            </Link>
            <button className="btn-danger" onClick={() => onDelete(vacation)}>
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default VacationCard;

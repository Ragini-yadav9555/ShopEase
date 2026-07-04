import { FiStar } from "react-icons/fi";

/**
 * Displays filled/empty stars for a rating value
 * @param {number} rating - value between 0 and 5
 * @param {function} [onRate] - if provided, becomes interactive
 */
const StarRating = ({ rating = 0, onRate }) => {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div className="flex items-center gap-0.5" aria-label={`Rating: ${rating} out of 5`}>
      {stars.map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onRate && onRate(star)}
          disabled={!onRate}
          className={`transition-colors ${onRate ? "cursor-pointer hover:scale-110" : "cursor-default"}`}
          aria-label={onRate ? `Rate ${star} stars` : `${star} star`}
        >
          <FiStar
            size={18}
            className={
              star <= Math.round(rating)
                ? "text-yellow-400 fill-yellow-400"
                : "text-gray-300"
            }
          />
        </button>
      ))}
    </div>
  );
};

export default StarRating;

export default function StarRating({ value, onChange, readOnly = false }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= value;
        const color = filled ? "text-yellow-500" : "text-gray-300";

        if (readOnly) {
          return (
            <span key={n} className={`text-xl ${color}`} aria-hidden="true">
              ★
            </span>
          );
        }

        return (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            aria-pressed={n === value}
            className={`text-3xl leading-none ${color} hover:text-yellow-400`}
          >
            ★
          </button>
        );
      })}
    </div>
  );
}
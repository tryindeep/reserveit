// Imports a dependency used by this component.
import type { ShowtimeSeat } from "../types/types";
// Declares this component value or its supporting type.
type Props = {
  // Performs the next step in this component’s behavior.
  seats: ShowtimeSeat[];
  // Performs the next step in this component’s behavior.
  selectedSeatIds: string[];
  // Performs the next step in this component’s behavior.
  onToggle: (seatId: string) => void;
// Closes the surrounding component expression.
};
// Declares this component value or its supporting type.
export function SeatGrid({ seats, selectedSeatIds, onToggle }: Props) {
  // Declares this component value or its supporting type.
  const rows = [...new Set(seats.map((s) => s.seat.row))].sort();
  // Returns the component output to React.
  return (
    /* Describes this element and its attributes within the view. */<div className="seat-map" role="group" aria-label="Cinema seat map">
      {/* Evaluates the dynamic content for this view. */}{rows.map((row) => (
        /* Describes this element and its attributes within the view. */<div className="seat-row" key={row}>
          {/* Describes this element and its attributes within the view. */}<span className="row-label">{/* Evaluates the dynamic content for this view. */}{row}</span>
          {/* Describes this element and its attributes within the view. */}<div className="seat-row-buttons">
            {/* Evaluates the dynamic content for this view. */}{seats
              // Performs the next step in this component’s behavior.
              .filter((s) => s.seat.row === row)
              // Performs the next step in this component’s behavior.
              .sort((a, b) => a.seat.number - b.seat.number)
              // Performs the next step in this component’s behavior.
              .map((seat) => {
                // Declares this component value or its supporting type.
                const selected = selectedSeatIds.includes(seat.seatId);
                // Declares this component value or its supporting type.
                const taken = seat.status !== "AVAILABLE";
                // Returns the component output to React.
                return (
                  /* Describes this element and its attributes within the view. */<button
                    key={seat.id}
                    type="button"
                    disabled={taken}
                    onClick={() => onToggle(seat.seatId)}
                    className={`seat ${selected ? "selected" : ""} ${taken ? "taken" : ""}`}
                    title={`${row}${seat.seat.number} — ₹${seat.price.toLocaleString("en-IN")}`}
                    aria-label={`Seat ${row}${seat.seat.number}, ${seat.seat.seatType.replaceAll("_", " ")}, ₹${seat.price.toLocaleString("en-IN")}, ${taken ? "unavailable" : selected ? "selected" : "available"}`}
                    aria-pressed={selected}
                  >
                    {/* Evaluates the dynamic content for this view. */}{seat.seat.number}
                  </button>
                // Closes the surrounding component expression.
                );
              // Closes the surrounding component expression.
              })}
          </div>
        </div>
      // Closes the surrounding component expression.
      ))}
    </div>
  // Closes the surrounding component expression.
  );
// Closes the surrounding component expression.
}

import type { ShowtimeSeat } from "../types/types";
type Props = {
  seats: ShowtimeSeat[];
  selectedSeatIds: string[];
  onToggle: (seatId: string) => void;
};
export function SeatGrid({ seats, selectedSeatIds, onToggle }: Props) {
  const rows = [...new Set(seats.map((s) => s.seat.row))].sort();
  return (
    /* Describes this element and its attributes within the view. */<div className="seat-map" role="group" aria-label="Cinema seat map">
      {/* Evaluates the dynamic content for this view. */}{rows.map((row) => (
        /* Describes this element and its attributes within the view. */<div className="seat-row" key={row}>
          {/* Describes this element and its attributes within the view. */}<span className="row-label">{/* Evaluates the dynamic content for this view. */}{row}</span>
          {/* Describes this element and its attributes within the view. */}<div className="seat-row-buttons">
            {/* Evaluates the dynamic content for this view. */}{seats
              .filter((s) => s.seat.row === row)
              .sort((a, b) => a.seat.number - b.seat.number)
              .map((seat) => {
                const selected = selectedSeatIds.includes(seat.seatId);
                const taken = seat.status !== "AVAILABLE";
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
                );
              })}
          </div>
        </div>
      ))}
    </div>
  );
}

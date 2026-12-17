import { useEffect, useState } from "react";
import { FiHeart } from "react-icons/fi";

function Spinner() {
  const [slow, setSlow] = useState(false);

  // If loading takes a while, say so instead of leaving people guessing.
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className="loadingSpinnerContainer"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="loadingSpinnerOrb">
        <div className="loadingSpinner" aria-hidden="true" />
        <FiHeart aria-hidden="true" className="loadingSpinnerHeart" />
      </div>
      <p className="loadingSpinnerText">
        Just a moment
        <span className="loadingDots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </p>
      {slow && (
        <p className="loadingSpinnerHint">
          Still working on it. Thanks for your patience.
        </p>
      )}
    </div>
  );
}

export default Spinner;
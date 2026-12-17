import { useEffect, useRef, useState } from "react";
import { FiCheck, FiChevronDown } from "react-icons/fi";

export default function OptionPicker({ id, placeholder, value, onChange, options }) {
  const [isOpen, setIsOpen] = useState(false);
  const pickerRef = useRef(null);
  const triggerRef = useRef(null);
  const selected = options.find((option) => String(option.id) === String(value));

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeOnOutsideClick = (event) => {
      if (!pickerRef.current?.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [isOpen]);

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      setIsOpen(false);
      triggerRef.current?.focus();
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setIsOpen(true);
      const optionButtons = pickerRef.current?.querySelectorAll("[role='option']");
      if (optionButtons?.length) {
        const currentIndex = Array.from(optionButtons).indexOf(document.activeElement);
        const nextIndex = event.key === "ArrowDown"
          ? (currentIndex + 1) % optionButtons.length
          : (currentIndex <= 0 ? optionButtons.length - 1 : currentIndex - 1);
        optionButtons[nextIndex].focus();
      }
    }
  }

  return (
    <div ref={pickerRef} className="relative mt-2">
      <button
        id={id}
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={`${id}-options`}
        onClick={() => setIsOpen((open) => !open)}
        onKeyDown={handleKeyDown}
        className={`flex h-12 w-full items-center justify-between rounded-xl border bg-[#fffdf9] py-2 pl-3.5 pr-3 text-left text-sm font-medium outline-none transition hover:border-[#b9cbbb] focus:border-[#8678e8] focus:ring-4 focus:ring-[#8678e8]/15 ${
          isOpen ? "border-[#8678e8]" : "border-[#e4e0f0]"
        } ${selected ? "text-[#5847ba]" : "text-[#9691a2]"}`}
      >
        <span>{selected?.name || placeholder}</span>
        <FiChevronDown
          aria-hidden="true"
          className={`text-base text-[#7564d4] transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && (
        <ul
          id={`${id}-options`}
          role="listbox"
          aria-labelledby={id}
          className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-30 max-h-64 overflow-y-auto rounded-xl border border-[#e7e2f0] bg-[#fffdf9] p-1.5 shadow-[0_16px_40px_rgba(36,53,46,0.14)] ring-1 ring-[#302b48]/5"
        >
          {options.map((option) => {
            const isSelected = String(option.id) === String(value);
            return (
              <li key={option.id} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(String(option.id));
                    setIsOpen(false);
                    triggerRef.current?.focus();
                  }}
                  onKeyDown={handleKeyDown}
                  className={`flex min-h-10 w-full items-center justify-between rounded-lg px-3 text-left text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8678e8] ${
                    isSelected
                      ? "bg-[#eeeaff] font-semibold text-[#5847ba]"
                      : "text-[#615b7a] hover:bg-[#f5f1ff] hover:text-[#443591]"
                  }`}
                >
                  <span>{option.name}</span>
                  {isSelected && <FiCheck aria-hidden="true" className="text-[#7564d4]" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

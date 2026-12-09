import { useEffect, useState } from "react";

const NAMES = { "+": "add", "−": "subtract", "×": "multiply", "÷": "divide" };
const KEYS = ["C", "⌫", "÷", "7", "8", "9", "×", "4", "5", "6", "−",
              "1", "2", "3", "+", "0", ".", "="];

export default function App() {
  const [display, setDisplay] = useState("0");
  const [prev, setPrev] = useState(null);
  const [op, setOp] = useState(null);
  const [fresh, setFresh] = useState(true);

  function clear() {
    setDisplay("0");
    setPrev(null);
    setOp(null);
    setFresh(true);
  }

  async function compute() {
    try {
      const query = new URLSearchParams({ a: prev, b: display });
      const response = await fetch(`/api/${NAMES[op]}?${query}`);
      const data = await response.json();
      if (data.error) throw new Error(data.error);
      const result = String(Number(data.result.toPrecision(12)));
      setDisplay(result);
      return result;
    } catch (e) {
      clear();
      setDisplay(e.message.includes("zero") ? e.message : "Error");
      return null;
    }
  }

  async function press(key) {
    if (key === "C") return clear();

    if (/[0-9.]/.test(key)) {
      if (fresh) setDisplay(key === "." ? "0." : key);
      else if (key === "." && display.includes(".")) return;
      else setDisplay(display === "0" && key !== "." ? key : display + key);
      return setFresh(false);
    }

    if (key === "⌫") {
      if (!fresh) setDisplay(display.slice(0, -1) || "0");
      return;
    }

    if (Number.isNaN(Number(display))) return;

    if (key === "=") {
      if (!op) return;
      if ((await compute()) === null) return;
      setPrev(null);
      setOp(null);
      return setFresh(true);
    }

    let value = display;
    if (op && !fresh) value = await compute();
    if (value === null) return;
    setPrev(value);
    setOp(key);
    setFresh(true);
  }

  useEffect(() => {
    function onKey(e) {
      if (e.ctrlKey || e.metaKey) return;
      const map = { "-": "−", "*": "×", "/": "÷", Enter: "=", Backspace: "⌫", Escape: "C" };
      const key = map[e.key] || e.key;
      if (KEYS.includes(key)) {
        e.preventDefault();
        press(key);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="calculator">
      <div className="display">
        <div className="small">{op && `${prev} ${op}`}</div>
        {display}
      </div>
      <div className="keys">
        {KEYS.map((key) => (
          <button key={key} onClick={() => press(key)}
            className={key === "C" || key === "=" ? "wide" : ""}>
            {key}
          </button>
        ))}
      </div>
    </div>
  );
}
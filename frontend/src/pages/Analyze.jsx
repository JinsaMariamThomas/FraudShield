import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Analyze.css";

function Analyze() {
  const navigate = useNavigate();

  const [transaction, setTransaction] = useState({
    transaction_id: "",
    amount: "",
    location: "",
    payment_method: "Credit Card",
    device_type: "Mobile",
    is_new_device: false,
    transaction_time: "",
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setTransaction({
      ...transaction,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch(
        "http://127.0.0.1:5000/api/transactions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...transaction,
            amount: Number(transaction.amount),
          }),
        }
      );

      const text = await response.text();

      let data;

      try {
        data = JSON.parse(text);
      } catch {
        data = {
          message: text,
        };
      }

      console.log("Backend status:", response.status);
      console.log("Backend response:", data);

      if (!response.ok) {
        throw new Error(
          data.message ||
            data.error ||
            `Backend returned status ${response.status}`
        );
      }

      setResult(data);
    } catch (error) {
      console.error("Analyze error:", error);

      setResult({
        error: error.message || "Could not connect to the FraudShield backend.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="analyze-page">

      {/* HEADER */}
      <div className="analyze-header">

        <button
          className="back-button"
          onClick={() => navigate("/")}
        >
          ← Dashboard
        </button>

        <h1>
          Analyze Transaction
        </h1>

        <p>
          Enter transaction details to check for potential fraud.
        </p>

      </div>


      {/* FORM */}
      <div className="analyze-card">

        <form onSubmit={handleSubmit}>

          <div className="form-grid">

            {/* TRANSACTION ID */}
            <div className="form-group">

              <label>
                Transaction ID
              </label>

              <input
                type="text"
                name="transaction_id"
                placeholder="Example: TXN10001"
                value={transaction.transaction_id}
                onChange={handleChange}
                required
              />

            </div>


            {/* AMOUNT */}
            <div className="form-group">

              <label>
                Transaction Amount
              </label>

              <input
                type="number"
                name="amount"
                placeholder="Example: 50000"
                value={transaction.amount}
                onChange={handleChange}
                min="1"
                required
              />

            </div>


            {/* LOCATION */}
            <div className="form-group">

              <label>
                Location
              </label>

              <input
                type="text"
                name="location"
                placeholder="Example: Kochi"
                value={transaction.location}
                onChange={handleChange}
                required
              />

            </div>


            {/* PAYMENT METHOD */}
            <div className="form-group">

              <label>
                Payment Method
              </label>

              <select
                name="payment_method"
                value={transaction.payment_method}
                onChange={handleChange}
              >

                <option>Credit Card</option>
                <option>Debit Card</option>
                <option>UPI</option>
                <option>Bank Transfer</option>
                <option>Digital Wallet</option>

              </select>

            </div>


            {/* DEVICE */}
            <div className="form-group">

              <label>
                Device Type
              </label>

              <select
                name="device_type"
                value={transaction.device_type}
                onChange={handleChange}
              >

                <option>Mobile</option>
                <option>Desktop</option>
                <option>Tablet</option>

              </select>

            </div>


            {/* TIME */}
            <div className="form-group">

              <label>
                Transaction Time
              </label>

              <input
                type="time"
                name="transaction_time"
                value={transaction.transaction_time}
                onChange={handleChange}
                required
              />

            </div>

          </div>


          {/* NEW DEVICE */}
          <div className="new-device">

            <input
              type="checkbox"
              name="is_new_device"
              checked={transaction.is_new_device}
              onChange={handleChange}
            />

            <label>
              This transaction is from a new device
            </label>

          </div>


          {/* SUBMIT */}
          <button
            type="submit"
            className="analyze-submit"
            disabled={loading}
          >

            {loading
              ? "Analyzing..."
              : "🔍 Analyze Transaction"}

          </button>

        </form>

      </div>


      {/* RESULT */}
      {result && !result.error && (

        <div className="result-card">

          <h2>
            Analysis Result
          </h2>


          {/* RISK SCORE */}
          <div className="risk-score">

            <span>
              Risk Score
            </span>

            <strong>
              {result.risk_score ?? "N/A"}/100
            </strong>

          </div>


          {/* PREDICTION */}
          <div className="result-row">

            <span>
              Prediction
            </span>

            <strong>
              {result.prediction ?? "N/A"}
            </strong>

          </div>


          {/* STATUS */}
          <div className="result-row">

            <span>
              Status
            </span>

            <strong>
              {result.status ?? "N/A"}
            </strong>

          </div>


          {/* MESSAGE */}
          <p className="result-message">

            {result.prediction === "Fraud"
              ? "🚨 This transaction has been identified as potentially fraudulent."
              : result.prediction === "Suspicious"
              ? "⚠️ This transaction requires further review."
              : "✅ This transaction appears to be legitimate."}

          </p>

        </div>

      )}


      {/* ERROR */}
      {result && result.error && (

        <div className="error-card">

          ❌ {result.error}

        </div>

      )}

    </div>
  );
}

export default Analyze;
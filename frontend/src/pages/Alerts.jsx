import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Alerts.css";

function Alerts() {
  const navigate = useNavigate();

  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://127.0.0.1:5000/api/transactions")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load alerts");
        }

        return response.json();
      })
      .then((data) => {
        const fraudAlerts = data.filter(
          (transaction) =>
            transaction.prediction === "Fraud" ||
            transaction.prediction === "Suspicious" ||
            transaction.status === "Blocked" ||
            transaction.status === "Review"
        );

        setAlerts(fraudAlerts);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error loading alerts:", error);
        setLoading(false);
      });
  }, []);

  return (
    <div className="alerts-page">

      <header className="alerts-header">

        <div>

          <button
            className="back-button"
            onClick={() => navigate("/")}
          >
            ← Dashboard
          </button>

          <h1>Fraud Alerts</h1>

          <p>
            Review transactions that require attention.
          </p>

        </div>

        <button
          className="analyze-button"
          onClick={() => navigate("/analyze")}
        >
          🔍 Analyze Transaction
        </button>

      </header>


      <div className="alerts-card">

        <div className="alerts-card-header">

          <h2>
            Security Alerts
          </h2>

          <span>
            {alerts.length} alert
            {alerts.length !== 1 ? "s" : ""}
          </span>

        </div>


        {loading ? (

          <div className="empty-state">
            Loading alerts...
          </div>

        ) : alerts.length === 0 ? (

          <div className="empty-state">

            <div className="empty-icon">
              ✅
            </div>

            <h3>
              No Active Alerts
            </h3>

            <p>
              FraudShield has not detected any transactions requiring attention.
            </p>

          </div>

        ) : (

          <div className="alerts-list">

            {alerts.map((transaction) => (

              <div
                className="alert-item"
                key={transaction.id}
              >

                <div className="alert-icon">
                  {transaction.prediction === "Fraud"
                    ? "🚨"
                    : "⚠️"}
                </div>


                <div className="alert-details">

                  <div className="alert-title-row">

                    <h3>
                      {transaction.prediction === "Fraud"
                        ? "Fraudulent Transaction"
                        : "Suspicious Transaction"}
                    </h3>

                    <span
                      className={`alert-status ${
                        transaction.status === "Blocked"
                          ? "blocked"
                          : "review"
                      }`}
                    >
                      {transaction.status}
                    </span>

                  </div>


                  <p>
                    Transaction{" "}
                    <strong>
                      {transaction.transaction_id}
                    </strong>{" "}
                    has been flagged by FraudShield.
                  </p>


                  <div className="alert-info">

                    <span>
                      💰 ₹
                      {Number(
                        transaction.amount
                      ).toLocaleString("en-IN")}
                    </span>

                    <span>
                      📍 {transaction.location || "Unknown"}
                    </span>

                    <span>
                      💳 {transaction.payment_method || "-"}
                    </span>

                    <span>
                      📱 {transaction.device_type || "-"}
                    </span>

                    <span>
                      🎯 Risk Score:{" "}
                      <strong>
                        {transaction.risk_score}/100
                      </strong>
                    </span>

                  </div>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

    </div>
  );
}

export default Alerts;
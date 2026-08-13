import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Reports.css";

function Reports() {
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://127.0.0.1:5000/api/transactions")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load report data");
        }

        return response.json();
      })
      .then((data) => {
        setTransactions(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error loading reports:", error);
        setLoading(false);
      });
  }, []);

  const total = transactions.length;

  const fraud = transactions.filter(
    (transaction) => transaction.prediction === "Fraud"
  ).length;

  const suspicious = transactions.filter(
    (transaction) => transaction.prediction === "Suspicious"
  ).length;

  const safe = transactions.filter(
    (transaction) => transaction.prediction === "Legitimate"
  ).length;

  const blocked = transactions.filter(
    (transaction) => transaction.status === "Blocked"
  ).length;

  const averageRisk =
    total === 0
      ? 0
      : Math.round(
          transactions.reduce(
            (sum, transaction) =>
              sum + Number(transaction.risk_score || 0),
            0
          ) / total
        );

  return (
    <div className="reports-page">

      <header className="reports-header">

        <div>

          <button
            className="back-button"
            onClick={() => navigate("/")}
          >
            ← Dashboard
          </button>

          <h1>Reports</h1>

          <p>
            Overview of FraudShield transaction and risk activity.
          </p>

        </div>

        <button
          className="analyze-button"
          onClick={() => navigate("/analyze")}
        >
          🔍 Analyze Transaction
        </button>

      </header>


      {loading ? (

        <div className="report-card loading-card">
          Loading report...
        </div>

      ) : (

        <>
          {/* SUMMARY */}

          <section className="report-summary">

            <div className="report-stat">
              <span>Total Transactions</span>
              <strong>{total}</strong>
            </div>

            <div className="report-stat">
              <span>Fraud Detected</span>
              <strong>{fraud}</strong>
            </div>

            <div className="report-stat">
              <span>Suspicious</span>
              <strong>{suspicious}</strong>
            </div>

            <div className="report-stat">
              <span>Safe</span>
              <strong>{safe}</strong>
            </div>

            <div className="report-stat">
              <span>Blocked</span>
              <strong>{blocked}</strong>
            </div>

            <div className="report-stat">
              <span>Average Risk</span>
              <strong>{averageRisk}/100</strong>
            </div>

          </section>


          {/* RISK OVERVIEW */}

          <section className="report-card">

            <div className="report-card-header">

              <div>
                <h2>Risk Overview</h2>

                <p>
                  Current transaction security distribution.
                </p>
              </div>

            </div>


            <div className="risk-bars">

              <div className="risk-row">

                <div className="risk-label">
                  <span>Fraud</span>
                  <strong>{fraud}</strong>
                </div>

                <div className="risk-track">
                  <div
                    className="risk-fill fraud-fill"
                    style={{
                      width: total
                        ? `${(fraud / total) * 100}%`
                        : "0%",
                    }}
                  />
                </div>

              </div>


              <div className="risk-row">

                <div className="risk-label">
                  <span>Suspicious</span>
                  <strong>{suspicious}</strong>
                </div>

                <div className="risk-track">
                  <div
                    className="risk-fill suspicious-fill"
                    style={{
                      width: total
                        ? `${(suspicious / total) * 100}%`
                        : "0%",
                    }}
                  />
                </div>

              </div>


              <div className="risk-row">

                <div className="risk-label">
                  <span>Safe</span>
                  <strong>{safe}</strong>
                </div>

                <div className="risk-track">
                  <div
                    className="risk-fill safe-fill"
                    style={{
                      width: total
                        ? `${(safe / total) * 100}%`
                        : "0%",
                    }}
                  />
                </div>

              </div>

            </div>

          </section>


          {/* RECENT REPORT */}

          <section className="report-card">

            <div className="report-card-header">

              <div>
                <h2>Recent Activity</h2>

                <p>
                  Latest transactions processed by FraudShield.
                </p>
              </div>

              <button
                className="view-button"
                onClick={() => navigate("/transactions")}
              >
                View Transactions
              </button>

            </div>


            {transactions.length === 0 ? (

              <div className="empty-report">

                <div className="empty-icon">
                  📊
                </div>

                <h3>
                  No Report Data Yet
                </h3>

                <p>
                  Analyze a transaction to start generating reports.
                </p>

              </div>

            ) : (

              <div className="report-table-container">

                <table>

                  <thead>

                    <tr>
                      <th>Transaction</th>
                      <th>Amount</th>
                      <th>Risk Score</th>
                      <th>Prediction</th>
                      <th>Status</th>
                    </tr>

                  </thead>

                  <tbody>

                    {transactions
                      .slice(0, 10)
                      .map((transaction) => (

                        <tr key={transaction.id}>

                          <td>
                            <strong>
                              {transaction.transaction_id}
                            </strong>
                          </td>

                          <td>
                            ₹
                            {Number(
                              transaction.amount
                            ).toLocaleString("en-IN")}
                          </td>

                          <td>
                            {transaction.risk_score}/100
                          </td>

                          <td>
                            {transaction.prediction}
                          </td>

                          <td>
                            {transaction.status}
                          </td>

                        </tr>

                      ))}

                  </tbody>

                </table>

              </div>

            )}

          </section>
        </>

      )}

    </div>
  );
}

export default Reports;
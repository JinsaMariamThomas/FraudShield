import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Transactions.css";

function Transactions() {
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://127.0.0.1:5000/api/transactions")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load transactions");
        }

        return response.json();
      })
      .then((data) => {
        setTransactions(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error loading transactions:", error);
        setLoading(false);
      });
  }, []);

  return (
    <div className="transactions-page">

      <header className="transactions-header">

        <div>
          <button
            className="back-button"
            onClick={() => navigate("/")}
          >
            ← Dashboard
          </button>

          <h1>Transactions</h1>

          <p>
            View all transactions analyzed by FraudShield.
          </p>
        </div>

        <button
          className="analyze-button"
          onClick={() => navigate("/analyze")}
        >
          🔍 Analyze Transaction
        </button>

      </header>


      <div className="transactions-card">

        <div className="transactions-card-header">

          <h2>
            Transaction History
          </h2>

          <span>
            {transactions.length} transactions
          </span>

        </div>


        {loading ? (

          <div className="empty-state">
            Loading transactions...
          </div>

        ) : transactions.length === 0 ? (

          <div className="empty-state">

            <div className="empty-icon">
              📋
            </div>

            <h3>
              No transactions yet
            </h3>

            <p>
              Analyze your first transaction to see it here.
            </p>

            <button
              onClick={() => navigate("/analyze")}
            >
              Analyze Transaction
            </button>

          </div>

        ) : (

          <div className="table-container">

            <table>

              <thead>

                <tr>

                  <th>
                    Transaction ID
                  </th>

                  <th>
                    Amount
                  </th>

                  <th>
                    Location
                  </th>

                  <th>
                    Payment
                  </th>

                  <th>
                    Device
                  </th>

                  <th>
                    Risk Score
                  </th>

                  <th>
                    Prediction
                  </th>

                  <th>
                    Status
                  </th>

                </tr>

              </thead>


              <tbody>

                {transactions.map((transaction) => (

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
                      {transaction.location || "-"}
                    </td>

                    <td>
                      {transaction.payment_method || "-"}
                    </td>

                    <td>
                      {transaction.device_type || "-"}
                    </td>

                    <td>

                      <strong>
                        {transaction.risk_score}/100
                      </strong>

                    </td>

                    <td>

                      <span
                        className={`prediction ${
                          transaction.prediction === "Fraud"
                            ? "fraud"
                            : transaction.prediction === "Suspicious"
                            ? "suspicious"
                            : "legitimate"
                        }`}
                      >
                        {transaction.prediction}
                      </span>

                    </td>

                    <td>

                      <span
                        className={`status ${
                          transaction.status === "Blocked"
                            ? "blocked"
                            : transaction.status === "Review"
                            ? "review"
                            : "safe"
                        }`}
                      >
                        {transaction.status}
                      </span>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  );
}

export default Transactions;
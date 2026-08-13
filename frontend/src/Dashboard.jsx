import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./App.css";

function App() {
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState([]);

  // --------------------------------
  // LOAD TRANSACTIONS FROM BACKEND
  // --------------------------------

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
      })
      .catch((error) => {
        console.error("Error loading transactions:", error);
      });
  }, []);

  // --------------------------------
  // DASHBOARD STATISTICS
  // --------------------------------

  const totalTransactions = transactions.length;

  const fraudDetected = transactions.filter(
    (transaction) =>
      transaction.prediction === "Fraud"
  ).length;

  const highRisk = transactions.filter(
    (transaction) =>
      Number(transaction.risk_score) >= 70
  ).length;

  const blocked = transactions.filter(
    (transaction) =>
      transaction.status === "Blocked"
  ).length;

  return (
    <div className="app">

      {/* ==============================
          SIDEBAR
      =============================== */}

      <aside className="sidebar">

        <div className="logo">
          🛡️ FraudShield
        </div>

        <nav>

          <button
            className="nav-item active"
            onClick={() => navigate("/")}
          >
            Dashboard
          </button>

          <button
            className="nav-item"
            onClick={() => navigate("/analyze")}
          >
            Analyze Transaction
          </button>

          {/* TRANSACTIONS */}

          <button
            className="nav-item"
            onClick={() => navigate("/transactions")}
          >
            Transactions
          </button>
<button
  className="nav-item"
  onClick={() => navigate("/alerts")}
>
  Alerts
</button>

<button
  className="nav-item"
  onClick={() => navigate("/reports")}
>
  Reports
</button>

        </nav>

        <div className="sidebar-bottom">

          <p>Fraud Detection System</p>

          <small>
            Version 1.0
          </small>

        </div>

      </aside>


      {/* ==============================
          MAIN CONTENT
      =============================== */}

      <main className="main-content">


        {/* ==============================
            TOP BAR
        =============================== */}

        <header className="topbar">

          <div>

            <h1>
              Dashboard
            </h1>

            <p>
              Monitor transactions and detect suspicious activity.
            </p>

          </div>


          <div className="user">
            👤 Administrator
          </div>

        </header>


        {/* ==============================
            STATISTICS
        =============================== */}

        <section className="stats">

          <div className="stat-card">

            <span>
              Total Transactions
            </span>

            <strong>
              {totalTransactions}
            </strong>

            <small>
              All processed transactions
            </small>

          </div>


          <div className="stat-card">

            <span>
              Fraud Detected
            </span>

            <strong>
              {fraudDetected}
            </strong>

            <small>
              Potentially fraudulent
            </small>

          </div>


          <div className="stat-card">

            <span>
              High Risk
            </span>

            <strong>
              {highRisk}
            </strong>

            <small>
              Requires investigation
            </small>

          </div>


          <div className="stat-card">

            <span>
              Blocked
            </span>

            <strong>
              {blocked}
            </strong>

            <small>
              Transactions blocked
            </small>

          </div>

        </section>


        {/* ==============================
            DASHBOARD GRID
        =============================== */}

        <section className="dashboard-grid">


          {/* ==============================
              RECENT TRANSACTIONS
          =============================== */}

          <div className="panel">

            <div className="panel-header">

              <h2>
                Recent Transactions
              </h2>

              {/* VIEW ALL */}

              <button
                className="view-button"
                onClick={() => navigate("/transactions")}
              >
                View All
              </button>

            </div>


            {transactions.length === 0 ? (

              <p>
                No transactions found.
              </p>

            ) : (

              transactions
                .slice(0, 5)
                .map((transaction) => (

                  <div
                    className="transaction"
                    key={transaction.id}
                  >

                    <div>

                      <strong>
                        {transaction.transaction_id}
                      </strong>

                      <small>
                        {transaction.payment_method}
                        {" • "}
                        {transaction.location}
                      </small>

                    </div>


                    <span className="amount">

                      ₹
                      {Number(
                        transaction.amount
                      ).toLocaleString("en-IN")}

                    </span>


                    <span
                      className={`badge ${
                        transaction.status === "Safe"
                          ? "safe"
                          : transaction.status === "Pending"
                          ? "medium"
                          : "high"
                      }`}
                    >

                      {transaction.status || "Pending"}

                    </span>

                  </div>

                ))

            )}

          </div>


          {/* ==============================
              FRAUD ALERTS
          =============================== */}

          <div className="panel">

            <div className="panel-header">

              <h2>
                Fraud Alerts
              </h2>

              <span className="alert-count">
                {fraudDetected}
              </span>

            </div>


            {fraudDetected === 0 ? (

              <div className="alert">

                <div className="alert-icon">
                  ✅
                </div>

                <div>

                  <strong>
                    No Fraud Detected
                  </strong>

                  <p>
                    No fraudulent transactions have been detected.
                  </p>

                </div>

              </div>

            ) : (

              transactions
                .filter(
                  (transaction) =>
                    transaction.prediction === "Fraud"
                )
                .slice(0, 3)
                .map((transaction) => (

                  <div
                    className="alert"
                    key={transaction.id}
                  >

                    <div className="alert-icon">
                      🚨
                    </div>

                    <div>

                      <strong>
                        Fraudulent Transaction
                      </strong>

                      <p>
                        {transaction.transaction_id}
                        {" has been flagged as suspicious."}
                      </p>

                    </div>

                  </div>

                ))

            )}

          </div>

        </section>


        {/* ==============================
            QUICK ANALYZE SECTION
        =============================== */}

        <section className="quick-action">

          <div>

            <h2>
              Analyze a Transaction
            </h2>

            <p>
              Check a transaction for possible fraud and calculate its risk.
            </p>

          </div>


          <button
            className="analyze-button"
            onClick={() => navigate("/analyze")}
          >
             🔍 Analyze Transaction
          </button>

        </section>


      </main>

    </div>
  );
}

export default App;
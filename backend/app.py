from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

app = Flask(__name__)

CORS(app)


# -----------------------------
# DATABASE CONFIGURATION
# -----------------------------

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///fraudshield.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db = SQLAlchemy(app)


# -----------------------------
# FRAUD RISK CALCULATOR
# -----------------------------

def calculate_risk(data):

    risk_score = 0

    # Large transaction
    amount = float(data.get("amount", 0))

    if amount >= 50000:
        risk_score += 40

    elif amount >= 20000:
        risk_score += 25

    elif amount >= 10000:
        risk_score += 10


    # New device
    if data.get("is_new_device") is True:
        risk_score += 25


    # Late-night transaction
    transaction_time = data.get("transaction_time", "")

    try:

        hour = int(transaction_time.split(":")[0])

        if hour >= 0 and hour < 6:
            risk_score += 20

    except:

        pass


    # Unknown or unusual location
    location = str(
        data.get("location", "")
    ).lower()

    if location in [
        "unknown",
        "international",
        ""
    ]:

        risk_score += 15


    # Maximum risk score = 100
    risk_score = min(
        risk_score,
        100
    )


    # Decide result
    if risk_score >= 70:

        prediction = "Fraud"
        status = "Blocked"

    elif risk_score >= 40:

        prediction = "Suspicious"
        status = "Review"

    else:

        prediction = "Legitimate"
        status = "Safe"


    return (
        risk_score,
        prediction,
        status
    )


# -----------------------------
# TRANSACTION TABLE
# -----------------------------

class Transaction(db.Model):

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    transaction_id = db.Column(
        db.String(50),
        unique=True,
        nullable=False
    )

    amount = db.Column(
        db.Float,
        nullable=False
    )

    location = db.Column(
        db.String(100)
    )

    payment_method = db.Column(
        db.String(50)
    )

    device_type = db.Column(
        db.String(50)
    )

    is_new_device = db.Column(
        db.Boolean
    )

    transaction_time = db.Column(
        db.String(20)
    )

    risk_score = db.Column(
        db.Float
    )

    prediction = db.Column(
        db.String(50)
    )

    status = db.Column(
        db.String(50)
    )

    created_at = db.Column(
        db.DateTime,
        default=datetime.utcnow
    )


# -----------------------------
# CREATE DATABASE
# -----------------------------

with app.app_context():

    db.create_all()


# -----------------------------
# HOME
# -----------------------------

@app.route("/")
def home():

    return jsonify({
        "message": "FraudShield Backend is Running!"
    })


# -----------------------------
# TEST API
# -----------------------------

@app.route("/api/test")
def test():

    return jsonify({
        "success": True,
        "message": "FraudShield API is working!"
    })


# -----------------------------
# ADD TRANSACTION
# -----------------------------

@app.route(
    "/api/transactions",
    methods=["POST"]
)
def add_transaction():

    data = request.get_json()


    # Calculate fraud risk
    risk_score, prediction, status = calculate_risk(data)


    transaction = Transaction(

        transaction_id=data["transaction_id"],

        amount=data["amount"],

        location=data.get("location"),

        payment_method=data.get("payment_method"),

        device_type=data.get("device_type"),

        is_new_device=data.get("is_new_device"),

        transaction_time=data.get(
            "transaction_time"
        ),

        risk_score=risk_score,

        prediction=prediction,

        status=status
    )


    db.session.add(transaction)

    db.session.commit()


    return jsonify({

        "message": "Transaction saved successfully!",

        "transaction_id":
            transaction.transaction_id,

        "risk_score":
            risk_score,

        "prediction":
            prediction,

        "status":
            status

    }), 201


# -----------------------------
# GET ALL TRANSACTIONS
# -----------------------------

@app.route(
    "/api/transactions",
    methods=["GET"]
)
def get_transactions():

    transactions = Transaction.query.order_by(
        Transaction.id.desc()
    ).all()


    result = []


    for transaction in transactions:

        result.append({

            "id":
                transaction.id,

            "transaction_id":
                transaction.transaction_id,

            "amount":
                transaction.amount,

            "location":
                transaction.location,

            "payment_method":
                transaction.payment_method,

            "device_type":
                transaction.device_type,

            "is_new_device":
                transaction.is_new_device,

            "transaction_time":
                transaction.transaction_time,

            "risk_score":
                transaction.risk_score,

            "prediction":
                transaction.prediction,

            "status":
                transaction.status,

            "created_at":
                (
                    transaction.created_at.isoformat()
                    if transaction.created_at
                    else None
                )
        })


    return jsonify(result)


# -----------------------------
# RUN SERVER
# -----------------------------

if __name__ == "__main__":

    app.run(
        debug=True,
        port=5000
    )
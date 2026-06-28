from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from pymongo.server_api import ServerApi
import certifi

# ======================
# FLASK APP
# ======================

app = Flask(__name__)
CORS(app)

# ======================
# MONGODB CONNECTION
# ======================

uri = "mongodb+srv://<username>:<password>@votingsystem.pxckhiw.mongodb.net/?retryWrites=true&w=majority&appName=VotingSystem"

try:
    client = MongoClient(
        uri,
        server_api=ServerApi('1'),
        tlsCAFile=certifi.where()
    )

    client.admin.command('ping')
    print("✅ MongoDB Connected Successfully")

except Exception as e:
    print("❌ MongoDB Connection Failed:", e)

# ======================
# DATABASE
# ======================

db = client["AadhaarVotingSystem"]
elections = db["elections"]

# ======================
# HOME
# ======================

@app.route("/")
def home():
    return jsonify({
        "message": "Backend Running Successfully"
    })

# ======================
# SUBMIT ELECTION
# ======================

@app.route("/submit-election", methods=["POST"])
def submit_election():

    try:

        data = request.get_json()

        print("\n📩 DATA RECEIVED FROM FRONTEND:")
        print(data)

        if not data:
            return jsonify({
                "error": "No data received"
            }), 400

        result = elections.insert_one(data)

        print("\n✅ DATA STORED IN MONGODB")
        print("Inserted ID:", result.inserted_id)

        return jsonify({
            "message": "Election saved successfully",
            "id": str(result.inserted_id)
        })

    except Exception as e:

        print("\n❌ DATABASE ERROR:")
        print(e)

        return jsonify({
            "error": str(e)
        }), 500

# ======================
# SHOW ALL DATA
# ======================

@app.route("/show", methods=["GET"])
def show():

    try:

        data = []

        for doc in elections.find():

            doc["_id"] = str(doc["_id"])
            data.append(doc)

        return jsonify(data)

    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 500

# ======================
# DELETE ALL DATA
# ======================

@app.route("/reset", methods=["GET"])
def reset():

    result = elections.delete_many({})

    return jsonify({
        "message": "Database cleared",
        "deleted": result.deleted_count
    })

# ======================
# RUN SERVER
# ======================

if __name__ == "__main__":
    app.run(
        debug=True,
        use_reloader=False
    )

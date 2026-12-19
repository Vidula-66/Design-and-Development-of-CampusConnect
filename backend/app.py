from routes.admin import admin_bp
from routes.auth import auth_bp
from routes.alumni import alumni_bp
from routes.events import events_bp
from flask import Flask
from config import get_db_connection
from flask_cors import CORS

app = Flask(__name__)

CORS(app, resources={
    r"/api/*": {
        "origins": [
            "http://localhost:5500",
            "https://design-and-development-of-campuscon.vercel.app",
            "https://design-and-development-of-campusconnect.vercel.app",
            "https://design-and-development-of-campusconnect-frontend-3kepr8rek.vercel.app"
            "https://design-and-development-of-campusconnect-frontend-68rc5oqm0.vercel.app"
            "https://design-and-development-of-campusconnect-frontend-c2vb090wk.vercel.app"
            "https://design-and-development-of-campusconnect-frontend-nddnmffda.vercel.app"
        ]
    }
})
app.register_blueprint(admin_bp)
app.register_blueprint(alumni_bp)
app.register_blueprint(auth_bp)
app.register_blueprint(events_bp)

@app.route("/")
def home():
    return "Campus Connect Admin Backend is Running!"

@app.route("/test-db")
def test_db():
    connection = get_db_connection()
    connection.close()
    return "MySQL Connected Successfully!"

if __name__ == "__main__":
    app.run(debug=True)
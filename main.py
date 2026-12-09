from flask import Flask, jsonify, render_template, request

from src.addition import add
from src.subtraction import subtract
from src.multiplication import multiply
from src.division import divide

app = Flask(__name__)

OPERATIONS = {
    "add": add,
    "subtract": subtract,
    "multiply": multiply,
    "divide": divide,
}

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/<operation>")
def calculate(operation):
    if operation not in OPERATIONS:
        return jsonify(error="Unknown operation"), 404

    a = request.args.get("a", type=float)
    b = request.args.get("b", type=float)
    if a is None or b is None:
        return jsonify(error="a and b must be numbers"), 400

    try:
        result = OPERATIONS[operation](a, b)
    except ValueError as e:
        return jsonify(error=str(e)), 400

    return jsonify(result=result)

if __name__ == "__main__":
    app.run(debug=True)
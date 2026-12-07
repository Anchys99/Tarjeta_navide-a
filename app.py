from flask import Flask, jsonify, render_template

app = Flask(__name__)

FRASES = [
    "Que esta Navidad llene tu casa de luz, paz y mucho amor.",
    "Gracias por ser mi hogar en cada diciembre. Te quiero mucho.",
    "Que cada luz del árbol te recuerde lo importante que eres para mí.",
    "Feliz Navidad. Que el próximo año nos encuentre juntos y felices.",
    "Un abrazo grande y un deseo: que todos tus sueños se enciendan.",
    "Contigo cualquier mesa es Nochebuena. ¡Feliz Navidad!",
]


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/frases")
def frases():
    """Ideas de frases para quien no sabe qué escribir."""
    return jsonify(FRASES)


@app.route("/salud")
def salud():
    return "ok"


if __name__ == "__main__":
    app.run(debug=True)

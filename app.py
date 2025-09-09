from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/forms/investor")
def form_investor():
    return render_template("form_investor.html")


@app.route("/forms/project")
def form_proj():
    return render_template("form_project.html")


@app.route("/forms/projects_list")
def projects_list():
    return render_template("projects_list.html")


if __name__ == "__main__":
    app.run(debug=True, use_reloader=False)

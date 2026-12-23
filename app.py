# TP8 : Gestion Persons complète en SPA (page + service Web REST)
from flask import Flask, request, render_template
from flask import jsonify
from flask import make_response
from flaskext.mysql import MySQL

app = Flask(__name__)

# Connexion à la base (mêmes paramètres que le TP7)
app.config['MYSQL_DATABASE_HOST'] = 'localhost'
app.config['MYSQL_DATABASE_PORT'] = 3306
app.config['MYSQL_DATABASE_USER'] = 'root'
app.config['MYSQL_DATABASE_PASSWORD'] = 'coucou2005'
app.config['MYSQL_DATABASE_DB'] = 'db_persons'

# Création du connecteur MySQL
mysql = MySQL()
mysql.init_app(app)


# Page unique de l'application
@app.route('/')
def index():
    return render_template('index.html')


# Endpoint de CONSULTATION : retourne toutes les personnes
@app.route('/api/persons', methods=["GET"])
def selectPersons():
    # Connexion à la BD
    conn = mysql.connect()
    cursor =conn.cursor()

    # Requête SQL SELECT
    cursor.execute("SELECT id, nom, prenom, points from PERSON")

    # Préparer le fichier JSON
    data = cursor.fetchall()
    row_headers=[x[0] for x in cursor.description]

    cursor.close()

    json_data=[]
    for result in data:
        json_data.append(dict(zip(row_headers,result)))

    # Envoi des données sous format JSON
    # from flask import jsonify
    # from flask import make_response
    return make_response(jsonify(json_data), 200)


# Endpoint d'INSERTION : ajoute une personne et retourne son id
@app.route('/api/persons', methods=["POST"])
def insertPerson():
    # Récupération des données du formulaire
    nom    = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

    # Connexion à la BD
    conn = mysql.connect()
    cursor =conn.cursor()

    # Récupérer le max ID
    cursor.execute("SELECT max(id) from PERSON")
    max_ID = cursor.fetchall()[0][0]
    new_ID = str(max_ID + 1)

    # Requpete SQL INSERT
    req = "INSERT INTO person VALUES("+new_ID+', "'+nom+'", "'+prenom+'",'+points+')'

    cursor.execute(req)
    # On confirme notre requete
    conn.commit()
    cursor.close()

    # Je peux retourner le ID de la personne créée
    json_data=[{'id':int(new_ID)}]

    return make_response(jsonify(json_data), 201)


# Endpoint de MISE A JOUR : modifie la personne dont l'id est dans l'URL
@app.route('/api/persons/<string:id>', methods=["PUT"])
def updatePerson(id):
    # Récupération des données du formulaire
    nom    = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

    # Connexion à la BD
    conn = mysql.connect()
    cursor =conn.cursor()

    # Requete SQL UPDAT
    cursor.execute("UPDATE person set "
                   ' nom="'+nom+'"'
                   ', prenom="'+prenom+'"'
                   ', points='+points+
                   ' where id='+id)
    # On confirme notre requete
    conn.commit()
    cursor.close()

    return make_response("Record updated", 200)


# Endpoint de SUPPRESSION : supprime la personne dont l'id est dans l'URL
@app.route('/api/persons/<string:id>', methods=["DELETE"])
def deletePerson(id):
    # Connexion à la BD
    conn = mysql.connect()
    cursor =conn.cursor()

    # Requete SQL DELETE
    cursor.execute("DELETE FROM person where id="+id)
    conn.commit()
    cursor.close()

    return make_response("Record deleted", 204)


# Lancement du serveur sur le port 5000
if __name__ == '__main__':
    app.run(host="127.0.0.1", port=5000, debug=True)

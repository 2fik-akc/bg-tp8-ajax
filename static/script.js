// Variables globales
let persons = [];       // les personnes affichées dans le tableau
let lignes = 0;         // nombre de lignes du tableau
let total_points = 0;   // somme des points

// Appel de init()
init();

function init(){
    getPersons();
}

// Bouton Actualiser
function actualiser(){
    // getPersons va récupérer les données du Serveur
    getPersons();
}

function getPersons(){
    // Requête AJAX get Persons
    httpRequest = new XMLHttpRequest();
    httpRequest.open('GET', '/api/persons');
    httpRequest.onreadystatechange = doAfficherPersons;
    httpRequest.send();
}

function doAfficherPersons() {
    // Récupérer l'élément tableau
    const table = document.getElementsByTagName("table")[0];
    // Récupérer les lignes (sans l'entête)
    rows = table.getElementsByClassName("row");
    for(row of rows){
        row.remove(); // Supprimer les lignes
    }

    // réinitialiser les compteurs
    lignes = 0;
    total_points = 0;

    // Ce que je fait quand la réponse arrive
    // Etape 1: Je vérifie que ma requête est satisfaite entièrement
    if (httpRequest.readyState === XMLHttpRequest.DONE) {

        // Etape 2: Traiter la réponse
        if (httpRequest.status === 200) {

            // Réponse bien reçu
            // Etape 3: Extraire le contenu de la réponse (JSON)
            reponse = httpRequest.responseText;

            // Etape 4: Parser JSON en Tableau JS
            persons = JSON.parse(reponse)

            // Etape 5: Parcourir le tableau et mettre à jour le DOM
            for(person of persons){
                // Comme dans TP3, do Insert va insérer dans le tableau HTML
                doInsert(person.id, person.nom, person.prenom, person.points);
            }
        } else {
            // Données non reçues
            alert('Petit soucis');
        }
    }
}

// Ajoute une personne au tableau et met à jour les compteurs
function doInsert(id, nom, prenom, points){
    lignes++;

    //num = lignes;

    total_points = total_points + points;

    doInsertRowTable(id, nom, prenom, points);
    update_summary();
}

// Dessine une ligne dans le tableau HTML
function doInsertRowTable(num, nom, prenom, points){
    const table = document.getElementsByTagName("table")[0];

    // Créer la ligne et ses colonnes
    row = document.createElement("tr");
    row.setAttribute("class", "row");

    col1 = document.createElement("td");
    col2 = document.createElement("td");
    col3 = document.createElement("td");
    col4 = document.createElement("td");
    col5 = document.createElement("td");
    col6 = document.createElement("td");

    // Remplir les colonnes
    col1.innerText = num;
    col2.innerText = nom;
    col3.innerText = prenom;
    col4.innerText = points;

    // Créer la case à cocher
    chkbox = document.createElement("input");
    chkbox.setAttribute("type", "checkbox");
    col5.append(chkbox);

    // Créer le bouton Edit
    var btnEdit = document.createElement("button");
    btnEdit.innerText = "Edit"; // Remplir son texte
    btnEdit.onclick = function() { // Lui associer un événement onclick
        editRow(btnEdit); // Appeller une fonction editRow(btnEdit)
                          // On lui passera le bouton lui même en paramètre
                          // afin que l'on puisse remonter au parent (parentNode)
                          // et lire les autres colonnes
    };
    col6.append(btnEdit);

    // Associer les classes CSS
    col1.setAttribute("class", "col_number");
    col2.setAttribute("class", "col_text");
    col3.setAttribute("class", "col_text");
    col4.setAttribute("class", "col_number");
    col5.setAttribute("class", "col_chkbox");
    col6.setAttribute("class", "col_edit");

    // Insérer les colonnes dans la ligne, puis la ligne dans le tableau
    row.append(col1);
    row.append(col2);
    row.append(col3);
    row.append(col4);
    row.append(col5);
    row.append(col6);
    table.append(row);
}

// Met à jour le résumé (nombre de lignes et total des points)
function update_summary(){
    document.getElementById("p1").innerText = lignes + " ligne(s)";
    document.getElementById("p3").innerText = "Total point(s)= " + total_points;
}

// Bouton Ajouter : envoie les données au serveur, puis insère la ligne
function doNewData(){
    elt_nom = document.getElementById("form_nom");
    elt_prenom = document.getElementById("form_prenom");
    elt_points = document.getElementById("form_points");

    nom = elt_nom.value;
    prenom = elt_prenom.value;
    points = parseInt(elt_points.value);

    if(nom=="" || prenom=="" || Number.isNaN(points))
        alert("Formulaire incomplet !");
    else{

        httpRequest = new XMLHttpRequest();
        httpRequest.open("POST", "api/persons");
        // Préciser le type de contenu à envoyer: ici, c'est un formulaire
        // Remarque: on aurait pu envoyer les données sous forme de JSON (application/json),
        //           et les parser dans le serveur
        httpRequest.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

        httpRequest.onreadystatechange = function () {
            if (httpRequest.readyState === 4 && httpRequest.status === 201) {
                resp = JSON.parse(httpRequest.response);
                // Voyez ici l'utilité de retourner l'id de la ligne créée
                // Ca nous permet ici de la récupérer, et l'insérer avec les autres données
                id = resp[0]["id"];
                doInsert(id, nom, prenom, points);
                persons.push({id, nom, prenom, points});
            }
        };

        var data = "valNom="+nom
                  +"&valPrenom="+prenom
                  +"&valPoints="+points;

        httpRequest.send(data);

        elt_nom.value = "";
        elt_prenom.value = "";
        elt_points.value = "";
    }
}

// Bouton Console Tableau : affiche le tableau persons dans la console
function consoleTableau(){
    console.log(persons);
}

// Bouton Supprimer : supprime les lignes cochées (tableau HTML + BD)
function deleteRow(){
    if (confirm('Voulez-vous vraiment supprimer les lignes ?')) {
        table = document.getElementsByTagName("table")[0];
        rows = table.getElementsByClassName("row");
        let i=0;
        while(i<rows.length){
            // La case à cocher est dans la 5ème colonne (childNodes[4]).
            // Avant l'ajout de la colonne Edit, c'était lastChild.
            if(rows[i].childNodes[4].firstChild.checked){
                total_points = total_points - parseInt(rows[i].childNodes[3].innerText);

                // Récupérer la valeur de la première colonne (id)
                id = parseInt(rows[i].firstChild.innerText);
                deletePerson(id); // On mettra la logique AJAX dans deletePerson(id)

                rows[i].remove();
                persons.splice(i,1);
                i--;
                lignes--;
            }
            i++;
        }
        alert("Ligne(s) supprimée(s) avec succès !");
        update_summary();
    }
}

// Supprime une personne de la base de données
function deletePerson(id){
    // Requête AJAX get Persons
    httpRequest = new XMLHttpRequest();
    httpRequest.open('DELETE', '/api/persons/'+id);
    httpRequest.send();
}

// Bouton Edit d'une ligne : affiche le formulaire d'édition rempli
function editRow(btnEdit){

    // Afficher le formulaire d'édition
    document.getElementById("form_edit_container").hidden=false;
    // Masquer le formulaire d'ajout
    document.getElementById("form_container").hidden=true;

    // Récupérer la ligne tr, en navigant dans les parent de btnEdit
    tr = btnEdit.parentNode.parentNode;

    // Récupérer les valeurs des colonnes en navigant dans les childNodes
    td_id     =  tr.childNodes[0];
    td_nom    =  tr.childNodes[1];
    td_prenom =  tr.childNodes[2];
    td_points =  tr.childNodes[3];

    // Récupérer les champs du formulaire d'édition
    elt_id     = document.getElementById("form_edit_id");
    elt_nom    = document.getElementById("form_edit_nom");
    elt_prenom = document.getElementById("form_edit_prenom");
    elt_points = document.getElementById("form_edit_points");

    // Remplir le formulaire d'édition avec les valeurs des colonnes à éditer
    elt_id.value     = td_id.innerText
    elt_nom.value    = td_nom.innerText
    elt_prenom.value = td_prenom.innerText
    elt_points.value = td_points.innerText

}

// Bouton Annuler : masque le formulaire d'édition, réaffiche celui d'ajout
function annulerEdit(){
    document.getElementById("form_edit_container").hidden=true;
    document.getElementById("form_container").hidden=false;
}

// Bouton Edit du formulaire : envoie les nouvelles valeurs au serveur
function doEditData(){
    // Récupérer les champs du formulaire d'édition
    elt_id     = document.getElementById("form_edit_id");
    elt_nom    = document.getElementById("form_edit_nom");
    elt_prenom = document.getElementById("form_edit_prenom");
    elt_points = document.getElementById("form_edit_points");

    // Récupérer leur valeur
    id     = elt_id.value;
    nom    = elt_nom.value;
    prenom = elt_prenom.value;
    points = parseInt(elt_points.value);

    if(nom=="" || prenom=="" || Number.isNaN(points))
        alert("Formulaire incomplet !");
    else{
        // Si les champs sont bien remplis
        // Envoyer la requête PUT avec les valeurs récupérées (suivant AJAX)
        httpRequest = new XMLHttpRequest();
        httpRequest.open("PUT", "api/persons/"+id);
        httpRequest.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

        // Une fois la requête exécutée, j'appelle la fonction actualiser (pour recharger les données)
        httpRequest.onreadystatechange = actualiser;

        var data = "valNom="+nom
                  +"&valPrenom="+prenom
                  +"&valPoints="+points;

        httpRequest.send(data);

        elt_nom.value = "";
        elt_prenom.value = "";
        elt_points.value = "";

        // Je masque à nouveau le formulaire d'édition
        document.getElementById("form_edit_container").hidden=true;
        document.getElementById("form_container").hidden=false;
    }
}

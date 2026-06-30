TP - Réservation distribuée

identity-service (port 3001) : les utilisateurs
inventory-service (port 3002) : les events et les places disponibles
payment-service (port 3003) : simule un paiement
booking-service (port 3004) : c'est lui qui fait tout le travail, il appelle
les 3 autres services pour créer une réservation complète

Le booking-service est le seul à parler aux autres. Le client ne parle qu'à lui.

Comment ça marche

Quand on appelle POST /bookings, le booking-service fait dans l'ordre :

il demande à identity-service si l'utilisateur existe
il demande à inventory-service de réserver une place
il demande à payment-service de payer
si le paiement passe, il confirme la place définitivement
si le paiement échoue, il annule la réservation et remet la place disponible


L'idée c'est que si une étape rate, on annule ce qui a été fait avant pour ne pas
laisser le système dans un état bizarre (genre une place bloquée pour rien).

Comment lancer le projet

Il faut ouvrir 4 terminaux, un par service.

Terminal 1 :

bashcd identity-service
npm install
npm start

Terminal 2 :

bashcd inventory-service
npm install
npm start

Terminal 3 :

bashcd payment-service
npm install
npm start

Terminal 4 :

bashcd booking-service
npm install
npm start

autre option : docker compose up --build
# Mínim 2 de DSA · Servei de preguntes freqüents

La ruta `GET /dsaApp/faqs` retorna les cinc preguntes que es mostren a l’app d’EETAC Escape. Les dades d’exemple estan definides a [FAQService](src/main/java/edu/upc/dsa/services/FAQService.java). Per consultar-les no cal iniciar sessió ni tenir MariaDB en marxa.

## Com provar-ho

1. Executa `mvn compile exec:java` des de la carpeta on hi ha el `pom.xml`.
2. Obre [la llista de preguntes](http://localhost:8080/dsaApp/faqs) al navegador o prova el GET des de [Swagger](http://localhost:8080/swagger/index.html).
3. Cada cop que l’app o el navegador demana la llista, a la terminal apareix `FAQService - GET /faqs`. Prem Retorn quan vulguis aturar el servidor.

## Resultat

El servidor respon amb `200 OK` i un array JSON. Cada pregunta té els camps `date`, `question`, `answer` i `sender`. A [docs/faqs.json](docs/faqs.json) hi ha la resposta que ha retornat el servidor durant la prova.

La prova `mvn "-Dtest=FAQServiceTest" test` ha passat i la consulta també funciona des de l’app. No queda res pendent del GET que demana l’enunciat.

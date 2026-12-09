package edu.upc.dsa.services;

import edu.upc.dsa.manager.GameManager;
import edu.upc.dsa.manager.GameManagerImpl;
import edu.upc.dsa.models.User;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import io.swagger.annotations.ApiResponse;
import io.swagger.annotations.ApiResponses;

import javax.ws.rs.Consumes;
import javax.ws.rs.GET;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import javax.ws.rs.PathParam;
import javax.ws.rs.Produces;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;

@Api(value = "/users", description = "Endpoint per a usuaris i inventari")
@Path("/users")
@Produces(MediaType.APPLICATION_JSON)
public class UserService {
    private static final String EMAIL_PATTERN = "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$";

    private GameManager gm;

    public UserService() {
        this.gm = GameManagerImpl.getInstance();
    }

    @POST
    @Consumes(MediaType.APPLICATION_JSON)
    @ApiOperation(value = "Registrar un usuari", notes = "Crea un usuari nou")
    @ApiResponses({
            @ApiResponse(code = 201, message = "Usuari creat"),
            @ApiResponse(code = 400, message = "Dades incorrectes"),
            @ApiResponse(code = 409, message = "El nom d'usuari o el correu ja existeixen")
    })
    public Response addUser(User user) {
        if (user == null || user.getUsername() == null || user.getUsername().equals("")
                || user.getPassword() == null || user.getPassword().equals("")) {
            return Response.status(400).entity("{\"error\":\"Dades incorrectes\"}").build();
        }
        String email = user.getEmail() == null ? null : user.getEmail().trim().toLowerCase();
        if (email == null || !email.matches(EMAIL_PATTERN)) {
            return Response.status(400).entity("{\"error\":\"Email invalid\"}").build();
        }
        if (this.gm.getUserByUsername(user.getUsername()) != null) {
            return Response.status(409).entity("{\"error\":\"Nom d'usuari repetit\"}").build();
        }
        if (this.gm.getUserByEmail(email) != null) {
            return Response.status(409).entity("{\"error\":\"Email repetit\"}").build();
        }
        user.setEmail(email);
        User created = this.gm.addUser(user.getUsername(), user.getPassword(), email);
        return Response.status(201).entity(created).build();
    }

    @GET
    @Path("/{id}")
    @ApiOperation(value = "Obtenir un usuari", notes = "Cerca un usuari pel seu id")
    @ApiResponses({
            @ApiResponse(code = 200, message = "Usuari trobat"),
            @ApiResponse(code = 404, message = "Usuari no trobat")
    })
    public Response getUser(@PathParam("id") String id) {
        User user = this.gm.getUser(id);
        if (user == null) {
            return Response.status(404).entity("{\"error\":\"Usuari no trobat\"}").build();
        }
        return Response.ok(user).build();
    }


    @POST
    @Path("/{id}/hints/{hintId}")
    @ApiOperation(value = "Consumir una pista", notes = "Descompta els ECTS de la pista a l'usuari")
    @ApiResponses({
            @ApiResponse(code = 200, message = "Pista consumida"),
            @ApiResponse(code = 402, message = "ECTS insuficients"),
            @ApiResponse(code = 404, message = "Usuari o pista no trobada")
    })
    public Response useHint(@PathParam("id") String id, @PathParam("hintId") String hintId) {
        edu.upc.dsa.models.Hint hint = null;
        for (edu.upc.dsa.models.Level level : this.gm.getLevels()) {
            for (edu.upc.dsa.models.Hint h : this.gm.getHintsByLevel(level.getId())) {
                if (hintId.equals(h.getId())) {
                    hint = h;
                }
            }
        }
        if (this.gm.getUser(id) == null || hint == null) {
            return Response.status(404).entity("{\"error\":\"Usuari o pista no trobada\"}").build();
        }
        User user = this.gm.useHint(id, hintId);
        if (user == null) {
            return Response.status(402).entity("{\"error\":\"ECTS insuficients\"}").build();
        }
        return Response.ok(hint).build();
    }

}

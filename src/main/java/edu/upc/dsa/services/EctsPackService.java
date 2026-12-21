package edu.upc.dsa.services;

import edu.upc.dsa.models.EctsPack;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;

import javax.ws.rs.GET;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;

@Api(value = "/ects/packs", description = "Paquets d'ECTS de la compra simulada")
@Path("/ects/packs")
@Produces(MediaType.APPLICATION_JSON)
public class EctsPackService {
    @GET
    @ApiOperation(value = "Llistar els paquets d'ECTS", notes = "Preus en cèntims d'euro (simulats)")
    public Response getPacks() {
        return Response.ok(EctsPack.all()).build();
    }
}

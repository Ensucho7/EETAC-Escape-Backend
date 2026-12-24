package edu.upc.dsa.services;

import edu.upc.dsa.models.Foro;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import io.swagger.annotations.ApiResponse;

import javax.ws.rs.GET;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.core.GenericEntity;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;
import java.util.ArrayList;
import java.util.List;

@Api(value = "/forum", description = "Endpoint del foro")
@Path("/forum")
@Produces(MediaType.APPLICATION_JSON)
public class ForoService {

    public ForoService() {
    }

    @GET
    @ApiOperation(value = "Llista de missatges del foro", notes = "Retorna els missatges de la comunitat")
    @ApiResponse(code = 200, message = "Llista de missatges")
    public Response getForum() {
        List<Foro> llista = new ArrayList<Foro>();
        llista.add(new Foro("El nivel MV es pitjor que l'assignatura", "Blai", "11/12/2026"));
        llista.add(new Foro("Tindries que haver estudiat noi", "Enzo", "17/12/2026"));
        llista.add(new Foro("ja ja", "Blai", "17/12/2026"));
        llista.add(new Foro("Jo encara estic atrapat al nivell 2", "Max", "17/12/2026"));
        llista.add(new Foro("Normal, no has comprat cap pista", "Tim", "17/12/2026"));
        llista.add(new Foro("Demà minim2, molta sort a tots", "Aniol", "17/12/2026"));
        llista.add(new Foro("Sort!", "Francesc", "17/12/2026"));
        GenericEntity<List<Foro>> entity = new GenericEntity<List<Foro>>(llista) {
        };
        return Response.ok(entity).build();
    }
}

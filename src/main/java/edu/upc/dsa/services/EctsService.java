package edu.upc.dsa.services;

import edu.upc.dsa.manager.GameManager;
import edu.upc.dsa.manager.GameManagerImpl;
import edu.upc.dsa.models.EctsPack;
import edu.upc.dsa.models.User;
import edu.upc.dsa.services.dto.EctsPurchaseRequest;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import io.swagger.annotations.ApiResponse;
import io.swagger.annotations.ApiResponses;

import javax.ws.rs.Consumes;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import javax.ws.rs.PathParam;
import javax.ws.rs.Produces;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

/** Compra d'ECTS amb euros SIMULADA: no hi ha cap passarel·la de pagament ni es cobra res. */
@Api(value = "/users/{id}/ects", description = "Compra simulada de paquets d'ECTS")
@Path("/users/{id}/ects")
@Produces(MediaType.APPLICATION_JSON)
public class EctsService {
    private GameManager gm;

    public EctsService() {
        this.gm = GameManagerImpl.getInstance();
    }

    @POST
    @Consumes(MediaType.APPLICATION_JSON)
    @ApiOperation(value = "Comprar un paquet d'ECTS (simulat)", notes = "Suma els ECTS del paquet a l'usuari. No es fa cap cobrament real.")
    @ApiResponses({
            @ApiResponse(code = 200, message = "Compra simulada feta"),
            @ApiResponse(code = 404, message = "Usuari o paquet no trobat")
    })
    public Response buyPack(@PathParam("id") String id, EctsPurchaseRequest request) {
        EctsPack pack = request == null ? null : EctsPack.find(request.getPackId());
        if (pack == null) {
            return Response.status(404).entity("{\"error\":\"Paquet no trobat\"}").build();
        }
        User user = this.gm.addEcts(id, pack.total());
        if (user == null) {
            return Response.status(404).entity("{\"error\":\"Usuari no trobat\"}").build();
        }
        Map<String, Object> receipt = new LinkedHashMap<String, Object>();
        receipt.put("rebut", "SIM-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        receipt.put("simulat", true);
        receipt.put("paquet", pack);
        receipt.put("ectsAfegits", pack.total());
        receipt.put("user", user);
        return Response.ok(receipt).build();
    }
}

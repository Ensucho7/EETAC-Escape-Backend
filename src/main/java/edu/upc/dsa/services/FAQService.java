package edu.upc.dsa.services;

import edu.upc.dsa.models.FAQ;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import io.swagger.annotations.ApiResponse;
import org.apache.log4j.Logger;

import javax.ws.rs.GET;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.core.GenericEntity;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;
import java.util.Arrays;
import java.util.List;

@Api(value = "/faqs", description = "Preguntes freqüents d'EETAC Escape")
@Path("/faqs")
@Produces(MediaType.APPLICATION_JSON)
public class FAQService {
    private static final Logger logger = Logger.getLogger(FAQService.class);
    private static final List<FAQ> faqs = Arrays.asList(
            new FAQ("2026-12-10", "Per a què serveixen els ECTS?",
                    "Pots gastar-los a la botiga per comprar objectes o demanar pistes durant la partida.", "Laia"),
            new FAQ("2026-12-11", "Què passa si compro dos cafès?",
                    "Cada cafè costa 5 ECTS. Per 10 ECTS tindràs dues unitats a la mateixa entrada de l'inventari.", "Marc"),
            new FAQ("2026-12-12", "Puc recuperar els ECTS d'una compra?",
                    "Sí. Quan tornes un objecte de l'inventari, recuperes el preu d'una unitat.", "Júlia"),
            new FAQ("2026-12-13", "Com desbloquejo el nivell 6?",
                    "Necessites un fragment de cada assignatura (MV, CESA, INFO, ERM i ER). En entrar al nivell, es consumeixen els cinc fragments.", "Nil"),
            new FAQ("2026-12-14", "Per què la meva partida no surt al rànquing?",
                    "Només hi apareixen les partides completades, ordenades de més a menys puntuació.", "Aina")
    );

    @GET
    @ApiOperation(value = "Llista de preguntes freqüents", response = FAQ.class, responseContainer = "List")
    @ApiResponse(code = 200, message = "Preguntes freqüents obtingudes")
    public Response getFAQs() {
        logger.info("GET /faqs");
        GenericEntity<List<FAQ>> entity = new GenericEntity<List<FAQ>>(faqs) {
        };
        return Response.ok(entity).build();
    }
}

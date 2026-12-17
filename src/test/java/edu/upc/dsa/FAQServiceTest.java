package edu.upc.dsa;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import edu.upc.dsa.services.FAQService;
import org.junit.Test;

import javax.ws.rs.core.Response;

import static org.junit.Assert.*;

public class FAQServiceTest {
    @Test
    public void testGetFAQs() {
        Response response = new FAQService().getFAQs();
        assertEquals(200, response.getStatus());

        JsonNode faqs = new ObjectMapper().valueToTree(response.getEntity());
        assertTrue(faqs.isArray());
        assertTrue(faqs.size() > 0);
        for (JsonNode faq : faqs) {
            assertEquals(4, faq.size());
            for (String field : new String[]{"date", "question", "answer", "sender"}) {
                assertTrue(field, faq.path(field).isTextual());
                assertFalse(field, faq.get(field).asText().trim().isEmpty());
            }
            assertTrue(faq.get("date").asText().matches("[0-9]{4}-[0-9]{2}-[0-9]{2}"));
        }
    }
}

package edu.upc.dsa;

import edu.upc.dsa.db.DBUtils;
import edu.upc.dsa.db.orm.FactorySession;
import edu.upc.dsa.db.orm.Session;
import edu.upc.dsa.manager.GameManager;
import edu.upc.dsa.manager.GameManagerImpl;
import edu.upc.dsa.models.GameSession;
import edu.upc.dsa.models.InventoryItem;
import edu.upc.dsa.models.Item;
import edu.upc.dsa.models.Level;
import edu.upc.dsa.models.User;
import org.junit.After;
import org.junit.Assume;
import org.junit.Before;
import org.junit.Test;

import java.sql.Connection;
import java.util.ArrayList;
import java.util.List;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

public class GameManagerTest {
    private GameManager gm;
    private User user;
    private List<String> extraUsers = new ArrayList<String>();

    @Before
    public void setUp() {
        try {
            Connection c = DBUtils.getConnection();
            c.close();
        } catch (Exception e) {
            Assume.assumeNoException("MariaDB no disponible", e);
        }
        this.gm = GameManagerImpl.getInstance();
        this.user = new User("test_" + System.nanoTime(), "1234", "test@eetac.upc.edu", 100);
        try (Session session = FactorySession.openSession()) {
            session.save(this.user);
        }
    }

    @After
    public void tearDown() {
        if (this.user == null) {
            return;
        }
        try (Session session = FactorySession.openSession()) {
            session.delete(this.user);
            for (String username : this.extraUsers) {
                User u = this.gm.getUserByUsername(username);
                if (u != null) {
                    session.delete(u);
                }
            }
        }
    }

    private int ects() {
        return this.gm.getUser(this.user.getId()).getEcts();
    }

    @Test
    public void testRegisterUserAndDuplicate() {
        String username = "prova_" + System.nanoTime();
        this.extraUsers.add(username);
        User created = this.gm.addUser(username, "1234", "prova@eetac.upc.edu");
        assertNotNull(created);
        assertEquals(username, created.getUsername());
        assertEquals(1, created.getNivellActual());
        assertNotNull(this.gm.getUser(created.getId()));
        assertNull(this.gm.addUser(username, "1234", "prova@eetac.upc.edu"));
        assertNull(this.gm.addUser("prova_email_" + System.nanoTime(), "1234", "prova@eetac.upc.edu"));
    }

    @Test
    public void testFindUserByEmail() {
        User found = this.gm.getUserByEmail(this.user.getEmail());
        assertNotNull(found);
        assertEquals(this.user.getId(), found.getId());
        assertNull(this.gm.getUserByEmail("noexisteix@eetac.upc.edu"));
    }

    @Test
    public void testLoginValidAndInvalid() {
        assertEquals(this.user.getId(), this.gm.login(this.user.getUsername(), "1234").getId());
        assertNull(this.gm.login(this.user.getUsername(), "0000"));
        assertNull(this.gm.login("noexisteix_" + System.nanoTime(), "1234"));
    }

    @Test
    public void testBuyItemIntoInventory() {
        InventoryItem item = this.gm.addInventoryItem(this.user.getId(), "CAFE", 2);
        assertNotNull(item);
        assertEquals(this.user.getId(), item.getUserId());
        assertEquals("CAFE", item.getItemId());
        assertEquals(2, item.getQuantitat());
        assertEquals(90, ects());

        this.gm.addInventoryItem(this.user.getId(), "CAFE", 1);
        List<InventoryItem> inventory = this.gm.getInventory(this.user.getId());
        assertEquals(1, inventory.size());
        assertEquals(3, inventory.get(0).getQuantitat());
        assertEquals(85, ects());
    }

    @Test
    public void testAddEctsFromSimulatedPurchase() {
        edu.upc.dsa.models.EctsPack pack = edu.upc.dsa.models.EctsPack.find("CARPETA");
        assertNotNull(pack);
        User updated = this.gm.addEcts(this.user.getId(), pack.total());
        assertNotNull(updated);
        assertEquals(100 + 340, updated.getEcts());
        assertEquals(440, ects());
        assertNull(this.gm.addEcts(this.user.getId(), 0));
        assertNull(this.gm.addEcts("noexisteix", 50));
        assertNull(edu.upc.dsa.models.EctsPack.find("FALS"));
    }

    @Test
    public void testBuyWithoutEnoughEcts() {
        assertNull(this.gm.addInventoryItem(this.user.getId(), "CASC", 10));
        assertEquals(100, ects());
        assertEquals(0, this.gm.getInventory(this.user.getId()).size());
    }

    @Test
    public void testListShopItems() {
        List<Item> shopItems = this.gm.getShopItems();
        assertEquals(3, shopItems.size());

        Item cafe = findItem(shopItems, "CAFE");
        assertNotNull(cafe);
        assertEquals("Cafe", cafe.getNom());
        assertEquals(5, cafe.getPreu());
        assertEquals("BOTIGA", cafe.getTipus());

        Item pista = findItem(shopItems, "PISTA");
        assertNotNull(pista);
        assertEquals("Pista extra", pista.getNom());
        assertEquals(10, pista.getPreu());

        Item casc = findItem(shopItems, "CASC");
        assertNotNull(casc);
        assertEquals("Casc de proteccio", casc.getNom());
        assertEquals(15, casc.getPreu());
    }

    private Item findItem(List<Item> items, String id) {
        for (Item item : items) {
            if (item.getId().equals(id)) {
                return item;
            }
        }
        return null;
    }

    @Test
    public void testReturnItemAndRefund() {
        this.gm.addInventoryItem(this.user.getId(), "CAFE", 2);
        assertEquals(90, ects());

        InventoryItem firstReturn = this.gm.returnItem(this.user.getId(), "CAFE");
        assertNotNull(firstReturn);
        assertEquals(1, firstReturn.getQuantitat());
        assertEquals(95, ects());

        InventoryItem secondReturn = this.gm.returnItem(this.user.getId(), "CAFE");
        assertNotNull(secondReturn);
        assertEquals(0, secondReturn.getQuantitat());
        assertEquals(100, ects());
        assertEquals(0, this.gm.getInventory(this.user.getId()).size());
        assertNull(this.gm.returnItem(this.user.getId(), "CAFE"));
        assertEquals(100, ects());
    }

    @Test
    public void testLevels() {
        List<Level> levels = this.gm.getLevels();
        assertEquals(6, levels.size());
        for (int i = 0; i < levels.size(); i++) {
            assertEquals(i + 1, levels.get(i).getOrdre());
        }
        assertEquals("MV", this.gm.getLevelByOrdre(1).getId());
        assertEquals(1, this.gm.getHintsByLevel("MV").size());
    }

    @Test
    public void testLevelSixLockedAndUnlocked() {
        assertNull(this.gm.updateUserLevel(this.user.getId(), 6));
        assertEquals(1, this.gm.getUser(this.user.getId()).getNivellActual());

        this.gm.addInventoryItem(this.user.getId(), "FRAG_MV", 1);
        this.gm.addInventoryItem(this.user.getId(), "FRAG_CESA", 1);
        this.gm.addInventoryItem(this.user.getId(), "FRAG_INFO", 1);
        this.gm.addInventoryItem(this.user.getId(), "FRAG_ERM", 1);
        assertNull(this.gm.updateUserLevel(this.user.getId(), 6));
        assertEquals(1, this.gm.getUser(this.user.getId()).getNivellActual());

        this.gm.addInventoryItem(this.user.getId(), "FRAG_ER", 1);
        User updated = this.gm.updateUserLevel(this.user.getId(), 6);
        assertNotNull(updated);
        assertEquals(6, updated.getNivellActual());
        assertEquals(6, this.gm.getUser(this.user.getId()).getNivellActual());
        assertEquals(0, this.gm.getInventory(this.user.getId()).size());
    }

    @Test
    public void testGameSessionCreateAndUpdate() {
        GameSession game = this.gm.createGameSession(this.user.getId(), "2026-11-25 10:00:00");
        assertNotNull(game);
        assertEquals(this.user.getId(), game.getUserId());
        assertFalse(game.isCompletat());
        assertNull(this.gm.createGameSession("noexisteix", "2026-11-25 10:00:00"));

        this.gm.updateGameSession(game.getId(), 1, true, 90, 120, 2);
        GameSession loaded = this.gm.getGameSession(game.getId());
        assertEquals(1, loaded.getErrors());
        assertTrue(loaded.isCompletat());
        assertEquals(90, loaded.getPuntuacio());
        assertEquals(120, loaded.getTempsEmprat());
        assertEquals(2, loaded.getPistesUsades());
        assertEquals(1, this.gm.getGamesByUser(this.user.getId()).size());

        GameSession pending = this.gm.createGameSession(this.user.getId(), "2026-11-25 11:00:00");
        assertNotNull(pending);

        List<GameSession> ranking = this.gm.getRanking();
        boolean found = false;
        for (int i = 0; i < ranking.size(); i++) {
            assertTrue(ranking.get(i).isCompletat());
            assertFalse(ranking.get(i).getId().equals(pending.getId()));
            if (i > 0) {
                assertTrue(ranking.get(i - 1).getPuntuacio() >= ranking.get(i).getPuntuacio());
            }
            if (ranking.get(i).getId().equals(game.getId())) {
                found = true;
            }
        }
        assertTrue(found);
    }
}

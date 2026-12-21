package edu.upc.dsa.manager;

import edu.upc.dsa.db.orm.FactorySession;
import edu.upc.dsa.db.orm.Session;
import edu.upc.dsa.models.GameSession;
import edu.upc.dsa.models.Hint;
import edu.upc.dsa.models.InventoryItem;
import edu.upc.dsa.models.Item;
import edu.upc.dsa.models.Level;
import edu.upc.dsa.models.User;
import org.apache.log4j.Logger;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;

public class GameManagerImpl implements GameManager {
    private static GameManager instance;

    private static final Logger logger = Logger.getLogger(GameManagerImpl.class);

    private GameManagerImpl() {
    }

    public static GameManager getInstance() {
        if (instance == null) {
            instance = new GameManagerImpl();
        }
        return instance;
    }

    private static HashMap<String, Object> params(String key, Object value) {
        HashMap<String, Object> params = new HashMap<String, Object>();
        params.put(key, value);
        return params;
    }

    public User addUser(String username, String password, String email) {
        logger.info("Entrant a addUser amb username " + username);
        if (username == null || username.equals("") || password == null || password.equals("")) {
            logger.error("Error a addUser: username o password buits");
            return null;
        }
        String normalizedEmail = email == null ? null : email.trim().toLowerCase();
        try (Session session = FactorySession.openSession()) {
            if (!session.findAll(User.class, params("username", username)).isEmpty()) {
                logger.error("Error a addUser: username repetit " + username);
                return null;
            }
            if (normalizedEmail != null && !normalizedEmail.equals("")
                    && !session.findAll(User.class, params("email", normalizedEmail)).isEmpty()) {
                logger.error("Error a addUser: email repetit " + normalizedEmail);
                return null;
            }
            User user = new User(username, password, normalizedEmail, 0);
            session.save(user);
            logger.info("Sortint de addUser amb id " + user.getId());
            return user;
        }
    }

    public User login(String username, String password) {
        logger.info("Entrant a login amb username " + username);
        User user = this.getUserByUsername(username);
        if (user == null || !user.getPassword().equals(password)) {
            logger.error("Error a login: credencials incorrectes");
            return null;
        }
        logger.info("Sortint de login");
        return user;
    }

    public User getUser(String id) {
        logger.info("Entrant a getUser amb id " + id);
        try (Session session = FactorySession.openSession()) {
            return session.get(User.class, id);
        }
    }

    public User getUserByUsername(String username) {
        logger.info("Entrant a getUserByUsername amb username " + username);
        try (Session session = FactorySession.openSession()) {
            List<User> users = session.findAll(User.class, params("username", username));
            return users.isEmpty() ? null : users.get(0);
        }
    }

    public User getUserByEmail(String email) {
        logger.info("Entrant a getUserByEmail amb email " + email);
        if (email == null || email.equals("")) {
            return null;
        }
        try (Session session = FactorySession.openSession()) {
            List<User> users = session.findAll(User.class, params("email", email.trim().toLowerCase()));
            return users.isEmpty() ? null : users.get(0);
        }
    }

    public Item addItem(String id, String nom, String descripcio, int preu, String tipus) {
        logger.info("Entrant a addItem amb id " + id);
        Item item = new Item(id, nom, descripcio, preu, tipus);
        try (Session session = FactorySession.openSession()) {
            session.save(item);
        }
        return item;
    }

    public Item getItem(String id) {
        logger.info("Entrant a getItem amb id " + id);
        try (Session session = FactorySession.openSession()) {
            return session.get(Item.class, id);
        }
    }

    public List<Item> getItems() {
        logger.info("Entrant a getItems");
        try (Session session = FactorySession.openSession()) {
            return session.findAll(Item.class);
        }
    }

    public List<Item> getShopItems() {
        logger.info("Entrant a getShopItems");
        try (Session session = FactorySession.openSession()) {
            return session.findAll(Item.class, params("tipus", "BOTIGA"));
        }
    }

    public List<InventoryItem> getInventory(String userId) {
        logger.info("Entrant a getInventory amb userId " + userId);
        try (Session session = FactorySession.openSession()) {
            return session.findAll(InventoryItem.class, params("userId", userId));
        }
    }

    private InventoryItem findInventoryItem(Session session, String userId, String itemId) {
        HashMap<String, Object> params = params("userId", userId);
        params.put("itemId", itemId);
        List<InventoryItem> result = session.findAll(InventoryItem.class, params);
        return result.isEmpty() ? null : result.get(0);
    }

    public InventoryItem addInventoryItem(String userId, String itemId, int quantitat) {
        logger.info("Entrant a addInventoryItem amb userId " + userId + " i itemId " + itemId);
        if (quantitat <= 0) {
            logger.error("Error a addInventoryItem: quantitat no valida");
            return null;
        }
        try (Session session = FactorySession.openSession()) {
            User user = session.get(User.class, userId);
            Item item = session.get(Item.class, itemId);
            if (user == null || item == null) {
                logger.error("Error a addInventoryItem: usuari o item no trobat");
                return null;
            }
            int cost = item.getPreu() * quantitat;
            if (user.getEcts() < cost) {
                logger.error("Error a addInventoryItem: ECTS insuficients");
                return null;
            }

            user.setEcts(user.getEcts() - cost);
            session.update(user);

            InventoryItem found = this.findInventoryItem(session, userId, itemId);
            if (found == null) {
                found = new InventoryItem(userId, itemId, quantitat);
                session.save(found);
            } else {
                found.setQuantitat(found.getQuantitat() + quantitat);
                session.update(found);
            }
            logger.info("Sortint de addInventoryItem amb id " + found.getId());
            return found;
        }
    }

    public InventoryItem returnItem(String userId, String itemId) {
        logger.info("Entrant a returnItem amb userId " + userId + " i itemId " + itemId);
        try (Session session = FactorySession.openSession()) {
            User user = session.get(User.class, userId);
            Item item = session.get(Item.class, itemId);
            if (user == null || item == null) {
                logger.error("Error a returnItem: usuari o item no trobat");
                return null;
            }
            InventoryItem found = this.findInventoryItem(session, userId, itemId);
            if (found == null || found.getQuantitat() <= 0) {
                logger.error("Error a returnItem: objecte no present a l'inventari");
                return null;
            }

            found.setQuantitat(found.getQuantitat() - 1);
            if (found.getQuantitat() == 0) {
                session.delete(found);
            } else {
                session.update(found);
            }
            user.setEcts(user.getEcts() + item.getPreu());
            session.update(user);
            logger.info("Sortint de returnItem, retornats " + item.getPreu() + " ECTS");
            return found;
        }
    }

    public Level addLevel(String id, String nom, String assignatura, int ordre, int recompensaEcts, String fragmentId) {
        logger.info("Entrant a addLevel amb id " + id);
        Level level = new Level(id, nom, assignatura, ordre, recompensaEcts, fragmentId);
        try (Session session = FactorySession.openSession()) {
            session.save(level);
        }
        return level;
    }

    public Level getLevel(String id) {
        logger.info("Entrant a getLevel amb id " + id);
        try (Session session = FactorySession.openSession()) {
            return session.get(Level.class, id);
        }
    }

    public Level getLevelByOrdre(int ordre) {
        logger.info("Entrant a getLevelByOrdre amb ordre " + ordre);
        try (Session session = FactorySession.openSession()) {
            List<Level> levels = session.findAll(Level.class, params("ordre", ordre));
            return levels.isEmpty() ? null : levels.get(0);
        }
    }

    public List<Level> getLevels() {
        logger.info("Entrant a getLevels");
        List<Level> levels;
        try (Session session = FactorySession.openSession()) {
            levels = session.findAll(Level.class);
        }
        levels.sort((a, b) -> Integer.compare(a.getOrdre(), b.getOrdre()));
        return levels;
    }

    public Hint addHint(String id, String levelId, String text, int cost) {
        logger.info("Entrant a addHint amb id " + id);
        Hint hint = new Hint(id, levelId, text, cost);
        try (Session session = FactorySession.openSession()) {
            session.save(hint);
        }
        return hint;
    }

    public List<Hint> getHintsByLevel(String levelId) {
        logger.info("Entrant a getHintsByLevel amb levelId " + levelId);
        try (Session session = FactorySession.openSession()) {
            return session.findAll(Hint.class, params("levelId", levelId));
        }
    }

    public User useHint(String userId, String hintId) {
        logger.info("Entrant a useHint amb userId " + userId + " i hintId " + hintId);
        try (Session session = FactorySession.openSession()) {
            User user = session.get(User.class, userId);
            Hint hint = session.get(Hint.class, hintId);
            if (user == null || hint == null) {
                return null;
            }
            if (user.getEcts() < hint.getCost()) {
                return null;
            }
            user.setEcts(user.getEcts() - hint.getCost());
            session.update(user);
            return user;
        }
    }

    public User addEcts(String userId, int amount) {
        logger.info("Entrant a addEcts amb userId " + userId + " i amount " + amount);
        if (amount <= 0) {
            logger.error("Error a addEcts: quantitat no positiva");
            return null;
        }
        try (Session session = FactorySession.openSession()) {
            User user = session.get(User.class, userId);
            if (user == null) {
                logger.error("Error a addEcts: usuari no trobat");
                return null;
            }
            user.setEcts(user.getEcts() + amount);
            session.update(user);
            logger.info("Sortint de addEcts amb saldo " + user.getEcts());
            return user;
        }
    }

    public User updateUserLevel(String userId, int ordre) {
        logger.info("Entrant a updateUserLevel amb userId " + userId + " i ordre " + ordre);
        try (Session session = FactorySession.openSession()) {
            User user = session.get(User.class, userId);
            List<Level> levels = session.findAll(Level.class, params("ordre", ordre));
            if (user == null || levels.isEmpty()) {
                logger.error("Error a updateUserLevel: usuari o nivell no trobat");
                return null;
            }
            if (ordre == 6) {
                List<InventoryItem> fragments = new ArrayList<InventoryItem>();
                int totalFragments = 0;
                for (InventoryItem inventoryItem : session.findAll(InventoryItem.class, params("userId", userId))) {
                    Item item = session.get(Item.class, inventoryItem.getItemId());
                    if (item != null && "FRAGMENT".equals(item.getTipus()) && inventoryItem.getQuantitat() > 0) {
                        fragments.add(inventoryItem);
                        totalFragments += inventoryItem.getQuantitat();
                    }
                }
                if (fragments.size() != 5 || totalFragments != 5) {
                    logger.error("Error a updateUserLevel: calen exactament 5 fragments per al nivell 6");
                    return null;
                }
                for (InventoryItem fragment : fragments) {
                    session.delete(fragment);
                }
            }
            user.setNivellActual(ordre);
            session.update(user);
            logger.info("Sortint de updateUserLevel amb nivell " + ordre);
            return user;
        }
    }

    public GameSession createGameSession(String userId, String data) {
        logger.info("Entrant a createGameSession amb userId " + userId);
        if (userId == null) {
            logger.error("Error a createGameSession: usuari no trobat");
            return null;
        }
        try (Session session = FactorySession.openSession()) {
            if (session.get(User.class, userId) == null) {
                logger.error("Error a createGameSession: usuari no trobat");
                return null;
            }
            GameSession game = new GameSession(userId, data);
            session.save(game);
            logger.info("Sortint de createGameSession amb id " + game.getId());
            return game;
        }
    }

    public GameSession updateGameSession(String id, int errors, boolean completat, int puntuacio, int tempsEmprat, int pistesUsades) {
        logger.info("Entrant a updateGameSession amb id " + id);
        try (Session session = FactorySession.openSession()) {
            GameSession game = session.get(GameSession.class, id);
            if (game == null) {
                logger.error("Error a updateGameSession: partida no trobada");
                return null;
            }
            game.setErrors(errors);
            game.setCompletat(completat);
            game.setPuntuacio(puntuacio);
            game.setTempsEmprat(tempsEmprat);
            game.setPistesUsades(pistesUsades);
            session.update(game);
            return game;
        }
    }

    public GameSession getGameSession(String id) {
        logger.info("Entrant a getGameSession amb id " + id);
        try (Session session = FactorySession.openSession()) {
            return session.get(GameSession.class, id);
        }
    }

    public List<GameSession> getGamesByUser(String userId) {
        logger.info("Entrant a getGamesByUser amb userId " + userId);
        try (Session session = FactorySession.openSession()) {
            return session.findAll(GameSession.class, params("userId", userId));
        }
    }

    public List<GameSession> getRanking() {
        logger.info("Entrant a getRanking");
        List<GameSession> result = new ArrayList<GameSession>();
        try (Session session = FactorySession.openSession()) {
            for (GameSession game : session.findAll(GameSession.class)) {
                if (game.isCompletat()) {
                    result.add(game);
                }
            }
        }
        result.sort((a, b) -> Integer.compare(b.getPuntuacio(), a.getPuntuacio()));
        return result;
    }
}

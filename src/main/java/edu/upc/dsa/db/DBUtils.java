package edu.upc.dsa.db;

import org.apache.log4j.Logger;

import java.io.InputStream;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.Properties;

/**
 * Llegeix la configuracio de la BBDD de db.properties (classpath) i obre connexions JDBC.
 * Qualsevol valor es pot sobreescriure amb una variable d'entorn (DB_HOST, DB_PORT, DB_NAME,
 * DB_USER, DB_PASSWORD) o amb una propietat de sistema, p.ex. -Ddb.password=xxx
 */
public class DBUtils {
    private static final Logger logger = Logger.getLogger(DBUtils.class);
    private static final Properties props = new Properties();

    static {
        try (InputStream in = DBUtils.class.getClassLoader().getResourceAsStream("db.properties")) {
            if (in != null) {
                props.load(in);
            } else {
                logger.warn("No s'ha trobat db.properties, s'usen els valors per defecte");
            }
        } catch (Exception e) {
            logger.error("Error llegint db.properties", e);
        }
    }

    private static String get(String key, String env, String def) {
        String value = System.getProperty(key);
        if (value == null) value = System.getenv(env);
        return value != null ? value : props.getProperty(key, def);
    }

    public static String getDbHost() {
        return get("db.host", "DB_HOST", "127.0.0.1");
    }

    public static String getDbPort() {
        return get("db.port", "DB_PORT", "3306");
    }

    public static String getDb() {
        return get("db.name", "DB_NAME", "dsaDB");
    }

    public static String getDbUser() {
        return get("db.user", "DB_USER", "userDB");
    }

    public static String getDbPasswd() {
        return get("db.password", "DB_PASSWORD", "");
    }

    public static String getUrl() {
        return "jdbc:mariadb://" + getDbHost() + ":" + getDbPort() + "/" + getDb();
    }

    public static Connection getConnection() throws SQLException {
        return DriverManager.getConnection(getUrl(), getDbUser(), getDbPasswd());
    }
}

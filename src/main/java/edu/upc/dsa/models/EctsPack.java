package edu.upc.dsa.models;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;

/**
 * Paquet d'ECTS de la compra simulada. Els paquets viuen al servidor perquè el
 * client no pugui triar quants ECTS rep: només envia l'id del paquet.
 */
public class EctsPack {
    private static final List<EctsPack> PACKS = Collections.unmodifiableList(Arrays.asList(
            new EctsPack("SOBRE", "Sobre", 50, 0, 99, false),
            new EctsPack("MOTXILLA", "Motxilla", 120, 10, 199, false),
            new EctsPack("CARPETA", "Carpeta", 300, 40, 499, true),
            new EctsPack("MATRICULA", "Matrícula", 800, 150, 999, false)
    ));

    private String id;
    private String nom;
    private int ects;
    private int bonus;
    private int preuCentims;
    private boolean destacat;

    public EctsPack() {
    }

    public EctsPack(String id, String nom, int ects, int bonus, int preuCentims, boolean destacat) {
        this.id = id;
        this.nom = nom;
        this.ects = ects;
        this.bonus = bonus;
        this.preuCentims = preuCentims;
        this.destacat = destacat;
    }

    public static List<EctsPack> all() {
        return PACKS;
    }

    public static EctsPack find(String id) {
        for (EctsPack pack : PACKS) {
            if (pack.id.equals(id)) {
                return pack;
            }
        }
        return null;
    }

    public int total() {
        return this.ects + this.bonus;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public int getEcts() { return ects; }
    public void setEcts(int ects) { this.ects = ects; }
    public int getBonus() { return bonus; }
    public void setBonus(int bonus) { this.bonus = bonus; }
    public int getPreuCentims() { return preuCentims; }
    public void setPreuCentims(int preuCentims) { this.preuCentims = preuCentims; }
    public boolean isDestacat() { return destacat; }
    public void setDestacat(boolean destacat) { this.destacat = destacat; }
}

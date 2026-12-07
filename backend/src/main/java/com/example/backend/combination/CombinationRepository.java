package com.example.backend.combination;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.example.backend.item.Season;
import com.example.backend.item.Occasion;
/** Combination.java definiert, was in der Datenbank gespeichert wird.
 CombinationRepository.java ermöglicht auf diese Daten zuzugreifen */

public interface CombinationRepository
        extends JpaRepository<Combination, Long> {

    /** Liefert alle Kombinationen eines bestimmten Nutzers. */
    List<Combination> findByOwnerId(Long ownerId);
    /** Liefert die Kombinationen eines Nutzers seitenweise. */
    Page<Combination> findByOwnerId(Long ownerId, Pageable pageable);
    /** Filtert Kombinationen nach Name, Jahreszeit und Anlass mit Pagination. */
    @Query("""
        SELECT c FROM Combination c
        WHERE c.owner.id = :ownerId
        AND LOWER(c.name) LIKE LOWER(CONCAT('%', :name, '%'))
        AND (:season IS NULL OR c.season = :season)
        AND (:occasion IS NULL OR c.occasion = :occasion)
        """)
    Page<Combination> findFilteredCombinations(
            @Param("ownerId") Long ownerId,
            @Param("name") String name,
            @Param("season") Season season,
            @Param("occasion") Occasion occasion,
            Pageable pageable);
}
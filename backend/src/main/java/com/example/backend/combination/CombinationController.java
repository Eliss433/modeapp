package com.example.backend.combination;

import com.example.backend.combination.dto.CombinationRequest;
import com.example.backend.combination.dto.CombinationResponse;
import com.example.backend.item.Season;
import com.example.backend.item.Occasion;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.data.web.PagedModel;
import java.util.List;

@RestController
@RequestMapping("/api/combinations")
public class CombinationController
{

    private final CombinationService combinationService;

    public CombinationController(CombinationService combinationService) {
        this.combinationService = combinationService;
    }

    /** Neue Kombination erstellen. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CombinationResponse createCombination(
            @Valid @RequestBody CombinationRequest request,
            @RequestParam Long ownerId) {

        return combinationService.createCombination(request, ownerId);
    }

    /** Alle Kombinationen eines Nutzers abrufen. */
    @GetMapping(value = "/user/{userId}", params = "!page")
    public List<CombinationResponse> getCombinationsByUser(
            @PathVariable Long userId) {

        return combinationService.getCombinationsByUser(userId);
    }
    /** Ruft Kombinationen eines Nutzers mit Pagination und Filtern ab. */
    @GetMapping(value = "/user/{userId}", params = "page")
    public PagedModel<CombinationResponse> getPaginatedCombinations(
            @PathVariable Long userId,
            @RequestParam int page,
            @RequestParam(defaultValue = "5") int size,
            @RequestParam(defaultValue = "") String name,
            @RequestParam(required = false) Season season,
            @RequestParam(required = false) Occasion occasion) {

        return new PagedModel<>(
                combinationService.getPaginatedCombinations(
                        userId, page, size, name, season, occasion)
        );
    }

    /** Einzelne Kombination abrufen. */
    @GetMapping("/{id}")
    public CombinationResponse getCombinationById(
            @PathVariable Long id) {

        return combinationService.getCombinationById(id);
    }

    /** Kombination bearbeiten. */
    @PutMapping("/{id}")
    public CombinationResponse updateCombination(
            @PathVariable Long id,
            @Valid @RequestBody CombinationRequest request,
            @RequestParam Long ownerId) {

        return combinationService.updateCombination(id, request, ownerId);
    }

    /** Kombination löschen. */
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCombination(
            @PathVariable Long id,
            @RequestParam Long ownerId) {

        combinationService.deleteCombination(id, ownerId);
    }
    /** Generiert Outfit-Vorschläge passend zur Jahreszeit und zum Anlass. */
    @GetMapping("/suggestions")
    public List<List<Long>> getSuggestions(
            @RequestParam Long ownerId,
            @RequestParam(required = false) Season season,
            @RequestParam(required = false) Occasion occasion) {

        return combinationService.suggestCombinations(
                ownerId, season, occasion);
    }
}
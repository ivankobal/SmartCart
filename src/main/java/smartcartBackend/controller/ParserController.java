package smartcartBackend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import smartcartBackend.model.Product;
import smartcartBackend.service.ParserService;
import smartcartBackend.service.ScheduledParserJob;

import java.util.Map;

@RestController
@RequestMapping("/api/parser")
public class ParserController {

    private final ParserService parserService;
    private final ScheduledParserJob scheduledParserJob;

    public ParserController(ParserService parserService, ScheduledParserJob scheduledParserJob) {
        this.parserService = parserService;
        this.scheduledParserJob = scheduledParserJob;
    }

    @PostMapping("/sync")
    public ResponseEntity<?> triggerManualSync() {
        scheduledParserJob.syncCatalogSources();
        return ResponseEntity.ok(Map.of("message", "Catalog synchronization completed"));
    }

    @PostMapping("/import-url")
    public ResponseEntity<?> importProductByUrl(@RequestBody Map<String, String> payload) {
        String url = payload.get("url");
        String section = payload.get("section");
        String category = payload.get("category");

        if (url == null || url.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Product URL is required"));
        }

        try {
            Product saved = parserService.parseAndSaveProduct(url.trim(), section, category);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                    "message", "Failed to parse URL: " + e.getMessage()
            ));
        }
    }
}

package smartcartBackend.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

@Component
public class AdminApiKeyFilter extends OncePerRequestFilter {

    private final byte[] adminSecretBytes;

    public AdminApiKeyFilter(@Value("${smartcart.admin.secret}") String adminSecret) {
        if (adminSecret == null || adminSecret.length() < 32) {
            throw new IllegalStateException("SMARTCART_ADMIN_SECRET must be at least 32 characters long!");
        }
        this.adminSecretBytes = adminSecret.getBytes(StandardCharsets.UTF_8);
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !request.getRequestURI().startsWith("/api/parser");
    }

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {

        String providedSecret = request.getHeader("X-Admin-Secret");

        if (providedSecret == null || !isConstantTimeEqual(providedSecret)) {
            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
            response.setContentType("application/json");
            response.getWriter().write("{\"success\":false,\"message\":\"Forbidden: valid developer secret required\"}");
            return;
        }

        filterChain.doFilter(request, response);
    }

    private boolean isConstantTimeEqual(String provided) {
        byte[] providedBytes = provided.getBytes(StandardCharsets.UTF_8);
        return MessageDigest.isEqual(adminSecretBytes, providedBytes);
    }
}

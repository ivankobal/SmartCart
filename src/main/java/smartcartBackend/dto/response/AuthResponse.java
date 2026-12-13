package smartcartBackend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class AuthResponse {
    private Long id;
    private boolean success;
    private String token;
    private String name;
    private String email;
}

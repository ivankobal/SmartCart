package smartcartBackend.dto.requests;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateCartQuantityRequest {

    @NotNull(message = "Delta is required")
    private Integer delta;
}

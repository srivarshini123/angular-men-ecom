package com.example.ecommerse.admin.dto;

import java.math.BigDecimal;
import java.time.Instant;

import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AdminPromoRequest(
        @JsonProperty("code") @NotBlank @Size(max = 40) String code,
        @JsonProperty("discountType") @NotBlank @Size(max = 20) String discountType,
        @JsonProperty("discountValue") @NotNull @DecimalMin(value = "0.0", inclusive = false) BigDecimal discountValue,
        @JsonProperty("minSubtotal") @DecimalMin(value = "0.0", inclusive = true) BigDecimal minSubtotal,
        @JsonProperty("maxUses") Integer maxUses,
        @JsonProperty("active") boolean active,
        @JsonProperty("validFrom") Instant validFrom,
        @JsonProperty("validUntil") Instant validUntil) {
}

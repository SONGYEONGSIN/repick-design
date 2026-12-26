import type { WizardState } from "./types";

export interface StepValidation {
  valid: boolean;
  errors: string[];
}

const URL_PATTERN = /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(\/[^\s]*)?$/i;

export function validateStep(stepKey: string, s: WizardState): StepValidation {
  const errors: string[] = [];

  switch (stepKey) {
    case "events": {
      if (s.events.length === 0) errors.push("Select at least one trigger event.");
      break;
    }
    case "destination": {
      if (!s.endpointName.trim()) errors.push("Endpoint name is required.");
      if (s.endpointName.trim().length > 60) errors.push("Endpoint name must be 60 characters or fewer.");
      if (!s.url.trim()) errors.push("Destination URL is required.");
      else if (!URL_PATTERN.test(s.url.trim())) errors.push("URL must be a valid https:// address.");
      break;
    }
    case "auth": {
      if (s.authMode === "bearer" && s.bearerToken.trim().length < 20) {
        errors.push("Bearer token must be at least 20 characters.");
      }
      if (s.authMode === "none" && !s.riskAcknowledged) {
        errors.push("Acknowledge the unsigned-delivery risk to continue without authentication.");
      }
      break;
    }
    case "payload": {
      if (s.payloadTemplate === "custom" && s.customFields.length === 0) {
        errors.push("Select at least one field for the custom payload.");
      }
      break;
    }
    case "retry": {
      if (s.maxAttempts < 1 || s.maxAttempts > 10) errors.push("Max attempts must be between 1 and 10.");
      if (s.timeoutSeconds < 5 || s.timeoutSeconds > 120) errors.push("Timeout must be between 5 and 120 seconds.");
      break;
    }
    case "filters": {
      if (s.filterCondition === "amount_gt") {
        const n = Number(s.filterAmount);
        if (!s.filterAmount.trim() || Number.isNaN(n) || n <= 0) {
          errors.push("Enter a positive amount threshold.");
        }
      }
      break;
    }
    case "review": {
      if (!s.testSent) errors.push("Send a test event before continuing.");
      break;
    }
    case "activate":
      break;
    default:
      break;
  }

  return { valid: errors.length === 0, errors };
}

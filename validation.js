/* =====================================================
   VALIDATION LOGIC
   Hard rules only. No UI opinions.
===================================================== */

/* -----------------------------
   BASIC HELPERS
----------------------------- */

export function isEmpty(value) {
    return value === null || value === undefined || value === "";
}

export function isPositiveNumber(value) {
    return typeof value === "number" && value > 0;
}

/* -----------------------------
   JOURNEY CREATION VALIDATION
----------------------------- */

/**
 * Validate start & end cities
 */
export function validateStartEnd(startCity, endCity) {
    if (isEmpty(startCity) || isEmpty(endCity)) {
        return { valid: false, message: "Start and end cities are required" };
    }

    if (startCity === endCity) {
        return { valid: false, message: "Start and end cities cannot be same" };
    }

    return { valid: true };
}

/**
 * Validate date & time (no past journeys)
 */
export function validateDateTime(dateStr, timeStr) {
    if (isEmpty(dateStr) || isEmpty(timeStr)) {
        return { valid: false, message: "Date and time are required" };
    }

    const selected = new Date(`${dateStr}T${timeStr}`);
    const now = new Date();

    if (selected <= now) {
        return { valid: false, message: "Journey must be in the future" };
    }

    return { valid: true };
}

/**
 * Validate available seats
 */
export function validateSeats(seats) {
    if (!isPositiveNumber(seats)) {
        return { valid: false, message: "Seat count must be positive" };
    }

    if (seats > 3) {
        return { valid: false, message: "Seat count exceeds allowed limit" };
    }

    return { valid: true };
}

/**
 * Validate stops order and uniqueness
 */
export function validateStops(stops) {
    if (!Array.isArray(stops) || stops.length < 2) {
        return { valid: false, message: "Route must contain multiple stops" };
    }

    const seen = new Set();

    for (let stop of stops) {
        if (isEmpty(stop)) {
            return { valid: false, message: "Stop name cannot be empty" };
        }

        if (seen.has(stop)) {
            return { valid: false, message: "Duplicate stops are not allowed" };
        }

        seen.add(stop);
    }

    return { valid: true };
}

/**
 * Validate driver declarations (legal safety)
 */
export function validateDeclarations(declarations) {
    const required = [
        "privateVehicle",
        "insuranceActive",
        "costSharingOnly"
    ];

    for (let key of required) {
        if (!declarations[key]) {
            return {
                valid: false,
                message: "All legal declarations must be accepted"
            };
        }
    }

    return { valid: true };
}

/* -----------------------------
   BOOKING VALIDATION
----------------------------- */

/**
 * Validate pickup & drop logic
 */
export function validatePickupDrop(route, pickup, drop) {
    if (isEmpty(pickup) || isEmpty(drop)) {
        return { valid: false, message: "Pickup and drop are required" };
    }

    const pickupIndex = route.indexOf(pickup);
    const dropIndex = route.indexOf(drop);

    if (pickupIndex === -1 || dropIndex === -1) {
        return { valid: false, message: "Pickup/drop not on route" };
    }

    if (pickupIndex >= dropIndex) {
        return {
            valid: false,
            message: "Drop must be after pickup on the route"
        };
    }

    return { valid: true };
}

/**
 * Validate gender preference match
 */
export function validateGenderPreference(ridePreference, passengerGender) {
    if (ridePreference === "open") return { valid: true };

    if (ridePreference === "women" && passengerGender !== "female") {
        return {
            valid: false,
            message: "This journey allows women passengers only"
        };
    }

    if (
        ridePreference === "same" &&
        (passengerGender === null || passengerGender === undefined)
    ) {
        return {
            valid: false,
            message: "Gender information required for this journey"
        };
    }

    return { valid: true };
}

/**
 * Validate booking consent
 */
export function validateBookingConsent(consentGiven) {
    if (!consentGiven) {
        return {
            valid: false,
            message: "User must accept cost-sharing terms"
        };
    }

    return { valid: true };
}

/* -----------------------------
   FINAL GATE (COMPOSITE)
----------------------------- */

/**
 * Run all validations for journey creation
 */
export function validateJourneyCreation(payload) {
    const checks = [
        validateStartEnd(payload.startCity, payload.endCity),
        validateDateTime(payload.date, payload.time),
        validateSeats(payload.seats),
        validateStops(payload.stops),
        validateDeclarations(payload.declarations)
    ];

    for (let check of checks) {
        if (!check.valid) return check;
    }

    return { valid: true };
}

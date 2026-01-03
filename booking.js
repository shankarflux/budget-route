/* =====================================================
   BOOKING FLOW CONTROLLER
   Coordinates route, validation, and seat availability
===================================================== */

import {
    isValidSegment,
    getSegmentRange,
    isSeatAvailable,
    addBooking
} from "./route.js";

import {
    validatePickupDrop,
    validateGenderPreference,
    validateBookingConsent
} from "./validation.js";

/* -----------------------------
   In-memory store (FRONTEND MVP)
   Replace with backend later
----------------------------- */

const bookingStore = {
    bookings: [] // each item: { segment: [start, end] }
};

/* -----------------------------
   MAIN BOOKING FUNCTION
----------------------------- */

/**
 * Attempt to create a booking request
 * @param {Object} payload
 * payload = {
 *   routeStops: ["Guntur","Vijayawada","Kakinada","Visakhapatnam"],
 *   pickup: "Vijayawada",
 *   drop: "Kakinada",
 *   totalSeats: 1,
 *   ridePreference: "women" | "open" | "same",
 *   passengerGender: "female" | "male",
 *   consentGiven: true
 * }
 */
export function requestBooking(payload) {
    // 1️⃣ Validate pickup/drop logic
    const pickupDropCheck = validatePickupDrop(
        payload.routeStops,
        payload.pickup,
        payload.drop
    );
    if (!pickupDropCheck.valid) {
        return pickupDropCheck;
    }

    // 2️⃣ Validate gender preference
    const genderCheck = validateGenderPreference(
        payload.ridePreference,
        payload.passengerGender
    );
    if (!genderCheck.valid) {
        return genderCheck;
    }

    // 3️⃣ Validate cost-sharing consent
    const consentCheck = validateBookingConsent(payload.consentGiven);
    if (!consentCheck.valid) {
        return consentCheck;
    }

    // 4️⃣ Validate segment correctness (route logic)
    if (
        !isValidSegment(
            { stops: payload.routeStops.map((s, i) => ({ name: s, index: i })) },
            payload.pickup,
            payload.drop
        )
    ) {
        return {
            valid: false,
            message: "Invalid segment on this route"
        };
    }

    // 5️⃣ Calculate segment indices
    const segment = getSegmentRange(
        { stops: payload.routeStops.map((s, i) => ({ name: s, index: i })) },
        payload.pickup,
        payload.drop
    );

    // 6️⃣ Seat availability check
    const seatAvailable = isSeatAvailable(
        payload.totalSeats,
        bookingStore.bookings,
        segment
    );

    if (!seatAvailable) {
        return {
            valid: false,
            message: "No seats available for this segment"
        };
    }

    // 7️⃣ Add booking (TEMP FRONTEND STORE)
    addBooking(bookingStore.bookings, segment);

    return {
        valid: true,
        message: "Booking request sent successfully",
        segment
    };
}

/* -----------------------------
   READ-ONLY HELPERS
----------------------------- */

/**
 * Get current bookings (debug / UI only)
 */
export function getCurrentBookings() {
    return bookingStore.bookings;
}

/**
 * Reset bookings (for testing only)
 */
export function resetBookings() {
    bookingStore.bookings = [];
}
import { requestBooking } from "./js/booking.js";

const result = requestBooking(payload);

if (!result.valid) {
    alert(result.message);
} else {
    window.location.href = "booking_summary.html";
}

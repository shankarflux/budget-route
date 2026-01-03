/* =====================================================
   COST SHARING LOGIC (INDIA-SAFE)
   - No profit
   - No manual pricing
   - Transparent breakdown
===================================================== */

/**
 * Default assumptions (can be tuned centrally)
 * These should NOT be editable by users
 */
const DEFAULTS = {
    fuelPricePerLiter: 105,      // INR (approx India average)
    averageMileageKmPerLiter: 15,
    maxCostPerKm: 6              // legal safety cap (₹/km/seat)
};

/**
 * Calculate fuel cost for full route
 * @param {Number} distanceKm
 */
function calculateFuelCost(distanceKm) {
    const litersRequired = distanceKm / DEFAULTS.averageMileageKmPerLiter;
    return litersRequired * DEFAULTS.fuelPricePerLiter;
}

/**
 * Calculate total trip cost (fuel + tolls)
 * @param {Number} distanceKm
 * @param {Number} tollCost
 */
export function calculateTotalTripCost(distanceKm, tollCost = 0) {
    if (distanceKm <= 0) return 0;
    return Math.round(calculateFuelCost(distanceKm) + tollCost);
}

/**
 * Calculate per-seat contribution (core function)
 * @param {Number} segmentDistanceKm
 * @param {Number} totalSeats
 * @param {Number} tollCostSegment
 */
export function calculateSeatContribution(
    segmentDistanceKm,
    totalSeats,
    tollCostSegment = 0
) {
    if (segmentDistanceKm <= 0 || totalSeats <= 0) return 0;

    const fuelCost = calculateFuelCost(segmentDistanceKm);
    const totalCost = fuelCost + tollCostSegment;

    let perSeat = totalCost / totalSeats;

    // HARD LEGAL CAP (important)
    const cappedCost = Math.min(
        perSeat,
        segmentDistanceKm * DEFAULTS.maxCostPerKm
    );

    return Math.round(cappedCost);
}

/**
 * Explain cost to user (for UI transparency)
 * @param {Number} distanceKm
 * @param {Number} seats
 * @param {Number} toll
 */
export function getCostBreakdown(distanceKm, seats, toll = 0) {
    const fuelCost = Math.round(calculateFuelCost(distanceKm));
    const totalCost = fuelCost + toll;

    return {
        distanceKm,
        fuelCost,
        tollCost: toll,
        totalTripCost: totalCost,
        perSeatEstimate: Math.round(totalCost / seats),
        note: "Cost is an estimate for fuel and toll sharing only"
    };
}

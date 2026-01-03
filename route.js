/* =====================================================
   ROUTE & SEGMENT LOGIC
   Single source of truth for journey rules
===================================================== */

/**
 * Create a normalized route object
 * @param {Array} stops - ordered list of stops (strings)
 */
export function createRoute(stops) {
    if (!Array.isArray(stops) || stops.length < 2) {
        throw new Error("A route must have at least a start and end point");
    }

    return {
        stops: stops.map((name, index) => ({
            name,
            index
        }))
    };
}

/**
 * Validate pickup & drop on a given route
 * @param {Object} route
 * @param {String} pickup
 * @param {String} drop
 * @returns {Boolean}
 */
export function isValidSegment(route, pickup, drop) {
    const pickupStop = route.stops.find(s => s.name === pickup);
    const dropStop = route.stops.find(s => s.name === drop);

    if (!pickupStop || !dropStop) return false;
    if (pickupStop.index >= dropStop.index) return false;

    return true;
}

/**
 * Get segment indices for a booking
 * @param {Object} route
 * @param {String} pickup
 * @param {String} drop
 * @returns {Array} [startIndex, endIndex]
 */
export function getSegmentRange(route, pickup, drop) {
    if (!isValidSegment(route, pickup, drop)) {
        throw new Error("Invalid pickup/drop segment");
    }

    const start = route.stops.find(s => s.name === pickup).index;
    const end = route.stops.find(s => s.name === drop).index;

    return [start, end];
}

/**
 * Check seat availability across overlapping segments
 * @param {Number} totalSeats
 * @param {Array} existingBookings
 * @param {Array} newSegment [startIndex, endIndex]
 * @returns {Boolean}
 */
export function isSeatAvailable(totalSeats, existingBookings, newSegment) {
    const [newStart, newEnd] = newSegment;

    let overlapCount = 0;

    existingBookings.forEach(b => {
        const [bStart, bEnd] = b.segment;

        // overlap condition
        if (newStart < bEnd && newEnd > bStart) {
            overlapCount++;
        }
    });

    return overlapCount < totalSeats;
}

/**
 * Add a booking safely
 * @param {Array} bookings
 * @param {Array} segment
 */
export function addBooking(bookings, segment) {
    bookings.push({ segment });
}

/* =====================================================
   COST SHARING (FRONTEND ESTIMATE ONLY)
===================================================== */

/**
 * Estimate cost contribution (read-only)
 * @param {Number} distanceKm
 * @param {Number} fuelCostPerKm
 * @param {Number} seats
 */
export function estimateCost(distanceKm, fuelCostPerKm, seats) {
    if (seats <= 0) return 0;
    return Math.round((distanceKm * fuelCostPerKm) / seats);
}

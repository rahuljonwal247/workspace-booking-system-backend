/**
 * PricingService: Handles dynamic pricing logic based on peak/off-peak hours
 * Peak hours: 10 AM–1 PM, 4 PM–7 PM Mon–Fri (1.5x base rate)
 * Off-peak: All other times (base rate)
 */
export class PricingService {
  private static readonly PEAK_MULTIPLIER = 1.5;

  /**
   * Check if a given hour is during peak time
   */
  private static isPeakHour(date: Date): boolean {
    const day = date.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    const hour = date.getHours();

    // Weekend is always off-peak
    if (day === 0 || day === 6) {
      return false;
    }

    // Peak hours: 10-13 (10 AM - 1 PM) or 16-19 (4 PM - 7 PM)
    return (hour >= 10 && hour < 13) || (hour >= 16 && hour < 19);
  }

  /**
   * Calculate total price for a booking based on time slots
   * Splits the duration into hourly slots and applies appropriate rates
   */
  static calculatePrice(
    startTime: Date,
    endTime: Date,
    baseHourlyRate: number
  ): number {
    let totalPrice = 0;
    const current = new Date(startTime);

    // Iterate through each hour of the booking
    while (current < endTime) {
      const nextHour = new Date(current);
      nextHour.setHours(current.getHours() + 1);

      // Calculate the fraction of this hour slot
      const slotEnd = nextHour > endTime ? endTime : nextHour;
      const durationMs = slotEnd.getTime() - current.getTime();
      const fractionOfHour = durationMs / (60 * 60 * 1000);

      // Apply peak or off-peak rate
      const rate = this.isPeakHour(current)
        ? baseHourlyRate * this.PEAK_MULTIPLIER
        : baseHourlyRate;

      totalPrice += rate * fractionOfHour;
      current.setTime(nextHour.getTime());
    }

    return Math.round(totalPrice); // Round to nearest rupee
  }

  /**
   * Calculate duration in hours between two dates
   */
  static calculateDuration(startTime: Date, endTime: Date): number {
    return (endTime.getTime() - startTime.getTime()) / (60 * 60 * 1000);
  }
}
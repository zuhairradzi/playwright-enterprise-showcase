@bdd @api @regression
Feature: Booking API
  As the hotel's booking system
  I want bookings saved exactly as sent and protected from strangers
  So that guests can trust their reservations

  # Each <scenario> is a named entry in test-data/bookings.json, built by bookingFactory.
  Scenario Outline: a <scenario> is saved exactly as sent
    Given a booking for a "<scenario>"
    When I create the booking
    Then the API returns a new booking id
    And reading the booking back returns what I sent

    @smoke
    Examples: the everyday case
      | scenario      |
      | standard stay |

    Examples: variations
      | scenario                 |
      | stay without deposit     |
      | one-night stay           |
      | stay with no extra needs |

  Scenario Outline: a guest without a token cannot <action> a booking
    Given an existing booking
    When a guest tries to "<action>" the booking
    Then the API refuses with status 403
    And the booking is unchanged

    Examples:
      | action |
      | change |
      | delete |

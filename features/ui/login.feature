@bdd @ui @regression
Feature: Login
  As a shopper
  I want to log in with my own account
  So that only I can see my cart and orders

  Background:
    Given I am on the login page

  Scenario Outline: <role> user lands on the product list
    When I log in as the "<role>" user
    Then I see the product list

    # Tags on an Examples block tag only its rows: the standard user is part of smoke.
    @smoke
    Examples: everyday shopper
      | role     |
      | standard |

    Examples: users with known quirks
      | role    |
      | problem |
      | visual  |

  Scenario Outline: <role> user is refused
    When I log in as the "<role>" user
    Then I see the login error "<error>"
    And I stay on the login page

    Examples:
      | role      | error                                               |
      | lockedOut | Epic sadface: Sorry, this user has been locked out. |

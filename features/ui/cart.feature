@bdd @ui @regression
Feature: Cart
  As a shopper
  I want the cart to keep track of what I picked
  So that I buy exactly what I chose

  # Products are named by their key in test-data/products.csv, so names and prices stay in one place.
  Background:
    Given I am logged in as the "standard" user

  Scenario Outline: adding <products> shows <count> on the cart badge
    When I add "<products>" to the cart
    Then the cart badge shows "<count>"

    @smoke
    Examples: one product
      | products | count |
      | backpack | 1     |

    Examples: several products
      | products                         | count |
      | backpack, bikeLight              | 2     |
      | backpack, bikeLight, boltTShirt  | 3     |

  Scenario: the cart page lists every product added
    When I add "backpack, bikeLight" to the cart
    And I open the cart
    Then the cart lists "backpack, bikeLight"

  Scenario: removing the only product clears the badge
    When I add "backpack" to the cart
    And I remove "backpack" from the cart
    Then the cart badge is not shown

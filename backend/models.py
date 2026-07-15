"""Domain constants shared across the engine."""

RATING_MIN = 0
RATING_MAX = 10
INCLUDE_THRESHOLD = 6.0  # rating >= this counts as "has" that trait
WEIGHT_TOTAL = 100

SOFT_WEIGHT_KEYS = [
    "budget", "food", "adventure", "nature", "nightlife",
    "luxury", "shopping", "weather", "travelConvenience", "culture",
]

# attribute -> destination field, direction ("benefit" higher=better, "cost" lower=better)
ATTRIBUTE_MAP = {
    "budget": ("cost", "cost"),
    "food": ("foodRating", "benefit"),
    "adventure": ("adventureRating", "benefit"),
    "nature": ("natureRating", "benefit"),
    "nightlife": ("nightlifeRating", "benefit"),
    "luxury": ("luxuryRating", "benefit"),
    "shopping": ("shoppingRating", "benefit"),
    "travelConvenience": ("travelDuration", "cost"),
    "culture": ("cultureRating", "benefit"),
    # "weather" handled specially (climate match), see utility_engine
}

CLIMATES = ["tropical", "temperate", "cold", "desert", "mediterranean", "any"]

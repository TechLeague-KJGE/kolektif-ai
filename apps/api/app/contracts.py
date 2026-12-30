from typing import Annotated, Literal
from datetime import datetime, date
from pydantic import Field
from .models import Model

Text = Annotated[str, Field(min_length=1)]

Q = Annotated[float, Field(ge=0, le=100000, multiple_of=0.001)]
Positive = Annotated[Q, Field(gt=0)]
Money = Annotated[int, Field(ge=0, le=10**12)]
Price = Annotated[Money, Field(gt=0)]
Days = Annotated[int, Field(ge=1, le=7)]


class Context(Model):
    ingredient: Text
    market: Text


class Ask(Model):
    question: str = Field(min_length=1, max_length=2000)
    context: Context | None = None


class Ingredient(Model):
    id: Text
    name: Text
    unit: Literal["kg", "liter", "buah"]
    stock: Q
    daily: Q
    reserve: Q
    minimum: Q
    capacity: Positive
    shelfDays: int = Field(ge=1, le=365)
    alerts: bool


class Item(Model):
    ingredientId: Text
    quantity: Positive


class Recipe(Model):
    id: Text
    name: Text
    lines: list[Item] = Field(min_length=1)


class Order(Model):
    id: Text
    label: Text
    recipeId: Text
    portions: int = Field(ge=1, le=100000)
    readyAt: datetime
    status: Literal["active", "completed", "cancelled"]


class Quote(Model):
    id: Text
    supplier: Text
    ingredientId: Text
    price: Price
    shipping: Money | None
    arrival: datetime | None
    validUntil: datetime


class Profile(Model):
    id: Text
    name: Text
    kind: Text
    city: Text
    market: Text
    timezone: Literal["Asia/Jakarta", "Asia/Makassar", "Asia/Jayapura"]
    budget: Money | None


class ProfileEdit(Model):
    type: Literal["profile"]
    profile: Profile


class Add(Model):
    type: Literal["ingredient"]
    ingredient: Ingredient
    reason: Text


class Usage(Model):
    type: Literal["movement"]
    ingredientId: Text
    quantity: Positive
    kind: Literal["usage", "damage"]
    reason: Text


class RecipeEdit(Model):
    type: Literal["recipe"]
    recipe: Recipe


class OrderEdit(Model):
    type: Literal["order"]
    order: Order


class Offer(Model):
    type: Literal["quote"]
    quote: Quote


class PlanLine(Item):
    price: Price


class PlanInput(Model):
    start: date
    days: Days
    supplier: Text
    arrival: datetime
    shipping: Money
    lines: list[PlanLine] = Field(min_length=1)


class Plan(Model):
    type: Literal["plan"]
    id: Text
    version: int
    input: PlanInput


class Decision(Model):
    type: Literal["decision"]
    id: Text
    version: int
    decision: Literal["approve", "reject"]


class Received(Model):
    ingredientId: Text
    quantity: Q
    price: Price


class Receipt(Model):
    type: Literal["receipt"]
    id: Text
    planId: Text
    time: datetime
    shipping: Money
    lines: list[Received] = Field(min_length=1)


class Run(Model):
    type: Literal["run"]
    id: Text
    goal: Text
    days: Days
    orderIds: list[Text]
    scenario: Literal["normal", "clarification", "failure"] = "normal"


class Continue(Model):
    type: Literal["continue-run"]
    id: Text
    orderIds: list[Text]


class Finish(Model):
    type: Literal["finish-run"]
    id: Text


class Read(Model):
    type: Literal["read-notifications"]
    ids: list[Text]


class Alert(Model):
    type: Literal["alert-rule"]
    ingredientId: Text
    minimum: Q
    enabled: bool


Command = (
    ProfileEdit
    | Add
    | Usage
    | RecipeEdit
    | OrderEdit
    | Offer
    | Plan
    | Decision
    | Receipt
    | Run
    | Continue
    | Finish
    | Read
    | Alert
)


class InitialIngredient(Ingredient):
    quantity: Positive | None = None


class Kitchen(Model):
    portions: int | None = Field(None, ge=1, le=10000)
    ingredients: list[InitialIngredient]
    recipe: Recipe | None = None


class Onboarding(Model):
    profile: Profile
    kitchen: Kitchen | None = None
